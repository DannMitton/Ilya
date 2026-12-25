/**
 * Lane 120, Step 0 item 4: the memo's §13 song test, rebuilt.
 *
 * The memo (`docs/sessions/memo-thread-acoustic-events-by-voice-type_r1_2026-12-07.md`, §13) ran Ilya's own
 * chain on two tracked fixtures for five placeholder voices, each transposed so its top note lands at a set
 * pitch. Its harness was never committed. This file rebuilds it from §13's method line, and adds the counts
 * the brief's Step 0 asks for (items 2, 3, 5c, 6, and 9). It is not a gate and changes no app code.
 *
 * The chain mirrors `InsightsPane.svelte` ("The chain, as `MelodyPane` runs it"): `sungReading` on the
 * reading score, `analyzeScore` and `resolveAdvice` on the performance-order score, `noteConditions`,
 * `noteFacts`, and `noteComments`. The real dictionary is loaded, as `loader.ts` loads it. Set
 * `LANE120_NO_DICTIONARY=1` to run without it.
 *
 * Every definition below that the brief calls a term is a PROPOSAL for the desk, named in one constant.
 *
 * Run from the repository root:
 *   pnpm --filter @ilya/web exec vitest run --config ../../tools/lane-120-song-test/vitest.config.ts
 */

import { test } from 'vitest';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
	MusicXmlScoreParser,
	aggregatePhonation,
	analyzeScore,
	fractionToNumber,
	noteConditions,
	pitchToMidi,
	transposeScore,
	type AnalyzedEvent,
	type NoteCondition,
	type ParsedScore,
	type Pitch,
	type VoiceProfileSnapshot,
} from '@ilya/score-parser';
// Not exported from `@ilya/score-parser`'s index at 974eee9e (Step 0 finding): read from its own module.
import { CROSSING_TOLERANCE_CENTS } from '../../packages/score-parser/src/overlay-engine';
import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { setBlurbData } from '@ilya/blurb';
import { installHomographEntries } from '$lib/loader';
import { parseXml } from '@ilya/score-parser/src/mini-xml.test-support';
import { buildVoiceProfileSnapshot } from '$lib/analysis/analyze-score-adapter';
import { resolveAdvice } from '$lib/analysis/advice-resolver';
import { sungReading } from '$lib/insights/sung-reading';
import { acousticEvents, headsOf, isSustained, type EventItem } from '$lib/insights/acoustic-events';
import { CLOSE_VOWELS, COMMENT_DEFAULTS, OPEN_VOWELS, isTreble, noteComments, noteFacts, type NoteFacts } from '$lib/insights/comments';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const FIXTURES = path.join(repo, 'apps/web/src/lib/score/ingestion/fixtures');

// ── The proposed definitions (Step 0 item 2) ─────────────────────────

/** §13's open set. [ɔ] is outside Grayson's inventory (`AGENTS.md`), so it can never occur; kept to reproduce §13. */
const MEMO_OPEN = new Set(['ɑ', 'a', 'ɛ', 'ʌ', 'ɔ']);
/** §13's close set, the one item 4's "why first" clause and item 6's named places use. */
const MEMO_CLOSE = new Set(['i', 'u', 'ɨ']);
/** §13's "sustained": a dotted quarter or longer (3 quavers), summed over the tie chain. Used only to reproduce §13. */
const MEMO_SUSTAINED_QUAVERS = 3;
/** The hand-off band, item 5: D5 to F5 (Miller 2008, ch. 9, Fig. 9.1). MIDI 74 to 77. */
const HANDOFF = { lo: 74, hi: 77 };
/** The mezzo zone, item 6: E♭4 to G4 (Bozeman 2022, p. 185). MIDI 63 to 67. */
const MEZZO_ZONE = { lo: 63, hi: 67 };
/** "On the turn", item 7, PROPOSED: 2fo within `CROSSING_TOLERANCE_CENTS` of fR1, the ring's own band applied to 2fo. */
const ON_TURN_CENTS = CROSSING_TOLERANCE_CENTS;
/** "A long climb", item 7, PROPOSED: consecutive rising notes in one phrase spanning at least a fifth, ending on the turn. */
const LONG_CLIMB_SEMITONES = 7;

