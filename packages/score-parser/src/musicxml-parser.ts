/**
 * MusicXML score parser.
 *
 * Reads MusicXML input (an XML string or a pre-parsed DOM Document) and
 * produces the canonical `ParsedScore`. Supports the partwise MusicXML
 * 3.1 / 4.0 subset the app needs: the vocal part's notes, rests, ties,
 * lyrics (with verse and elision awareness), articulations, fermatas, the
 * divisions-based duration model, key/time/tempo, and provenance. Features
 * outside that subset are noted via warnings and skipped, never fatal.
 *
 * Conversion paths that feed this parser:
 *   - Direct upload of `.xml` / `.mxl` (origin `'musicxml-direct'`; the
 *     runner unzips `.mxl` before handoff).
 *   - MuseScore export from `.mscz` (origin `'musescore-cli-musicxml-from-mscz'`).
 *   - PDFtoMusic Pro from a vector PDF (origin `'pdftomusic-pro-musicxml-from-vector-pdf'`).
 *   - homr OMR from a raster PDF/image (origin `'homr-musicxml-from-image'`).
 *   - MIDI converter output (origin `'midi-converted-musicxml'`); no lyrics.
 *
 * @invariant Mirrors the MnxScoreParser invariants exactly:
 *   `measures[i].timeSignature` / `keySignature` stay consistent with the
 *   score-wide change arrays; `VocalLineEvent.id` is the deterministic
 *   `m{measureIndex}-{numerator}-{denominator}` composite key, EXCEPT where the
 *   file supplies its own `<note id>` (N.97b, `resolveSuppliedIds`), which the
 *   page reader does and no other source Ilya reads does;
 *   `SyllableInfo.id` is a UUID.
 *
 * @invariant No two events share an id, under any input. A supplied id is
 *   honoured only when every supplied id in the vocal part is unique and none
 *   of them is shaped like a generated one; otherwise the whole line falls back
 *   to generated ids and a `duplicate-note-ids` warning says so.
 *
 * DOM access: the parser reads through a minimal structural `XmlEl`
 * interface (a subset every W3C DOM Element and the test mini-DOM both
 * satisfy), so the package needs no `lib.dom` surface beyond the `Document`
 * type at the input boundary and no XML-library dependency. In the browser
 * a string is parsed with the global `DOMParser`; in Node tests a Document
 * (real or mini) is passed directly.
 *
 * What both parsers do is `parser-core.ts`. This file reads the document's
 * head and gathers the score; `musicxml-measure.ts` reads a bar, and
 * `musicxml-note.ts` a note.
 *
 * Ground truth: built against faithful synthetic MusicXML 3.1/4.0 partwise
 * fixtures (see `musicxml-parser.test.ts`); no real copyrighted MusicXML is
 * required, since the format's structure is public and stable.
 */

import { markDoubleBars } from './barline-style';
import { extenderNotes } from './extender-span';
import { graceField } from './grace';
import { readMeasure, type PartWalk } from './musicxml-measure';
import type { NoteWalk } from './musicxml-note';
import { isUnprinted, pairSlurs, unmarkUnprintedPart, unprintedNotesWarning } from './notations';
import { adoptPickupMeter } from './pickup';
import { assignWordContexts, chooseVocalPart, emptyScore } from './parser-core';
import { READ_SCAN_ORIGIN } from './printed-marks';
import type {
	MusicXmlScoreInput, ParseError, ParseResult, ParseWarning, ParsedScore, Pitch, ScoreInput, ScoreParser, SourceOrigin, VocalLineEvent, WorkMetadata,
} from './types';
import { childText, descendants, directChildren, firstChild, firstDesc, intAttr, positiveInt, textOf, type XmlEl } from './xml-el';

export class MusicXmlScoreParser implements ScoreParser {
	canParse(input: ScoreInput): boolean {
		return input.format === 'musicxml';
	}

