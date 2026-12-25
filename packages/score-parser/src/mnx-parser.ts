/**
 * MNX score parser.
 *
 * Reads MNX (Music Notation eXchange) input and produces the canonical
 * `ParsedScore`. Reads the stable lyric subset of MNX (stable since October
 * 2024 per the w3c-cg/mnx repo) and the core musical structure; unrecognised
 * experimental features are noted via warnings and skipped, never fatal
 * (architecture spec, Known risks §3: "target the stable subset and warn or
 * error gracefully on unrecognised structures").
 *
 * Conversion paths that feed this parser:
 *   - Direct upload of `.mnx` or `.json` (origin `'mnx-direct'`).
 *   - denigma CLI/WASM output from `.musx` Finale files (origin
 *     `'denigma-mnx-from-musx'`).
 *
 * Ground truth: this implementation was built against denigma's real MNX
 * v17 output for a vocal score (Kabalevsky Op. 52 No. 8 fixture, converted
 * 2026-07-12 via the repo's own denigma WASM artifact under Node). The
 * fixture demonstrates: `global.lyrics.lineOrder` + `lineMetadata` (two
 * lines, Cyrillic + IPA dual underlay), untyped event content items,
 * `{type:'space'}` spacers with bare `[numerator, denominator]` durations,
 * note-level `ties: [{target, targetType}]`, `markings.breath`, event-level
 * `stemDirection`/`staff` (engraving concerns, not parsed), and
 * note-level `accidentalDisplay` (display concern, not parsed). Structures
 * absent from the fixture (tuplets) are implemented to the MNX v17 schema
 * and covered by the synthetic-fixture tests. Grace groups are skipped, with
 * a warning.
 *
 * @invariant The parser must keep `measures[i].timeSignature` and
 *   `measures[i].keySignature` consistent with the score-wide
 *   `timeSignatures[]` and `keySignatures[]` arrays. Any future write
 *   path (correction GUI edits, measure insertion, signature changes)
 *   must update both structures atomically. Per Round 9 review (Kimi),
 *   the parallel-data redundancy is accepted for query performance;
 *   the consistency burden is on the parser and any future mutator.
 *
 * @invariant `VocalLineEvent.id` uses a deterministic composite key
 *   of the form `m{measureIndex}-{numerator}-{denominator}` built from the
 *   event's normalised rhythmic position. Composite keys are reproducible
 *   across re-parses, which matters for testability, renderer regression
 *   tests, and inspecting `data-note-id` in dev tools. `SyllableInfo.id`
 *   uses UUID v4 (via `crypto.randomUUID()` where available, with a
 *   time-random fallback). UUID v4 is sufficient because syllables need
 *   to be told apart only while the song is open, and an edit that moves a
 *   word would break a key built from its place.
 */

import type {
	Clef,
	ClefChange,
	Measure,
	MnxScoreInput,
	ParseError,
	ParseResult,
	ParseWarning,
	ParsedScore,
	ScoreInput,
	ScoreParser,
	VocalLineEvent,
} from './types';
import { ZERO } from './fraction';
import { walkContent, type EventWalk, type TieBookkeeping } from './mnx-event';
import { readGlobalMeasures } from './mnx-measures';
import { partHasLyrics, type MnxDocument, type MnxGlobalMeasure, type MnxPart } from './mnx-shapes';
import { pairMnxSlurs } from './mnx-slurs';
import { readVerseLines, type VerseLines } from './mnx-verses';
import { accountForLength, assignWordContexts, chooseVocalPart, emptyScore } from './parser-core';
import { adoptPickupMeter } from './pickup';

export class MnxScoreParser implements ScoreParser {
	canParse(input: ScoreInput): boolean {
		return input.format === 'mnx';
	}