// ── The voices ───────────────────────────────────────────────────────

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter }) as Pitch;

interface Voice {
	id: string;
	/** §13's top note for the transposition. */
	top: Pitch;
	/** Miller 1986's literature passaggi, as `tools/n168-frequency-run` cites them, for the typed-passaggi run. */
	passaggio: { primo: Pitch; secondo: Pitch };
}

const VOICES: Voice[] = [
	{ id: 'soprano', top: P('G', 5), passaggio: { primo: P('E', 4, -1), secondo: P('F', 5, 1) } },
	{ id: 'mezzo-soprano', top: P('E', 5), passaggio: { primo: P('E', 4), secondo: P('E', 5) } },
	{ id: 'tenor', top: P('G', 4), passaggio: { primo: P('D', 4), secondo: P('G', 4) } },
	{ id: 'baritone', top: P('E', 4), passaggio: { primo: P('B', 3), secondo: P('E', 4) } },
	{ id: 'bass', top: P('D', 4), passaggio: { primo: P('A', 3), secondo: P('D', 4) } },
];

const SONGS = [
	{ label: 'Sunless 1 (engraved)', file: 'sunless-01-engraved.musicxml' },
	{ label: 'Sunless 1 (Finale, lone V)', file: 'sunless-01-finale-lone-v.musicxml' },
	{ label: 'Tchaikovsky 38/3', file: 'tchaikovsky-op38-3-voice.musicxml' },
];

// ── The dictionary, as `loader.ts` injects it (copied from the frequency run) ──

function loadDictionary(): void {
	const data = path.join(repo, 'apps/web/static/data');
	const manifest = JSON.parse(readFileSync(path.join(data, 'dictionary-manifest.json'), 'utf8'));
	const dictionary: Record<string, any> = {};
	for (const file of manifest.files as string[]) {
		for (const line of readFileSync(path.join(data, file), 'utf8').split(/\r?\n/)) {
			if (!line.trim()) continue;
			try {
				const [word, entry] = JSON.parse(line);
				if (entry.e !== undefined || entry.f !== undefined) entry.g = { en: entry.e || '', fr: entry.f || '' };
				dictionary[word] = entry;
			} catch {
				/* skipped, as loader.ts skips it */
			}
		}
	}
	setStressDictionary(dictionary);
	setSingerSupplement(JSON.parse(readFileSync(path.join(data, 'singer-supplement.json'), 'utf8')));
	setGlossDictionary(dictionary);
	setBlurbData(JSON.parse(readFileSync(path.join(data, 'blurb-composer.json'), 'utf8')));
	installHomographEntries(dictionary, JSON.parse(readFileSync(path.join(data, 'homographs.json'), 'utf8')));
}

async function parse(file: string): Promise<ParsedScore> {
	const xml = readFileSync(path.join(FIXTURES, file), 'utf8');
	return (await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(xml) as unknown as Document, sourcePath: file })).score;
}

const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const nameOf = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
const cents = (a: number, b: number) => 1200 * Math.log2(a / b);

/** Consecutive chain heads (in performance order) that pass `test` are one place. */
function places(heads: readonly NoteFacts[], test: (f: NoteFacts) => boolean, label: (f: NoteFacts) => string = (f) => `bar ${f.note.measureIndex + 1} [${f.note.vowel}] ${nameOf(f.note.midi)}`): { notes: number; places: number; where: string[] } {
	let notes = 0;
	let placeCount = 0;
	let inRun = false;
	const where: string[] = [];
	for (const f of heads) {
		if (test(f)) {
			notes++;
			if (!inRun) {
				placeCount++;
				where.push(label(f));
			}
			inRun = true;
		} else inRun = false;
	}
	return { notes, places: placeCount, where };
}