	async parse(input: ScoreInput): Promise<ParseResult> {
		if (!this.canParse(input)) {
			throw new Error(`MusicXmlScoreParser cannot parse input of format '${input.format}'`);
		}
		const warnings: ParseWarning[] = [];
		const errors: ParseError[] = [];
		const fail = (code: ParseError['code'], message: string): ParseResult => {
			errors.push({ code, message, fatal: true });
			return { score: emptyScore({ format: 'musicxml', origin: resolveOrigin('') }), warnings, errors };
		};

		let root: XmlEl;
		try {
			root = readRoot((input as MusicXmlScoreInput).data);
		} catch (e) {
			return fail('invalid-musicxml', e instanceof Error ? e.message : 'Could not read MusicXML input.');
		}
		// MusicXML version (attribute on the root). Older than tested → warn, parse on.
		const version = root.getAttribute('version');
		if (version && /^(\d+)/.test(version) && parseInt(version, 10) < 3) {
			warnings.push({
				code: 'musicxml-pre-3-1-feature',
				message: `MusicXML version ${version} predates 3.0; parsing the stable subset.`,
			});
		}

		const parts = descendants(root, 'part');
		if (parts.length === 0) return fail('no-vocal-part-identified', 'MusicXML has no <part> elements.');
		// Vocal-part identification: the first part whose notes carry lyrics.
		const vocalIndex = chooseVocalPart(parts.map((p) => descendants(p, 'lyric').length > 0), warnings);
		const vocalPart = parts[vocalIndex];
		const partId = vocalPart.getAttribute('id') ?? `P${vocalIndex + 1}`;

		// Supplied event ids (N.97b). Decided once, for the whole line,
		// BEFORE any event is built, so an id can never be honoured on one
		// event and refused on its twin.
		const supplied = resolveSuppliedIds(vocalPart);
		warnings.push(...unprintedNotesWarning(descendants(vocalPart, 'note')));
		if (supplied.refusal) warnings.push({ code: 'duplicate-note-ids', message: supplied.refusal, location: { partId } });

		const measureEls = directChildren(vocalPart, 'measure');
		if (measureEls.length === 0) return fail('no-measures', 'Vocal part has no <measure> elements.');
		let divisions = readInitialDivisions(vocalPart) ?? readInitialDivisions(parts[0]);
		if (!divisions) {
			divisions = 1;
			warnings.push({ code: 'unrecognised-element', message: 'No <divisions> found; assuming 1 division per quarter note.' });
		}
		const notes: NoteWalk = {
			vocalLine: [], tieFlags: new Map(), warnings, errors, warnedMarkingKeys: new Set(), verseToCanonical: canonicalVerses(vocalPart),
			honourSuppliedIds: supplied.honour, slurCarry: [], graces: [], extendStarts: new Set(),
		};
		const walk: PartWalk = {
			partId, divisions, time: null, key: null, clef: null, openEnding: null, notes,
			measures: [], timeSignatures: [], keySignatures: [], clefs: [], tempoMarkings: [], tempoWords: [], metricModulations: [],
		};
		measureEls.forEach((el, mi) => readMeasure(el, mi, walk));

		// The passes over the whole line, once every note is read.
		const { vocalLine, graces } = notes;
		const { measures, keySignatures, clefs, timeSignatures, tempoMarkings, tempoWords, metricModulations } = walk;
		adoptPickupMeter(measures, timeSignatures); // a pickup that arrives carrying its own length as a meter (`pickup.ts`)
		linkTies(vocalLine, notes.tieFlags);
		const carriesPrintedSlurs = pairSlurs(vocalLine, warnings); // paired over the whole line (N.188)
		assignWordContexts(vocalLine, warnings);
		unmarkUnprintedPart(vocalLine, graces); // A7: a part that prints no sign keeps no mark
		markDoubleBars(measureEls, measures);

		const workMetadata = readWorkMetadata(root);
		const score: ParsedScore = {
			source: { format: 'musicxml', origin: resolveOrigin(readSoftware(root)) },
			vocalPart: { partId, partName: resolvePartName(root, partId) ?? partId },
			...(workMetadata ? { workMetadata } : {}),
			measures,
			keySignatures,
			clefs,
			timeSignatures,
			tempoMarkings,
			tempoWords,
			metricModulations,
			vocalLine,
			...(carriesPrintedSlurs ? { carriesPrintedSlurs: true } : {}),
			...graceField(graces, vocalLine, warnings),
		};
		return { score, warnings: [...warnings, ...extenderNotes(vocalLine, notes.extendStarts)], errors };
	}
}