	async parse(input: ScoreInput): Promise<ParseResult> {
		if (!this.canParse(input)) {
			throw new Error(`MnxScoreParser cannot parse input of format '${input.format}'`);
		}
		const mnxInput = input as MnxScoreInput;
		const warnings: ParseWarning[] = [];
		const errors: ParseError[] = [];

		const checked = checkDocument(mnxInput.data, warnings);
		if ('code' in checked) {
			errors.push({ code: checked.code, message: checked.message, fatal: true });
			return { score: emptyScore(sourceOf(mnxInput)), warnings, errors };
		}
		const { doc, globalMeasures, parts } = checked;

		const vocalPartIndex = chooseVocalPart(parts.map(partHasLyrics), warnings);
		const vocalPart = parts[vocalPartIndex];
		const partId = typeof vocalPart.id === 'string' ? vocalPart.id : `P${vocalPartIndex + 1}`;
		const partName = typeof vocalPart.name === 'string' && vocalPart.name.length > 0 ? vocalPart.name : partId;

		const verses = readVerseLines(doc, vocalPart, warnings);
		const { measures, timeSignatures, keySignatures, tempoMarkings } = readGlobalMeasures(globalMeasures, warnings);
		const { vocalLine, ties, clefs } = readVocalLine(vocalPart, partId, measures, verses, warnings, errors);

		// A pickup that arrives carrying its own length as a meter (`pickup.ts`).
		adoptPickupMeter(measures, timeSignatures);
		resolveTies(vocalLine, ties, warnings);
		// Slurs, the same way: MNX names the event each one ends on. The ends go on the events as MusicXML's do, so what a slur says
		// of a sustained vowel is read from both formats (`SlurEnd`, `pairSlurs`). Until N.204 (row f-D-delta2) no MNX slur was read.
		const carriesPrintedSlurs = pairMnxSlurs(vocalLine, ties.slurEventIds, ties.slurStarts, warnings);
		assignWordContexts(vocalLine, warnings);

		// No workMetadata: the MNX format defines no work-title or creator
		// fields anywhere in its document model (spec root and global
		// objects checked 2026-07-13; real denigma output confirms). The
		// §A.6 merge treats MNX scores as carrying no header metadata.
		const score: ParsedScore = {
			source: sourceOf(mnxInput),
			vocalPart: { partId, partName },
			measures,
			keySignatures,
			clefs,
			timeSignatures,
			tempoMarkings,
			vocalLine,
			...(carriesPrintedSlurs ? { carriesPrintedSlurs: true } : {}),
		};

		if (vocalLine.length > 0 && !vocalLine.some((e) => e.syllable) && partHasLyrics(vocalPart)) {
			// Defensive: a lyric part whose syllables all failed to parse.
			warnings.push({ code: 'no-lyrics-found', message: 'The vocal part produced no syllables.' });
		}
		return { score, warnings, errors };
	}
}

/**
 * Whether this is a file that can be read at all. A version that Ilya has not
 * seen (denigma writes 17) is read with a warning rather than refused: the
 * stable lyric subset is the contract, not the version number.
 */
function checkDocument(
	data: unknown,
	warnings: ParseWarning[],
): { doc: MnxDocument; globalMeasures: MnxGlobalMeasure[]; parts: MnxPart[] } | Pick<ParseError, 'code' | 'message'> {
	const doc = data as MnxDocument;
	if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
		return { code: 'invalid-mnx-json', message: 'MNX input is not a JSON object.' };
	}
	if (!doc.mnx || typeof doc.mnx !== 'object') {
		return { code: 'invalid-mnx-json', message: "MNX input has no top-level 'mnx' object." };
	}
	const version = doc.mnx.version;
	if (typeof version !== 'number' || !Number.isFinite(version) || version < 1) {
		return { code: 'incompatible-format-version', message: `MNX version is missing or invalid: ${String(version)}.` };
	}
	if (version > 17) {
		warnings.push({
			code: 'mnx-experimental-feature',
			message: `MNX version ${version} is newer than the tested version (17); parsing the stable subset.`,
		});
	}
	const globalMeasures = doc.global?.measures;
	if (!Array.isArray(globalMeasures) || globalMeasures.length === 0) {
		return { code: 'no-measures', message: 'MNX global.measures is missing or empty.' };
	}
	const parts = doc.parts;
	if (!Array.isArray(parts) || parts.length === 0) {
		return { code: 'no-vocal-part-identified', message: 'MNX has no parts.' };
	}
	return { doc, globalMeasures, parts };
}