interface Row {
	song: string;
	voice: string;
	transpose: number;
	range: string;
	sungNotes: number;
	ringed: { notes: number; places: number; where: string[] };
	aboveFR1: number;
	handoff: { notes: number; memoSustained: number; held: number; heldPlaces: number };
	zone: { notes: number; close: number; closeMemoSustained: number; closeHeld: number; share: number; entriesExits: number };
	onTurn: { notes: number; memoSustained: number; held: number; longClimb: number; heldOrClimbPlaces: number };
	/** Alternatives for "on the turn", reported because the memo's definition is not stated. */
	turnAlt: { within100: number; within100MemoSus: number; flipToClose: number; flipToCloseMemoSus: number };
	closeAtOrAboveFR1: { memo: number; ringOrAbove: number };
	item8Entry: number;
	item8EntryOutsideRing: number;
	leaps: { up8: number; crossBoundary: number; crossPassaggioTyped: number };
	typed: {
		isTreble: boolean | undefined;
		comments: { sustained: number; turning: number; closedU: number; total: number };
		bothWhoopAndClosedU: number;
		bothItem7AndTurning: number;
		ringedAlsoComment: number;
		shareAtOrAbovePrimo: number;
		/** Item 6 suggestion: the zone anchored to the typed primo, primo to a major third above (the width of E♭4 to G4). */
		anchoredZoneShare: number;
	};
	placeholderIsTreble: boolean | undefined;
}