/** The document's <score-partwise>, or an error that says why there is none. */
function readRoot(data: string | Document): XmlEl {
	const doc = resolveDocument(data);
	if (descendants(doc, 'parsererror').length > 0) throw new Error('MusicXML is not well-formed (parser error).');
	const root = firstDesc(doc, 'score-partwise') ?? (doc.tagName === 'score-partwise' ? doc : undefined);
	if (root) return root;
	throw new Error(firstDesc(doc, 'score-timewise') ? 'Timewise MusicXML is not supported; convert to partwise first.' : 'No <score-partwise> root found.');
}

/**
 * The verse numbers of the part as 1..N. MusicXML's `number` attribute already is that by convention; where the numbers leave gaps, they
 * are counted off in order.
 */
function canonicalVerses(vocalPart: XmlEl): Map<number, number> {
	const seen = new Set<number>();
	for (const note of descendants(vocalPart, 'note')) {
		if (isUnprinted(note)) continue; // a note the file does not print sings no verse
		for (const ly of directChildren(note, 'lyric')) seen.add(intAttr(ly, 'number') ?? 1);
	}
	return new Map([...seen].sort((a, b) => a - b).map((v, i) => [v, i + 1]));
}

const pitchKey = (p: Pitch): string => `${p.step}${p.alter}/${p.octave}`;

/** Ties: types first, then best-effort partner linkage by same-pitch adjacency (MusicXML ties are not id-targeted). */
function linkTies(vocalLine: VocalLineEvent[], flags: NoteWalk['tieFlags']): void {
	const open = new Map<string, VocalLineEvent>();
	for (const ev of vocalLine) {
		const flag = flags.get(ev.id);
		if (!flag) continue;
		ev.tied = { type: flag.start && flag.stop ? 'continue' : flag.start ? 'start' : 'stop' };
		if (!ev.pitch) continue;
		const key = pitchKey(ev.pitch);
		const from = flag.stop ? open.get(key) : undefined;
		if (from) {
			from.tied!.partnerEventId = ev.id;
			ev.tied.partnerEventId = from.id;
			open.delete(key);
		}
		if (flag.start) open.set(key, ev);
	}
}

function resolveDocument(data: string | Document): XmlEl {
	if (typeof data === 'string') {
		const g = globalThis as { DOMParser?: new () => { parseFromString(s: string, t: string): unknown } };
		if (!g.DOMParser) {
			throw new Error('String MusicXML needs a DOM parser; pass a pre-parsed Document in this environment.');
		}
		return new g.DOMParser().parseFromString(data, 'application/xml') as unknown as XmlEl;
	}
	return data as unknown as XmlEl;
}

function readInitialDivisions(part: XmlEl): number | undefined {
	return positiveInt(textOf(firstDesc(part, 'divisions')));
}

/** The shape of a cursor-built event id, `m{measureIndex}-{num}-{den}`. */
const CURSOR_ID_SHAPE = /^m\d+-\d+-\d+$/;

/**
 * Decide, once and for the whole vocal line, whether `<note id>` attributes are
 * honoured (N.97b, ruled by Dann 2026-08-24).
 *
 * WHY THE DECISION IS MADE HERE, AHEAD OF THE WALK. `VocalLineEvent.id` is what
 * a stored correction and a stored `PairingMap` entry are keyed by, so two
 * events sharing an id is not a cosmetic fault: one singer's correction lands
 * on somebody else's note, silently. A per-note decision cannot see a duplicate
 * that arrives later in the score, so the whole line is decided before the
 * first event is built, and one bad id costs the file its ids rather than
 * costing one event its identity.
 *
 * TWO REFUSALS, and both are needed:
 *
 * - A DUPLICATE. Two `<note>` elements carrying one id. The page reader's own
 *   ids are unique by construction (`run_page2.py` adds an ordinal suffix on a
 *   shared x, measured over 25 corpus pages: 1,118 ids, 47 suffixed, 0
 *   duplicates), but a foreign file writes whatever it likes.
 * - AN ID IN THE FALLBACK'S OWN NAMESPACE. A supplied id shaped exactly like
 *   `m{measureIndex}-{num}-{den}` could collide with the cursor id generated
 *   for a NEIGHBOURING note that carries no id of its own, which no check over
 *   the supplied ids alone would ever see. Refusing that shape closes the mixed
 *   case completely: honoured ids and generated ids then live in disjoint
 *   namespaces.
 *
 * Grace notes and chord tones are skipped. A grace note's id is never honoured:
 * N.187 keeps it in `ParsedScore.graceNotes` under an id made from its
 * principal's (`<id>~g1`), which cannot collide with a supplied one that
 * has no `~`; a chord tone never becomes an event.
 *
 * A file with no `id` attributes at all returns `{ honour: true }` and every
 * event falls back, note by note, to the cursor id. That is the path every
 * existing fixture, and every non-reader source, takes.
 */