/** The part's own bars: its notes and rests, and its clefs, which MNX keeps on the PART's measures (real denigma output, 2026-07-13). */
function readVocalLine(
	vocalPart: MnxPart,
	partId: string,
	measures: Measure[],
	verses: VerseLines,
	warnings: ParseWarning[],
	errors: ParseError[],
): { vocalLine: VocalLineEvent[]; ties: TieBookkeeping; clefs: ClefChange[] } {
	const ties: TieBookkeeping = { noteIdToEventId: new Map(), starts: [], slurEventIds: new Map(), slurStarts: [] };
	const walk: EventWalk = { vocalLine: [], ties, warnings, errors, warnedMarkingKeys: new Set(), verses };
	const clefs: ClefChange[] = [];

	const partMeasures = Array.isArray(vocalPart.measures) ? vocalPart.measures : [];
	if (partMeasures.length !== measures.length) {
		warnings.push({
			code: 'unrecognised-element',
			message: `Vocal part has ${partMeasures.length} measures against ${measures.length} global measures; parsing the overlap.`,
			location: { partId },
		});
	}
	const measureCount = Math.min(partMeasures.length, measures.length);
	let currentClef: Clef | null = null;

	for (let mi = 0; mi < measureCount; mi++) {
		const newClef = readClef(partMeasures[mi]?.clefs, mi, partId, warnings);
		if (newClef) {
			currentClef = newClef;
			clefs.push({ measureIndex: mi, clef: newClef });
		}
		if (currentClef) measures[mi].clef = currentClef;

		const sequences = partMeasures[mi]?.sequences ?? [];
		if (sequences.length > 1) {
			warnings.push({
				code: 'unrecognised-element',
				message: `Vocal part measure ${mi} has ${sequences.length} sequences; using the first (monophonic vocal line expected).`,
				location: { measureIndex: mi, partId },
			});
		}
		const cursor = walkContent(
			sequences[0]?.content ?? [],
			{ measureIndex: mi, cursor: ZERO, scale: { numerator: 1, denominator: 1 } },
			walk,
		);
		accountForLength(measures[mi], mi, cursor, partId, warnings);
	}
	return { vocalLine: walk.vocalLine, ties, clefs };
}

/** `staffPosition` counts staff steps from the middle line; our `Clef.line` counts from 1 at the bottom line. */
function readClef(
	entries: NonNullable<MnxPart['measures']>[number]['clefs'],
	measureIndex: number,
	partId: string,
	warnings: ParseWarning[],
): Clef | null {
	if (!Array.isArray(entries)) return null;
	// The vocal staff's clef is the unnumbered one or staff 1.
	const raw = entries.find((c) => c && typeof c === 'object' && (c.staff === undefined || c.staff === 1))?.clef;
	if (!raw || typeof raw !== 'object' || raw.sign === undefined) return null;
	const { sign, staffPosition: sp, octave } = raw;
	if (sign !== 'G' && sign !== 'F' && sign !== 'C') {
		warnings.push({
			code: 'unrecognised-element',
			message: `Unsupported clef sign "${String(sign)}"; clef ignored.`,
			location: { measureIndex, partId },
		});
		return null;
	}
	const onLine = typeof sp === 'number' && Number.isInteger(sp) && sp % 2 === 0 && sp >= -4 && sp <= 4;
	return {
		sign,
		line: onLine ? 3 + sp / 2 : { G: 2, F: 4, C: 3 }[sign],
		...(typeof octave === 'number' && Number.isInteger(octave) && octave !== 0 ? { octaveChange: octave } : {}),
	};
}

/**
 * MNX marks the start side only, on the note (`ties: [{target}]`). The target
 * note's event becomes the stop, or a continue where it starts a tie of its own.
 */
function resolveTies(vocalLine: VocalLineEvent[], ties: TieBookkeeping, warnings: ParseWarning[]): void {
	const startsTie = new Set(ties.starts.map((s) => s.eventId));
	for (const s of ties.starts) {
		const sourceEvent = vocalLine.find((e) => e.id === s.eventId);
		const targetEventId = ties.noteIdToEventId.get(s.targetNoteId);
		if (!sourceEvent || !targetEventId) {
			warnings.push({
				code: 'unrecognised-element',
				message: `Tie target '${s.targetNoteId}' does not resolve to a vocal-line note; tie dropped.`,
				location: { eventId: s.eventId },
			});
			continue;
		}
		sourceEvent.tied = { type: sourceEvent.tied ? 'continue' : 'start', partnerEventId: targetEventId }; // a middle note points on, as in MusicXML
		const targetEvent = vocalLine.find((e) => e.id === targetEventId);
		if (targetEvent) {
			targetEvent.tied = startsTie.has(targetEventId)
				? { type: 'continue', partnerEventId: targetEvent.tied?.partnerEventId ?? sourceEvent.id }
				: { type: 'stop', partnerEventId: sourceEvent.id };
		}
	}
}

/** Which program the score came from: a .musx file reaches here through denigma. */
function sourceOf(input: MnxScoreInput): ParsedScore['source'] {
	const fromMusx = input.sourcePath?.toLowerCase().endsWith('.musx');
	return { format: 'mnx', origin: fromMusx ? 'denigma-mnx-from-musx' : 'mnx-direct' };
}