async function runOne(song: (typeof SONGS)[number], voice: Voice): Promise<Row> {
	const written = await parse(song.file);
	const top = Math.max(...written.vocalLine.filter((e) => e.type === 'note' && e.pitch).map((e) => pitchToMidi(e.pitch!)));
	const shift = pitchToMidi(voice.top) - top;
	const reading = transposeScore(written, shift);
	const sung = sungReading(reading, { openSyllabification: false });

	const chain = (snapshot: VoiceProfileSnapshot) => {
		const analyzed = resolveAdvice(analyzeScore(sung.analysisScore, snapshot, sung.vowelResolver));
		const notes = noteConditions(sung.analysisScore, snapshot, analyzed.events, { vowelForEvent: sung.vowelResolver, barsFrom: sung.score }).notes;
		const facts = noteFacts(notes, snapshot);
		return { analyzed, notes, facts };
	};

	const generic = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, voice.id);
	const { analyzed, notes, facts } = chain(generic.snapshot);
	const ev = (f: NoteFacts): AnalyzedEvent | undefined => analyzed.events[f.note.eventId];

	// Chain quavers, for §13's dotted-quarter test.
	const chainQuavers = new Map<number, number>();
	facts.forEach((f, i) => chainQuavers.set(f.headIndex, (chainQuavers.get(f.headIndex) ?? 0) + notes[i].quavers));
	const heads = facts.filter((f) => f.chainHead && f.note.vowel !== undefined);
	const memoSustained = (f: NoteFacts) => (chainQuavers.get(f.headIndex) ?? 0) >= MEMO_SUSTAINED_QUAVERS - 1e-9;
	const held = (f: NoteFacts) => f.note.held;

	const ring = (f: NoteFacts) => ev(f)?.crossing === true;
	const above = (f: NoteFacts) => ev(f)?.aboveFirstResonance === true;
	const turnCents = (f: NoteFacts) => (f.fR1Hz !== undefined ? cents(2 * f.foHz, f.fR1Hz) : undefined);
	const onTurn = (f: NoteFacts) => {
		const c = turnCents(f);
		return c !== undefined && Math.abs(c) <= ON_TURN_CENTS;
	};
	const inZone = (m: number) => m >= MEZZO_ZONE.lo && m <= MEZZO_ZONE.hi;

	// A long climb: walk back over consecutive rising chain heads in the same phrase.
	const headList = facts.filter((f) => f.chainHead);
	const longClimb = (f: NoteFacts) => {
		const k = headList.indexOf(f);
		let j = k;
		while (j > 0 && headList[j - 1].note.phrase.index === f.note.phrase.index && headList[j - 1].note.midi < headList[j].note.midi) j--;
		return f.note.midi - headList[j].note.midi >= LONG_CLIMB_SEMITONES;
	};

	// Item 8 as the change: a close vowel whose fo passes above its fR1 where the previous sung note was not above its own.
	let item8Entry = 0;
	let item8EntryOutsideRing = 0;
	for (let k = 0; k < headList.length; k++) {
		const f = headList[k];
		if (!f.note.vowel || !MEMO_CLOSE.has(f.note.vowel)) continue;
		if (!(f.centsFromFR1 !== undefined && f.centsFromFR1 > 0)) continue;
		const prev = headList[k - 1];
		const prevAbove = prev && prev.note.phrase.index === f.note.phrase.index && prev.centsFromFR1 !== undefined && prev.centsFromFR1 > 0;
		if (prevAbove) continue;
		item8Entry++;
		if (!ring(f)) item8EntryOutsideRing++;
	}

	// Leaps (item 9): an ascending leap of at least `leapSemitones` that crosses the arriving vowel's turning pitch or fR1.
	let up8 = 0;
	let crossBoundary = 0;
	let crossPassaggioTyped = 0;
	const primoT = pitchToMidi(voice.passaggio.primo);
	const secondoT = pitchToMidi(voice.passaggio.secondo);
	for (let k = 1; k < headList.length; k++) {
		const f = headList[k];
		const a = f.note.approach;
		if (!a || a.band !== 'leap-up' || a.semitones < COMMENT_DEFAULTS.leapSemitones) continue;
		up8++;
		const fromMidi = f.note.midi - a.semitones;
		const fromHz = 440 * 2 ** ((fromMidi - 69) / 12);
		if (f.fR1Hz !== undefined) {
			const bounds = [f.fR1Hz / 2, f.fR1Hz];
			if (bounds.some((b) => fromHz < b && f.foHz >= b)) crossBoundary++;
		}
		if ([primoT, secondoT].some((b) => fromMidi < b && f.note.midi >= b)) crossPassaggioTyped++;
	}

	// The zone as a share of sung time, as `PassaggioZones` measures shares.
	const totals = aggregatePhonation(sung.analysisScore);
	const total = fractionToNumber(totals.total);
	let zoneTime = 0;
	let atOrAbovePrimo = 0;
	let anchored = 0;
	for (const [midi, q] of totals.byPitch) {
		if (inZone(midi)) zoneTime += fractionToNumber(q);
		if (midi >= primoT) atOrAbovePrimo += fractionToNumber(q);
		if (midi >= primoT && midi <= primoT + (MEZZO_ZONE.hi - MEZZO_ZONE.lo)) anchored += fractionToNumber(q);
	}
	let entriesExits = 0;
	for (let k = 1; k < headList.length; k++) if (inZone(headList[k].note.midi) !== inZone(headList[k - 1].note.midi)) entriesExits++;

	// The typed run: the same placeholder fR1, with Miller's literature passaggi typed.
	const typedSnap: VoiceProfileSnapshot = { ...generic.snapshot, passaggio: { ...voice.passaggio } };
	const typed = chain(typedSnap);
	const treble = isTreble(typedSnap);
	const all = noteComments({ facts: typed.facts, treble });
	const byId = new Map(all.map((c) => [c.eventId, c]));
	const tHeads = typed.facts.filter((f) => f.chainHead && f.note.vowel !== undefined);
	const tRing = (f: NoteFacts) => typed.analyzed.events[f.note.eventId]?.crossing === true;
	const tTurn = (f: NoteFacts) => f.fR1Hz !== undefined && Math.abs(cents(2 * f.foHz, f.fR1Hz)) <= ON_TURN_CENTS;
	const tClimb = (f: NoteFacts) => {
		const list = typed.facts.filter((g) => g.chainHead);
		const k = list.indexOf(f);
		let j = k;
		while (j > 0 && list[j - 1].note.phrase.index === f.note.phrase.index && list[j - 1].note.midi < list[j].note.midi) j--;
		return f.note.midi - list[j].note.midi >= LONG_CLIMB_SEMITONES;
	};

	const lo = Math.min(...heads.map((f) => f.note.midi));
	const hi = Math.max(...heads.map((f) => f.note.midi));
	const turnSel = (f: NoteFacts) => onTurn(f) && (held(f) || longClimb(f));

	return {
		song: song.label,
		voice: voice.id,
		transpose: shift,
		range: `${nameOf(lo)}–${nameOf(hi)}`,
		sungNotes: heads.length,
		ringed: places(heads, ring, (f) => {
			const e = sung.analysisScore.vocalLine.find((x) => x.id === f.note.eventId);
			const bar = sung.analysisScore.measures[f.note.measureIndex]?.number ?? String(f.note.measureIndex + 1);
			return `bar ${bar} [${f.note.vowel}] ${nameOf(f.note.midi)} “${e?.syllable?.text ?? ''}”`;
		}),
		aboveFR1: heads.filter(above).length,
		handoff: {
			notes: heads.filter((f) => f.note.midi >= HANDOFF.lo && f.note.midi <= HANDOFF.hi && MEMO_OPEN.has(f.note.vowel!)).length,
			memoSustained: heads.filter((f) => f.note.midi >= HANDOFF.lo && f.note.midi <= HANDOFF.hi && MEMO_OPEN.has(f.note.vowel!) && memoSustained(f)).length,
			held: heads.filter((f) => f.note.midi >= HANDOFF.lo && f.note.midi <= HANDOFF.hi && MEMO_OPEN.has(f.note.vowel!) && held(f)).length,
			heldPlaces: places(heads, (f) => f.note.midi >= HANDOFF.lo && f.note.midi <= HANDOFF.hi && MEMO_OPEN.has(f.note.vowel!) && held(f)).places,
		},
		zone: {
			notes: heads.filter((f) => inZone(f.note.midi)).length,
			close: heads.filter((f) => inZone(f.note.midi) && MEMO_CLOSE.has(f.note.vowel!)).length,
			closeMemoSustained: heads.filter((f) => inZone(f.note.midi) && MEMO_CLOSE.has(f.note.vowel!) && memoSustained(f)).length,
			closeHeld: heads.filter((f) => inZone(f.note.midi) && MEMO_CLOSE.has(f.note.vowel!) && held(f)).length,
			share: total > 0 ? zoneTime / total : 0,
			entriesExits,
		},
		onTurn: {
			notes: heads.filter(onTurn).length,
			memoSustained: heads.filter((f) => onTurn(f) && memoSustained(f)).length,
			held: heads.filter((f) => onTurn(f) && held(f)).length,
			longClimb: heads.filter((f) => onTurn(f) && longClimb(f)).length,
			heldOrClimbPlaces: places(heads, turnSel).places,
		},
		turnAlt: {
			within100: heads.filter((f) => Math.abs(turnCents(f) ?? Infinity) <= 100).length,
			within100MemoSus: heads.filter((f) => Math.abs(turnCents(f) ?? Infinity) <= 100 && memoSustained(f)).length,
			flipToClose: headList.filter((f, k) => k > 0 && f.note.vowel !== undefined && ev(f)?.timbre === 'close' && ev(headList[k - 1])?.timbre === 'open').length,
			flipToCloseMemoSus: headList.filter((f, k) => k > 0 && f.note.vowel !== undefined && ev(f)?.timbre === 'close' && ev(headList[k - 1])?.timbre === 'open' && memoSustained(f)).length,
		},
		closeAtOrAboveFR1: {
			memo: heads.filter((f) => MEMO_CLOSE.has(f.note.vowel!) && f.centsFromFR1 !== undefined && f.centsFromFR1 >= 0).length,
			ringOrAbove: heads.filter((f) => MEMO_CLOSE.has(f.note.vowel!) && (ring(f) || above(f))).length,
		},
		item8Entry,
		item8EntryOutsideRing,
		leaps: { up8, crossBoundary, crossPassaggioTyped },
		typed: {
			isTreble: treble,
			comments: {
				sustained: all.filter((c) => c.kinds.includes('sustained')).length,
				turning: all.filter((c) => c.kinds.includes('turning')).length,
				closedU: all.filter((c) => c.kinds.includes('closedU')).length,
				total: all.length,
			},
			bothWhoopAndClosedU: tHeads.filter((f) => tRing(f) && byId.get(f.note.eventId)?.kinds.includes('closedU')).length,
			bothItem7AndTurning: tHeads.filter((f) => tTurn(f) && (f.note.held || tClimb(f)) && byId.get(f.note.eventId)?.kinds.includes('turning')).length,
			ringedAlsoComment: tHeads.filter((f) => tRing(f) && byId.has(f.note.eventId)).length,
			shareAtOrAbovePrimo: total > 0 ? atOrAbovePrimo / total : 0,
			anchoredZoneShare: total > 0 ? anchored / total : 0,
		},
		placeholderIsTreble: isTreble(generic.snapshot),
	};
}