function resolveSuppliedIds(vocalPart: XmlEl): { honour: boolean; refusal?: string } {
	const seen = new Set<string>();
	for (const note of descendants(vocalPart, 'note')) {
		if (firstChild(note, 'grace') || firstChild(note, 'chord') || isUnprinted(note)) continue;
		const id = note.getAttribute('id');
		if (id === null || id.length === 0) continue;
		if (seen.has(id)) {
			return {
				honour: false,
				refusal: `Two notes carry the id "${id}"; every supplied <note id> is ignored and event ids come from the parser instead.`,
			};
		}
		if (CURSOR_ID_SHAPE.test(id)) {
			return {
				honour: false,
				refusal: `The supplied <note id> "${id}" has the shape this parser generates for notes without one, which could collide; every supplied <note id> is ignored and event ids come from the parser instead.`,
			};
		}
		seen.add(id);
	}
	return { honour: true };
}

function resolvePartName(scorePartwise: XmlEl, partId: string): string | undefined {
	for (const sp of descendants(scorePartwise, 'score-part')) {
		if (sp.getAttribute('id') === partId) {
			const name = childText(sp, 'part-name');
			return name.length > 0 ? name : undefined;
		}
	}
	return undefined;
}

function readSoftware(scorePartwise: XmlEl): string {
	// <identification><encoding><software> may repeat; concatenate.
	return descendants(scorePartwise, 'software').map(textOf).join(' ').toLowerCase();
}

/**
 * Work metadata from the header (§A.6/§A.16): `<work-title>` (falling
 * back to `<movement-title>`), `<work-number>` as the opus slot, and
 * typed `<creator>` elements. Multiple creators of one type join with
 * a comma. Returns undefined when the header carries nothing.
 */
function readWorkMetadata(scorePartwise: XmlEl): WorkMetadata | undefined {
	const clean = (s: string | null | undefined): string | undefined => {
		const t = s?.trim();
		return t && t.length > 0 ? t : undefined;
	};
	const work = firstChild(scorePartwise, 'work');
	const title = clean(work ? childText(work, 'work-title') : undefined) ?? clean(childText(scorePartwise, 'movement-title'));
	const opus = clean(work ? childText(work, 'work-number') : undefined);

	const byType = new Map<string, string[]>();
	for (const c of descendants(scorePartwise, 'creator')) {
		const type = (c.getAttribute('type') ?? '').toLowerCase();
		const text = clean(textOf(c));
		if (!text) continue;
		const list = byType.get(type) ?? [];
		list.push(text);
		byType.set(type, list);
	}
	const joined = (...types: string[]): string | undefined => {
		const all = types.flatMap((t) => byType.get(t) ?? []);
		return all.length > 0 ? all.join(', ') : undefined;
	};

	const meta: WorkMetadata = {};
	if (title) meta.title = title;
	if (opus) meta.opus = opus;
	const composer = joined('composer');
	if (composer) meta.composer = composer;
	const poet = joined('lyricist', 'poet');
	if (poet) meta.poet = poet;
	const translator = joined('translator');
	if (translator) meta.translator = translator;
	const arranger = joined('arranger');
	if (arranger) meta.arranger = arranger;
	return Object.keys(meta).length > 0 ? meta : undefined;
}

function resolveOrigin(software: string): SourceOrigin {
	if (software.includes('homr')) return READ_SCAN_ORIGIN;
	if (software.includes('pdftomusic')) return 'pdftomusic-pro-musicxml-from-vector-pdf';
	if (software.includes('musescore')) return 'musescore-cli-musicxml-from-mscz';
	return 'musicxml-direct';
}