test('lane 120: the §13 song test, rebuilt', async () => {
	if (typeof CROSSING_TOLERANCE_CENTS !== 'number') throw new Error('CROSSING_TOLERANCE_CENTS did not import');
	if (process.env.LANE120_NO_DICTIONARY !== '1') loadDictionary();
	const rows: Row[] = [];
	for (const song of SONGS) for (const voice of VOICES) rows.push(await runOne(song, voice));
	const out = path.join(here, 'out');
	mkdirSync(out, { recursive: true });
	const tag = process.env.LANE120_NO_DICTIONARY === '1' ? '-no-dictionary' : '';
	writeFileSync(path.join(out, `song-test${tag}.json`), JSON.stringify(rows, null, '\t') + '\n');

	const pct = (n: number) => `${Math.round(n * 100)}%`;
	const lines = [
		`# Lane 120 song test${tag} (memo §13 rebuilt)`,
		'',
		'Placeholder fR1 for each declared type, no sung vowels. Notes are tie-chain heads with a resolved vowel. "memo-sus" is §13\'s dotted quarter or longer over the chain; "held" is `NoteCondition.held`.',
		'',
		'| Song | Voice | Shift | Range | Sung notes | Ringed notes (places) | Above fR1 | Hand-off D5–F5 open: all / memo-sus / held (held places) | E♭4–G4: notes / close / close memo-sus / close held | Zone share, entries+exits | On the turn: all / memo-sus / held / long climb (held-or-climb places) | Close at or above fR1: memo / ring-or-above | Item 8 entries (outside ring) | Leaps ≥ m6: all / cross a boundary / cross typed passaggio |',
		'|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
		...rows.map(
			(r) =>
				`| ${r.song} | ${r.voice} | ${r.transpose} | ${r.range} | ${r.sungNotes} | ${r.ringed.notes} (${r.ringed.places}) | ${r.aboveFR1} | ${r.handoff.notes} / ${r.handoff.memoSustained} / ${r.handoff.held} (${r.handoff.heldPlaces}) | ${r.zone.notes} / ${r.zone.close} / ${r.zone.closeMemoSustained} / ${r.zone.closeHeld} | ${pct(r.zone.share)}, ${r.zone.entriesExits} | ${r.onTurn.notes} / ${r.onTurn.memoSustained} / ${r.onTurn.held} / ${r.onTurn.longClimb} (${r.onTurn.heldOrClimbPlaces}) | ${r.closeAtOrAboveFR1.memo} / ${r.closeAtOrAboveFR1.ringOrAbove} | ${r.item8Entry} (${r.item8EntryOutsideRing}) | ${r.leaps.up8} / ${r.leaps.crossBoundary} / ${r.leaps.crossPassaggioTyped} |`,
		),
		'',
		'## "On the turn": alternatives',
		'',
		'| Song | Voice | 2fo within 100 cents of fR1: all / memo-sus | Timbre flips open to close (stem flips down to up): all / memo-sus |',
		'|---|---|---|---|',
		...rows.map((r) => `| ${r.song} | ${r.voice} | ${r.turnAlt.within100} / ${r.turnAlt.within100MemoSus} | ${r.turnAlt.flipToClose} / ${r.turnAlt.flipToCloseMemoSus} |`),
		'',
		'## With Miller 1986 literature passaggi typed (same placeholder fR1)',
		'',
		'| Song | Voice | isTreble (placeholder / typed) | Comments fired: sustained / turning / closedU (notes) | Ringed and a comment | Ring and comment 3 | Item 7 and comment 2 | Share at or above typed primo | Zone anchored at typed primo (primo to a major third above) |',
		'|---|---|---|---|---|---|---|---|---|',
		...rows.map(
			(r) =>
				`| ${r.song} | ${r.voice} | ${String(r.placeholderIsTreble)} / ${String(r.typed.isTreble)} | ${r.typed.comments.sustained} / ${r.typed.comments.turning} / ${r.typed.comments.closedU} (${r.typed.comments.total}) | ${r.typed.ringedAlsoComment} | ${r.typed.bothWhoopAndClosedU} | ${r.typed.bothItem7AndTurning} | ${pct(r.typed.shareAtOrAbovePrimo)} | ${pct(r.typed.anchoredZoneShare)} |`,
		),
		'',
		'## Ringed places',
		'',
		...rows.filter((r) => r.ringed.places > 0).map((r) => `- ${r.song}, ${r.voice}: ${r.ringed.where.join('; ')}`),
		'',
	];
	writeFileSync(path.join(out, `song-test${tag}.md`), lines.join('\n'));
	console.log(lines.join('\n'));
});

// ── Step 1: the built code (`acoustic-events.ts`), as the page runs it ──

const ITEMS: EventItem[] = ['whoop', 'handoff', 'mezzoPlace', 'colour', 'tenorClose', 'leap'];

interface Step1Row {
	song: string;
	voice: string;
	/** Places (notes) per item, after precedence: no note carries two cues. */
	items: Record<EventItem, { places: number; notes: number }>;
	sustainedHeads: number;
	mezzoShare: number | null;
	/** Notes whose test sits within one cent of its edge, so a sub-cent change of fR1 flips them (DESK answer 8). */
	knife: { ring: number; turn: number; leap: number };
}

async function step1One(song: (typeof SONGS)[number], voice: Voice): Promise<Step1Row> {
	const written = await parse(song.file);
	const top = Math.max(...written.vocalLine.filter((e) => e.type === 'note' && e.pitch).map((e) => pitchToMidi(e.pitch!)));
	const reading = transposeScore(written, pitchToMidi(voice.top) - top);
	const sung = sungReading(reading, { openSyllabification: false });
	const snapshot = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, voice.id).snapshot;
	const analyzed = resolveAdvice(analyzeScore(sung.analysisScore, snapshot, sung.vowelResolver));
	const notes = noteConditions(sung.analysisScore, snapshot, analyzed.events, { vowelForEvent: sung.vowelResolver, barsFrom: sung.score }).notes;
	const facts = noteFacts(notes, snapshot);
	const ev = acousticEvents({ facts, profile: snapshot, voiceType: voice.id, score: sung.analysisScore });
	const items = Object.fromEntries(ITEMS.map((i) => [i, { places: 0, notes: 0 }])) as Step1Row['items'];
	for (const p of ev.places) {
		items[p.item].places++;
		items[p.item].notes += p.heads.length;
	}
	const heads = headsOf(facts).filter((h) => h.f.note.vowel !== undefined);
	const edge = (c: number | undefined) => c !== undefined && Math.abs(Math.abs(c) - ON_TURN_CENTS) < 1;
	return {
		song: song.label,
		voice: voice.id,
		items,
		sustainedHeads: heads.filter(isSustained).length,
		mezzoShare: ev.mezzoShare ? ev.mezzoShare.share : null,
		knife: {
			ring: heads.filter((h) => edge(h.f.centsFromFR1)).length,
			turn: heads.filter((h) => h.f.fR1Hz !== undefined && edge(cents(2 * h.f.foHz, h.f.fR1Hz))).length,
			leap: heads.filter((h) => {
				const a = h.f.note.approach;
				if (!a || a.band !== 'leap-up' || a.semitones < COMMENT_DEFAULTS.leapSemitones || h.f.fR1Hz === undefined) return false;
				const from = 440 * 2 ** ((h.f.note.midi - a.semitones - 69) / 12);
				return [h.f.fR1Hz / 2, h.f.fR1Hz].some((b) => Math.abs(cents(from, b)) < 1 || Math.abs(cents(h.f.foHz, b)) < 1);
			}).length,
		},
	};
}

test('lane 120: Step 1 counts, from the built code', async () => {
	if (process.env.LANE120_NO_DICTIONARY !== '1') loadDictionary();
	const rows: Step1Row[] = [];
	for (const song of SONGS) for (const voice of VOICES) rows.push(await step1One(song, voice));
	const out = path.join(here, 'out');
	mkdirSync(out, { recursive: true });
	const tag = process.env.LANE120_NO_DICTIONARY === '1' ? '-no-dictionary' : '';
	writeFileSync(path.join(out, `step1-counts${tag}.json`), JSON.stringify(rows, null, '\t') + '\n');
	const c = (x: { places: number; notes: number }) => `${x.places} (${x.notes})`;
	const lines = [
		`# Lane 120 Step 1 counts${tag}, from \`acousticEvents\``,
		'',
		'Declared voice type, placeholder fR1, nothing typed or sung, transposed as §13. Each cell is places (notes), after precedence. "Sustained" is the Step 1 rule (DESK answer 3). "Knife" counts notes within one cent of a test edge: ring (fo to fR1), turn (2fo to fR1), leap (start or arrival to fR1/2 or fR1).',
		'',
		'| Song | Voice | Sustained heads | Item 4 whoop | Item 5 hand-off | Item 6 place | Item 6 share | Item 7 colour | Item 8 tenor | Item 9 leap | Knife: ring / turn / leap |',
		'|---|---|---|---|---|---|---|---|---|---|---|',
		...rows.map(
			(r) =>
				`| ${r.song} | ${r.voice} | ${r.sustainedHeads} | ${c(r.items.whoop)} | ${c(r.items.handoff)} | ${c(r.items.mezzoPlace)} | ${r.mezzoShare === null ? 'none' : `${Math.round(r.mezzoShare * 100)}%`} | ${c(r.items.colour)} | ${c(r.items.tenorClose)} | ${c(r.items.leap)} | ${r.knife.ring} / ${r.knife.turn} / ${r.knife.leap} |`,
		),
		'',
	];
	writeFileSync(path.join(out, `step1-counts${tag}.md`), lines.join('\n'));
});

// Sets kept visible for the report's comparison with the code's own sets.
void OPEN_VOWELS;
void CLOSE_VOWELS;
