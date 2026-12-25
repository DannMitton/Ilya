/**
 * correction.ts — the hand correction of a read, as pure data.
 *
 * N.92 first slice, ruled by Dann 2026-08-24: the template is Finale's Speedy
 * Entry BEHAVIOUR, not its chrome. Scope for this ship is ALTER and DELETE of
 * existing notes. Insertion is N.92 proper and is not here.
 *
 * WHY A DIFF AND NOT AN EDITED SCORE. A page read is not stored as its result:
 * `restoreFrom` in `+page.svelte` re-ingests the STORED BYTES on reload, so the
 * reader runs again and rebuilds the vocal line from the same greyscale ink.
 * A correction that edited the line in place would be destroyed by that
 * re-read, and "a placement made by hand must survive a re-read" is the ruled
 * protected class. So a correction is a map keyed by EVENT ID, applied after
 * the read, exactly as `PairingMap` already is. The reader's ids are
 * deterministic (`run_page2.py` builds them from measure and x since N.97), so
 * the same bytes re-read give the same ids and the same corrections land again.
 * `migrateCorrectionIds` below carries a map written under the older
 * measure-onset-x scheme across to this one.
 *
 * PURE, AND OUT OF THE COMPONENT ON PURPOSE, the note-picker.ts discipline:
 * every rule below is testable under vitest's node environment with no DOM.
 *
 * `VocalLineEvent` was not touched by the first ship. A6 added one field to it,
 * `singerMarks`, which `singer-marks.ts` writes; `applyCorrections` returns
 * ordinary events built from the ones the parser produced.
 */

import {
	pitchToMidi,
	spellPitch,
	type Fraction,
	type GraceNote,
	type NoteBase,
	type Pitch,
	type SpellingContext,
	type TupletInfo,
	type VocalLineEvent
} from '@ilya/score-parser';
import { withMarks, type NoteMarks } from './singer-marks';
import { withForm, type AccidentalForm } from './accidental-brackets';

/**
 * One note's correction. Every field is optional and absent means untouched,
 * so a correction that only changes a duration carries no pitch and cannot
 * silently restate one.
 *
 * `deleted` is `true` or absent, never `false`: an un-delete is the removal of
 * the entry, so there is one representation of each state and no way to store
 * a contradiction.
 */
export interface NoteCorrection {
	pitch?: Pitch;
	base?: NoteBase;
	dots?: number;
	deleted?: true;

	/* ── N.92 slice 3, and every one of these is ADDITIVE ─────────────────
	   The stored shape grew by four optional fields and lost nothing. A map
	   written by slice 1 or slice 2 carries none of them, reads back
	   identically, and behaves as it always did; a map written by this slice
	   and read by an older build would lose the four and keep the rest, which
	   is the same forward story `dots` had when it arrived.

	   NO NEW SAVE SITE. N.27's rule stands: corrections are still the one
	   stored diff, still keyed by event id, still written where they were
	   written before. What changed is what a record may say, not where it
	   lives. */

	/**
	 * This entry is not in the read: the singer entered it by hand, and the
	 * record IS the entry rather than an amendment to one.
	 *
	 * `after` names the entry it follows, or null for the head of the part. It
	 * may name a reader event or another hand-entered one, so several entries
	 * in one gap form a chain whose order cannot be ambiguous. An id, never an
	 * index, for the reason the whole diff is keyed by id: an index into the
	 * read moves when the next pass finds one more event.
	 *
	 * `measureIndex` (cause 1c, 2026-10-15, ADDITIVE like every field in this
	 * block) is the measure the singer entered it in. A gap has no measure of
	 * its own, so the head gap of measure k is anchored to the last entry of
	 * k − 1; without this the note would be seated at the end of k − 1 while
	 * the loupe showed k. ABSENT MEANS THE ANCHOR'S MEASURE, which is what every
	 * record written before this field reads as. A record written with it and
	 * read by an older build loses the field and seats the note in the anchor's
	 * measure, which is the old behaviour.
	 */
	entered?: { after: string | null; measureIndex?: number };

	/**
	 * Note or rest, overriding what the read said. Absent means untouched,
	 * exactly as `pitch` and `base` do.
	 *
	 * A STRING RATHER THAN A FLAG, and deliberately unlike `deleted`. `deleted`
	 * is `true` or absent because absence has a natural meaning there. Here
	 * three states are real: as read, forced to a rest, and forced back to a
	 * note, and a boolean could only carry two of them.
	 */
	type?: 'note' | 'rest';

	/**
	 * A tie to the entry that follows, overriding the read. `'none'` is the
	 * singer removing a tie the reader found, which absence cannot say.
	 */
	tied?: 'start' | 'none';

	/** The hand-defined tuplet group this entry belongs to. */
	tuplet?: TupletInfo;

	/* ── THE BARLINE AND TIME SIGNATURE LAYER (QUEUE row 138, 2026-11-10) ────
	   Two more ADDITIVE fields, and a layer over the reading rather than a change
	   to it: the kept MusicXML is never touched, so no event id is renamed and no
	   stored correction is orphaned (`docs/sessions/review-fable-barline-correction_r1_2026-11-10.md`,
	   findings 4 and 5). `rebar.ts` applies them after `applyCorrections`.
	   Both sit on the ENTRY THAT OPENS THE BAR, so a mark does not move when the
	   note before it is deleted. A record map written before this carries neither
	   and reads back as it always did. */

	/**
	 * A barline the reading does not have (`'before'`: a bar opens at this entry),
	 * or one it has and the singer removed (`'none'`: the reading's barline before
	 * this entry, which must be the first of its bar, is gone). Absent means the
	 * reading's own barlines stand.
	 */
	barline?: 'before' | 'none';

	/**
	 * A time signature the singer set from the bar this entry sits in. `through`
	 * `'next'` runs to the next change of signature (the reading's own, or one of
	 * the singer's), Finale's "to next time change"; `'end'` runs to the end of the
	 * song and overrides the reading's later changes. Whether the notes were
	 * re-barred is not stored: re-barring writes ordinary `barline`, `tied`, and
	 * entered-note records (`rebar-notes.ts`).
	 */
	timeSignature?: { beats: number; beatType: number; through: 'next' | 'end' };

	/* ── GRACE NOTES (N.187) ──────────────────────────────────────────────
	   One ADDITIVE field. A grace note is a sung pitch that takes no time and
	   lives in `ParsedScore.graceNotes`, never in the line, so a correction
	   that moves a note across that boundary has to be a record of its own. */

	/**
	 * `{ slash }`: this note is a grace note. On a read full note it is the
	 * singer making a grace note of it (the scan read a grace note as a full
	 * note): `applyCorrections` leaves it out of the line exactly as it leaves
	 * out a deleted note, and `grace-layer.ts` puts it in the grace list. On a
	 * hand-added entry it is the entry itself (`entered.after` the entry it
	 * follows). On a read grace note it says whether the stroke is drawn.
	 *
	 * `'none'`: a grace note the reader found, made a full note again by the
	 * singer: `applyCorrections` emits it into the line, before its principal,
	 * with its own `base` as its duration.
	 */
	grace?: { slash: boolean } | 'none';

	/* ── KEY CHANGES (N.192, step 6b) ─────────────────────────────────────
	   One ADDITIVE field, a layer over the reading as the barline and the time
	   signature are: the kept MusicXML is never touched. It sits on the ENTRY THAT
	   OPENS THE BAR, applied by `key-signature.ts` where `BarLayer` builds the
	   corrected score. */

	/**
	 * The key signature the singer set from the bar this entry opens. `through`
	 * `'next'` runs to the next change of key (the reading's own or another of the
	 * singer's); `'end'` runs to the end of the song. `notes` `'follow'` re-spells the
	 * notes that sat on the old key's altered letters to the new key's (the scan's
	 * case: the reader applied a misread signature); `'keep'` changes no pitch.
	 * `'remove'` takes the bar back to the key before it, the notes following.
	 */
	keySignature?: { fifths: number; through: 'next' | 'end'; notes: 'follow' | 'keep' } | 'remove';

	/** A6, ADDITIVE: the four singer's marks, `'on'` added, `'off'` removed from the read, an absent key the read.
	 *  Never stored empty; written, settled, and applied by `singer-marks.ts`. */
	noteMarks?: NoteMarks;

	/** A7 (N.190 part 2), ADDITIVE: the singer's brackets on this note's accidental, `'parens'` on or `'bare'` off; absent, as read.
	 *  Never a sign (the sign is the pitch's own); written and settled by `accidental-brackets.ts`. */
	accidentalForm?: AccidentalForm;
}

/** N.187: a correction that makes this (read or entered) note a grace note: it stands out of the line. */
export const madeGrace = (c: NoteCorrection | undefined): boolean => !!c && c.grace !== undefined && c.grace !== 'none';

/** Corrections by event id, the shape `PairingMap` already established. */
export type CorrectionMap = Record<string, NoteCorrection>;

/** The diatonic letters in order from C, for stepping. */
const STEPS: Pitch['step'][] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/**
 * The seven digits Finale's Speedy Entry binds, kept because Dann knows them in
 * his fingers. 2 and 1 (the 32nd and the 64th) joined at N.183, QUEUE row 75
 * (Dann 2026-10-11 18:59). The map is exported so the touch buttons and the key handler
 * cannot drift apart: there is one table, and both read it.
 */
export const DIGIT_BASE: Record<string, NoteBase> = {
	'1': '64th',
	'2': '32nd',
	'3': '16th',
	'4': 'eighth',
	'5': 'quarter',
	'6': 'half',
	'7': 'whole'
};

/**
 * The lengths a singer chooses from on touch, in order 64th to whole, each with
 * its SMuFL metronome-note glyph (the stem-up form) and its word (N.92 slice 2;
 * the 32nd and 64th since N.183, QUEUE row 75). `metNote64thUp` U+E1DD and
 * `metNote32ndUp` U+E1DB follow SMuFL's sequence, as the five before them do
 * (`metNote16thUp` U+E1D9, `metNote8thUp` U+E1D7); Finale Maestro carries both
 * (`FinaleMaestro.json`, `glyphBBoxes`). `CorrectionSurface.svelte` draws them.
 */
export const LENGTH_CELLS: ReadonlyArray<{ base: NoteBase; glyph: string; key: string }> = [
	{ base: '64th', glyph: '\uE1DD', key: 'correct.len64th' },
	{ base: '32nd', glyph: '\uE1DB', key: 'correct.len32nd' },
	{ base: '16th', glyph: '\uE1D9', key: 'correct.len16th' },
	{ base: 'eighth', glyph: '\uE1D7', key: 'correct.len8th' },
	{ base: 'quarter', glyph: '\uE1D5', key: 'correct.lenQuarter' },
	{ base: 'half', glyph: '\uE1D3', key: 'correct.lenHalf' },
	{ base: 'whole', glyph: '\uE1D2', key: 'correct.lenWhole' },
];

/** Whole-note units of each base, before dots. */
const BASE_FRACTION: Record<NoteBase, Fraction> = {
	breve: { numerator: 2, denominator: 1 },
	whole: { numerator: 1, denominator: 1 },
	half: { numerator: 1, denominator: 2 },
	quarter: { numerator: 1, denominator: 4 },
	eighth: { numerator: 1, denominator: 8 },
	'16th': { numerator: 1, denominator: 16 },
	'32nd': { numerator: 1, denominator: 32 },
	'64th': { numerator: 1, denominator: 64 },
	'128th': { numerator: 1, denominator: 128 }
};

function gcd(a: number, b: number): number {
	return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/**
 * The sounding length of `base` with `dots`, in whole-note units, reduced.
 *
 * A dot adds half of what precedes it, so n dots multiply by (2^(n+1) - 1) /
 * 2^n. TUPLETS ARE DELIBERATELY NOT HANDLED: `Duration.tuplet` is preserved by
 * `applyCorrections` where it was already present, but this ship offers no way
 * to add or change one, and the reader does not attempt tuplets at all (its own
 * README lists them as a blind spot). A corrected note that carried a tuplet
 * keeps it and keeps the parser's own fraction.
 */
export function durationFraction(base: NoteBase, dots: number): Fraction {
	const b = BASE_FRACTION[base];
	const num = b.numerator * (2 ** (dots + 1) - 1);
	const den = b.denominator * 2 ** dots;
	const g = gcd(num, den) || 1;
	return { numerator: num / g, denominator: den / g };
}

/**
 * One diatonic staff step up or down, spelling preserved.
 *
 * A staff step moves the NOTEHEAD, so the letter and octave change and the
 * accidental does not: a singer nudging a misread F♯ up wants G♯, which is what
 * the printed key signature would give them, not G natural. A step is the one
 * pitch operation that does not ask the spelling policy, because a semitone
 * count cannot express "one line or space" (a step is one or two semitones
 * depending where it falls) and the accidental it carries is already the
 * singer's own.
 */
export function stepPitch(p: Pitch, direction: 1 | -1): Pitch {
	const i = STEPS.indexOf(p.step);
	const next = (i + direction + 7) % 7;
	const wrapped = direction > 0 ? next < i : next > i;
	return { step: STEPS[next], alter: p.alter, octave: p.octave + (wrapped ? direction : 0) };
}

/** One octave up or down. Spelling is untouched; only the octave moves. */
export function octavePitch(p: Pitch, direction: 1 | -1): Pitch {
	return { ...p, octave: p.octave + direction };
}

/**
 * One semitone up or down, spelled by the app's ONE speller in the key the note
 * sounds in (N.92 slice 2, ruled by Dann 2026-08-24).
 *
 * This used to call `transposePitch`, which spells sharps only, so nudging D
 * down gave C♯ in every key including E flat major, where the note on the page
 * is a D flat. `spellPitch` reads the key instead. Pass the key in force at
 * this note and, where the score carries no key at all, the note before it.
 *
 * A nudge is a change of PITCH, so the spelling it lands on is the policy's to
 * choose. The three accidental verbs below are a change of SPELLING, and there
 * the singer's choice is the answer and the policy is not consulted.
 */
export function semitonePitch(
	p: Pitch,
	direction: 1 | -1,
	context: SpellingContext = {}
): Pitch {
	return spellPitch(pitchToMidi(p) + direction, context);
}

/**
 * THE PITCH LIMITS, C1 AND C7. RATIFIED BY DANN 2026-09-27 21:26, offered by
 * the desk from the literature (Basso profondo: B♭1 Rachmaninoff, F1
 * Penderecki, octavists to C1; Soprano: G6 and G♯6 in «Popoli di Tessaglia!»
 * and *Esclarmonde*). Seen before the ruling: holding the down arrow walked a
 * note to E-13. A bound moves if a real score is found that writes past it.
 *
 * A step whose landing is outside the limits does nothing, and the page then
 * pushes nothing to Undo. The bound is on the sounding MIDI number, so B♯0
 * (C1's own pitch) is inside and C♯7 is not. A note already read outside the
 * limits may still step TOWARD them, so a misread can always be walked home.
 */
export const PITCH_FLOOR_MIDI = 24;
export const PITCH_CEILING_MIDI = 96;

export function stepAllowed(from: Pitch, to: Pitch): boolean {
	const t = pitchToMidi(to);
	if (t >= PITCH_FLOOR_MIDI && t <= PITCH_CEILING_MIDI) return true;
	const f = pitchToMidi(from);
	return t < PITCH_FLOOR_MIDI ? t > f : t < f;
}

/**
 * THE ACCIDENTAL VERBS (N.92 slice 2, ruled by Dann 2026-08-24).
 *
 * CUMULATIVE, AND TWO CLICKS REACH DOUBLES. Flat lowers the spelling one degree
 * per click (B, B♭, B𝄫), sharp raises it, and natural resets to the plain
 * letter. A third click in the same direction does nothing: the alteration is
 * capped at a double, which is where notation itself stops.
 *
 * SOUND FOLLOWS SPELLING. The letter and the octave never move, so a flattened
 * B sounds a semitone lower, exactly as the singer sees it. That is the whole
 * point of the slice: a B natural the reader got wrong becomes a B flat, and
 * not the A sharp a semitone nudge used to give.
 *
 * Each verb returns the SAME pitch object when it would change nothing, so a
 * capped click leaves the correction map untouched.
 */
export function flatPitch(p: Pitch): Pitch {
	return p.alter <= -2 ? p : { ...p, alter: p.alter - 1 };
}

/** One sharp higher in spelling, capped at a double sharp. See `flatPitch`. */
export function sharpPitch(p: Pitch): Pitch {
	return p.alter >= 2 ? p : { ...p, alter: p.alter + 1 };
}

/** The plain letter: every sharp and flat removed. See `flatPitch`. */
export function naturalPitch(p: Pitch): Pitch {
	return p.alter === 0 ? p : { ...p, alter: 0 };
}

/**
 * The pitch an event currently shows, correction included. Returns undefined
 * for a rest or for an event with no pitch, which is what makes every caller
 * below able to ask without first testing the type.
 */
export function currentPitch(ev: VocalLineEvent, map: CorrectionMap): Pitch | undefined {
	return map[ev.id]?.pitch ?? ev.pitch;
}

/** The base and dots an event currently shows, correction included. */
export function currentDuration(
	ev: VocalLineEvent,
	map: CorrectionMap
): { base: NoteBase; dots: number } {
	const c = map[ev.id];
	return { base: c?.base ?? ev.duration.base, dots: c?.dots ?? ev.duration.dots };
}

/**
 * Fold one change into the map without disturbing the rest of that note's
 * correction. Returns a NEW map; nothing here mutates, so Svelte's own
 * reactivity sees an assignment rather than an in-place edit.
 *
 * An entry that ends up saying nothing is REMOVED rather than stored empty, so
 * a singer who nudges a note up and back down leaves no correction behind and
 * the stored document does not grow a record of a decision that was undone.
 */
export function withCorrection(
	map: CorrectionMap,
	id: string,
	change: NoteCorrection
): CorrectionMap {
	const next = { ...map, [id]: { ...map[id], ...change } };
	const entry = next[id];
	/* AN ENTERED RECORD IS NEVER PRUNED. For every other id the record is an
	   amendment and an empty amendment is worth nothing, but here the record is
	   the entry's whole existence: pruning it would delete the note. */
	if (entry.entered) return next;
	if (
		entry.deleted === undefined &&
		entry.pitch === undefined &&
		entry.base === undefined &&
		entry.dots === undefined &&
		entry.type === undefined &&
		entry.tied === undefined &&
		entry.tuplet === undefined &&
		entry.barline === undefined &&
		entry.timeSignature === undefined &&
		entry.grace === undefined &&
		entry.keySignature === undefined &&
		entry.noteMarks === undefined &&
		entry.accidentalForm === undefined
	) {
		const { [id]: _dropped, ...rest } = next;
		return rest;
	}
	return next;
}

/**
 * Drop a note's corrections to the NOTE, restoring exactly what the reader read.
 *
 * THE BAR'S OWN MARKS STAY (review of 2026-11-10, amendment 6). "Undo my
 * corrections to this note" is about the note; the barline and the time
 * signature that bar carries have their own verbs and their own Undo, and a
 * note that opens a hand-made bar must not take the bar with it.
 */
export function clearCorrection(map: CorrectionMap, id: string): CorrectionMap {
	const c = map[id];
	if (!c) return map;
	const { [id]: _dropped, ...rest } = map;
	if (c.barline === undefined && c.timeSignature === undefined && c.keySignature === undefined) return rest;
	return {
		...rest,
		[id]: {
			...(c.barline !== undefined ? { barline: c.barline } : {}),
			...(c.timeSignature !== undefined ? { timeSignature: c.timeSignature } : {}),
			...(c.keySignature !== undefined ? { keySignature: c.keySignature } : {}),
		},
	};
}

/**
 * Take out of one note's record whatever the read already says, and the record
 * itself if nothing is left (Corrections keeps what she did, defect 4).
 *
 * A VERB THAT ENDS WHERE THE READ BEGAN LEAVES NO CORRECTION BEHIND. A tie on
 * and off, a dot on and off, a pitch nudged up and back, a length pressed that
 * the note already had: each wrote a record equal to the read, which lit
 * Restore and counted as a correction. `withCorrection` prunes an EMPTY record
 * only; it cannot know the read, so this compares against it.
 *
 * `read` is the event as the reader read it. Without one (a note the singer
 * entered, a grace stop) nothing is compared and the map comes back as given,
 * because an entered record IS the entry and a grace note has no read event
 * in the line.
 *
 * `fields` names the fields the verb wrote, and ONLY those are settled: a
 * field the verb did not write is the singer's earlier decision and is not
 * this function's to take. Without it every field is settled (the helper's
 * own tests use that).
 *
 * THREE CASES ARE LEFT ALONE ON PURPOSE. A pitch on a note the singer made a
 * rest is kept: it is the memory `toggleRest` returns to, and so is a pitch on
 * a rest the reader found, which may be her nudge (Dann, 2026-11-24: keep it).
 * A base or dots on a record that holds a tuplet is kept: the tuplet row wrote
 * it as part of the definition. And NO PITCH IS SETTLED WHILE THE MAP HOLDS A
 * KEY MARK: under a "notes follow" mark the key layer leaves a note alone when
 * its record holds a pitch (`key-signature.ts`, `movable`), so a pitch equal to
 * the read is then her pin and not an empty decision. Coarse on purpose, the
 * cost being that a pitch nudged up and back leaves a record under a key mark;
 * the exact alternative, comparing with what the note would draw after the key
 * layer, was ruled too large a change at the centre of the model.
 */
export type SettleField = 'pitch' | 'base' | 'dots' | 'type' | 'tied';

export function settleAgainstRead(
	map: CorrectionMap,
	id: string,
	read: VocalLineEvent | undefined,
	fields?: readonly SettleField[],
): CorrectionMap {
	const c = map[id];
	if (!c || !read || c.entered) return map;
	const mine = (f: SettleField): boolean => fields === undefined || fields.includes(f);
	const next: NoteCorrection = { ...c };
	/* A read rest whose record holds a pitch KEEPS `type: 'rest'`. The pitch is
	   her nudge, kept on purpose, and only `type` makes `applyCorrections` drop
	   a rest's pitch (`c.type === 'rest'`); without it the drawn rest carries the
	   pitch and the readers with no type test (INSIGHTS, `firstOutsideRange`)
	   name a rest as a note outside her range. */
	if (mine('type') && next.type === read.type && !(read.type === 'rest' && next.pitch !== undefined)) delete next.type;
	if (mine('pitch') && next.pitch !== undefined && !Object.values(map).some((m) => m.keySignature !== undefined)) {
		const same =
			read.pitch !== undefined &&
			next.pitch.step === read.pitch.step &&
			next.pitch.alter === read.pitch.alter &&
			next.pitch.octave === read.pitch.octave;
		const memory = next.type === 'rest' && read.type !== 'rest';
		if (same && !memory) delete next.pitch;
	}
	if (next.tuplet === undefined) {
		if (mine('base') && next.base === read.duration.base) delete next.base;
		if (mine('dots') && next.dots === read.duration.dots) delete next.dots;
	}
	if (mine('tied') && next.tied !== undefined) {
		const readTied = read.tied?.type === 'start' || read.tied?.type === 'continue';
		if ((next.tied === 'start') === readTied) delete next.tied;
	}
	return withCorrection({ ...map, [id]: next }, id, {});
}

/** Whether a record says anything about the NOTE, beyond the bar's own marks. */
export function amendsNote(c: NoteCorrection | undefined): boolean {
	if (!c) return false;
	const { barline: _b, timeSignature: _t, keySignature: _k, ...rest } = c;
	return Object.values(rest).some((v) => v !== undefined);
}

/**
 * The corrected vocal line: pitches and durations replaced where corrected,
 * deleted events removed, everything else carried through untouched.
 *
 * THE SYLLABLE SURVIVES A PITCH CHANGE. It is carried by the spread, and it is
 * named here because the ship's constraint names it: a corrected pitch keeps
 * its attached syllable, and the syllable-assignment machinery is not consulted
 * or altered by anything in this file. The event ID is likewise preserved, so
 * `PairingMap` and every id-keyed consumer downstream still resolve.
 *
 * A DELETED NOTE'S SYLLABLE GOES WITH IT, which is the point: the deletions
 * this ship exists for are the reader's false positives, a measured 13 of 55 on
 * the Lamm scan, and a false positive carrying a syllable is exactly the note
 * whose removal re-aligns everything after it.
 *
 * Returns the input array unchanged where the map is empty, so a score with no
 * corrections costs nothing and renders the identical object.
 */
export function applyCorrections(
	vocalLine: VocalLineEvent[],
	map: CorrectionMap,
	/** N.187: the read grace notes, so one the singer made a full note ('none') can enter the line before its principal. */
	graceNotes?: readonly GraceNote[]
): VocalLineEvent[] {
	if (Object.keys(map).length === 0) return vocalLine;

	/* N.187. A read grace note made a full note takes its principal's place in
	   the line, immediately before it (after it, for an after-grace). Where the
	   principal is itself gone (deleted, or made a grace note) it passes to the
	   next note that stands. */
	const madeFull = new Map<string, { before: GraceNote[]; after: GraceNote[] }>();
	for (const g of graceNotes ?? []) {
		if (map[g.id]?.grace !== 'none' || map[g.id]?.deleted) continue;
		const e = madeFull.get(g.principalId) ?? { before: [], after: [] };
		(g.after ? e.after : e.before).push(g);
		madeFull.set(g.principalId, e);
	}
	let carried: GraceNote[] = [];
	const asEvent = (g: GraceNote, host: VocalLineEvent): VocalLineEvent => {
		const c = map[g.id]!;
		const base = c.base ?? g.base;
		return withForm(withMarks({
			id: g.id,
			type: 'note',
			measureIndex: host.measureIndex,
			rhythmicPosition: { fraction: host.rhythmicPosition.fraction },
			duration: { base, dots: c.dots ?? 0, fraction: durationFraction(base, c.dots ?? 0) },
			pitch: c.pitch ?? g.pitch
		}, c.noteMarks), c.accidentalForm);
	};
	const standsAsGrace = madeGrace;
	/* An entry the singer made in the gap after a READ grace note hangs on that grace note's id, which is in no line: it
	   stands where the grace note stands, before its principal (after it, for an after-grace), seated in the principal's bar.
	   A grace note the singer deleted keeps its place here, so what they entered after it stands, as it does after any deleted note. */
	const readGraces = new Map<string, { before: GraceNote[]; after: GraceNote[] }>();
	for (const g of graceNotes ?? []) {
		if (map[g.id]?.grace === 'none' && !map[g.id]?.deleted) continue;
		const e = readGraces.get(g.principalId) ?? { before: [], after: [] };
		(g.after ? e.after : e.before).push(g);
		readGraces.set(g.principalId, e);
	}
	const stubAt = (host: VocalLineEvent): VocalLineEvent => ({ ...host, duration: { ...host.duration, fraction: { numerator: 0, denominator: 1 } } });

	/* N.92 slice 3. Hand-entered entries, gathered by the entry they follow so
	   the walk below can emit each one in its place. A chain in one gap is
	   resolved by following anchors, so two entries entered into the same gap
	   keep the order they were entered in. */
	const enteredAfter = new Map<string, string[]>();
	for (const [id, c] of Object.entries(map)) {
		if (!c.entered) continue;
		const key = c.entered.after ?? HEAD;
		const list = enteredAfter.get(key);
		if (list) list.push(id);
		else enteredAfter.set(key, [id]);
	}

	const out: VocalLineEvent[] = [];
	const emitEntered = (anchorId: string, anchor: VocalLineEvent | null, depth: number) => {
		// A cycle in the anchors, which nothing should be able to write, would
		// otherwise be an infinite line. Bounded rather than trusted.
		if (depth > 512) return;
		/* Entries in one gap keep the order they were entered in, EXCEPT that one
		   naming a later measure (cause 1c) comes after those that stay in the
		   anchor's: it is past the barline. A stable sort on the measure each
		   names, so records without the field are not reordered. */
		const anchorMeasure = anchor ? anchor.measureIndex : 0;
		const ids = [...(enteredAfter.get(anchorId) ?? [])].sort(
			(a, b) =>
				(map[a]?.entered?.measureIndex ?? anchorMeasure) -
				(map[b]?.entered?.measureIndex ?? anchorMeasure)
		);
		for (const id of ids) {
			const c = map[id];
			if (!c) continue;
			// One the singer deleted, or made a grace note (N.187), is not in the line; what they entered after it still is.
			if (c.deleted || standsAsGrace(c)) {
				emitEntered(id, anchor, depth + 1);
				continue;
			}
			const ev = synthesize(id, c, anchor);
			out.push(ev);
			emitEntered(id, ev, depth + 1);
		}
	};

	/** A grace note made a full note, and what the singer entered after it. */
	const emitFull = (g: GraceNote, host: VocalLineEvent): void => {
		const ev = asEvent(g, host);
		out.push(ev);
		emitEntered(g.id, ev, 0);
	};

	emitEntered(HEAD, null, 0);
	for (const ev of vocalLine) {
		const c = map[ev.id];
		const standing = !c || !(c.deleted || standsAsGrace(c));
		const mine = madeFull.get(ev.id);
		if (standing) {
			for (const g of [...carried, ...(mine?.before ?? [])]) emitFull(g, ev);
			carried = [];
			for (const g of readGraces.get(ev.id)?.before ?? []) emitEntered(g.id, stubAt(ev), 0);
		} else if (mine) carried.push(...mine.before, ...mine.after);
		if (!c) {
			out.push(ev);
			if (mine) for (const g of mine.after) emitFull(g, ev);
			emitEntered(ev.id, ev, 0);
			for (const g of readGraces.get(ev.id)?.after ?? []) emitEntered(g.id, ev, 0);
			continue;
		}
		if (!standing) {
			// The entries hung off a deleted one still stand: the singer deleted
			// the reader's note, not their own work, and re-anchoring them keeps
			// them in the line where they were entered. A note made a grace note
			// (N.187) is left out the same way, and its entries stand too, and so
			// do the entries made after the read grace notes that leaned on it.
			for (const g of readGraces.get(ev.id)?.before ?? []) emitEntered(g.id, stubAt(ev), 0);
			emitEntered(ev.id, ev, 0);
			for (const g of readGraces.get(ev.id)?.after ?? []) emitEntered(g.id, ev, 0);
			continue;
		}
		out.push(amend(ev, c));
		if (mine) for (const g of mine.after) emitFull(g, ev);
		emitEntered(ev.id, ev, 0);
		for (const g of readGraces.get(ev.id)?.after ?? []) emitEntered(g.id, ev, 0);
	}
	// No later note stands to take them: they close the line where the last note was.
	const last = vocalLine[vocalLine.length - 1];
	if (last) for (const g of carried) emitFull(g, last);
	return reflowOnsets(vocalLine, out, map);
}

/**
 * N.128. THE ONSETS, MOVED BY WHAT THE CORRECTIONS DID TO THE DURATIONS.
 *
 * `amend` changes a duration and `synthesize` seats an entry, and neither can
 * see the notes after them, so without this pass every later note in the
 * measure kept the onset the reader gave it. The renderer spaces on durations
 * and groups beams on onsets (`staff-renderer.ts`, the beam pass's group key),
 * so a lengthened first note drew the bar with new spacing and old beats.
 *
 * A SHIFT, NOT A RE-COUNT FROM THE BARLINE. Each event's onset moves by the
 * durations the line now holds before it in its measure, less the durations
 * the read held there. A measure nothing touched shifts by zero and keeps the
 * reader's own event object, and a gap the source wrote with `<forward>`
 * survives, because the reader's onset is the base the shift is added to.
 *
 * A HAND-ENTERED ENTRY takes its base from the end of the read event its chain
 * hangs off, which is where `synthesize` seats it, and it held no duration in
 * the read. At the head of the part both are zero.
 *
 * A DURATION NO ONE CAN SUM leaves the rest of its measure where it stood,
 * `beatOfEntry`'s precedent in `entry.ts`: an onset derived from an unreadable
 * length is not more honest than the one already stored.
 */
function reflowOnsets(
	read: VocalLineEvent[],
	out: VocalLineEvent[],
	map: CorrectionMap
): VocalLineEvent[] {
	/* The read side: for each read event, its onset and the durations before
	   it in its measure, then the same two measured from its end, which is
	   what an entry anchored to it inherits. `null` is a sum that was lost. */
	type Slot = { base: Fraction; before: Fraction | null };
	const startOf = new Map<string, Slot>();
	const endOf = new Map<string, Slot>();
	const readMeasure = new Map<string, number>();
	let measure = Number.NaN;
	let sum: Fraction | null = ZERO;
	for (const ev of read) {
		if (ev.measureIndex !== measure) {
			measure = ev.measureIndex;
			sum = ZERO;
		}
		const onset = ev.rhythmicPosition.fraction;
		const length = summable(ev.duration.fraction) ? ev.duration.fraction : null;
		readMeasure.set(ev.id, ev.measureIndex);
		startOf.set(ev.id, { base: onset, before: sum });
		sum = sum && length ? addFractions(sum, length) : null;
		endOf.set(ev.id, { base: length ? addFractions(onset, length) : onset, before: sum });
	}

	/* The measure an anchor sits in, entered ones included (cause 1c). */
	const measureOf = (id: string, depth = 0): number | undefined => {
		const e = map[id]?.entered;
		if (!e) return readMeasure.get(id);
		if (e.measureIndex !== undefined) return e.measureIndex;
		if (e.after === null) return 0;
		return depth > 512 ? undefined : measureOf(e.after, depth + 1);
	};

	const slotOf = (id: string, depth = 0): Slot | undefined => {
		const after = map[id]?.entered ? map[id].entered!.after : undefined;
		if (after === undefined) return startOf.get(id);
		/* AN ENTRY THAT NAMES A LATER MEASURE THAN ITS ANCHOR'S (cause 1c) opens
		   that measure: its base is the downbeat, as at the head of the part,
		   not the anchor's end, which is the other side of the barline. */
		const named = map[id].entered!.measureIndex;
		if (named !== undefined) {
			const anchorMeasure = after === null ? 0 : measureOf(after);
			if (anchorMeasure !== undefined && anchorMeasure !== named) return { base: ZERO, before: ZERO };
		}
		if (after === null) return { base: ZERO, before: ZERO };
		if (depth > 512) return undefined;
		return map[after]?.entered ? slotOf(after, depth + 1) : endOf.get(after);
	};

	measure = Number.NaN;
	sum = ZERO;
	return out.map((ev) => {
		if (ev.measureIndex !== measure) {
			measure = ev.measureIndex;
			sum = ZERO;
		}
		const before = sum;
		sum = sum && summable(ev.duration.fraction) ? addFractions(sum, ev.duration.fraction) : null;
		const slot = slotOf(ev.id);
		if (!slot || !slot.before || !before) return ev;
		let onset = addFractions(slot.base, subtractFractions(before, slot.before));
		// Never before the barline, the parser's own floor for a `<backup>`.
		if (onset.numerator < 0) onset = ZERO;
		const was = ev.rhythmicPosition.fraction;
		if (onset.numerator * was.denominator === was.numerator * onset.denominator) return ev;
		return { ...ev, rhythmicPosition: { ...ev.rhythmicPosition, fraction: onset } };
	});
}

const ZERO: Fraction = { numerator: 0, denominator: 1 };

/** A length the pass can add: finite, with a positive denominator. */
function summable(f: Fraction | undefined): f is Fraction {
	return (
		!!f && Number.isFinite(f.numerator) && Number.isFinite(f.denominator) && f.denominator > 0
	);
}

/** The anchor key standing for the head of the part. */
const HEAD = '\u0000head';

/** One read event with its correction folded in. */
function amend(ev: VocalLineEvent, c: NoteCorrection): VocalLineEvent {
	const base = c.base ?? ev.duration.base;
	const dots = c.dots ?? ev.duration.dots;
	const tuplet = c.tuplet ?? ev.duration.tuplet;
	const type = c.type ?? ev.type;
	const durationChanged =
		base !== ev.duration.base || dots !== ev.duration.dots || tuplet !== ev.duration.tuplet;
	const out: VocalLineEvent = {
		...ev,
		type,
		/* A CONVERTED REST CARRIES NO PITCH on the drawn event, and the record
		   still remembers one, which is what lets a conversion back return the
		   note that was there rather than the arrival guess.

		   THE TEST IS `c.type`, NOT `type`, and an N.97b acceptance test is why.
		   A rest a reader read can carry a pitch correction: the id resolves,
		   the correction lands, and the pitch is inert because the renderer
		   draws the rest and never reaches it
		   (`staff-renderer.ts:1064`). The test that pinned exactly that, on a
		   real captured page, belonged to the old page reader's converter and
		   went with it on 2026-10-27; no remaining test pins it. Dropping the
		   pitch from every rest broke it. Only the singer's own conversion
		   drops one. */
		...(c.type === 'rest' ? { pitch: undefined } : c.pitch ? { pitch: c.pitch } : {}),
		duration: durationChanged
			? {
					...ev.duration,
					base,
					dots,
					...(tuplet ? { tuplet } : {}),
					/* SLICE 1'S NOTE IS SUPERSEDED, and here is why. It kept the
					   parser's fraction under a tuplet because that ship could not
					   change one and had no input to recompute from. This ship
					   defines tuplets, so the ratio IS the input: the group's own
					   `normalNotes` of `normalType`, divided by its count. */
					fraction: tuplet ? tupletFraction(tuplet) : durationFraction(base, dots)
				}
			: ev.duration
	};
	/* THE TIE IS SET LAST, and it is a DELETE rather than a spread of
	   `undefined`. Spreading nothing leaves the read's own tie standing, which
	   is exactly the defect a test caught here: `tied: 'none'` is the singer
	   removing a tie the reader found, and it has to reach the drawn event as
	   an absence rather than as a no-op. */
	if (c.tied === 'start') out.tied = { type: 'start' };
	else if (c.tied === 'none') delete out.tied;
	return withForm(withMarks(out, c.noteMarks), c.accidentalForm);
}

/** A hand-entered record, built into an event the renderer can draw. */
function synthesize(
	id: string,
	c: NoteCorrection,
	anchor: VocalLineEvent | null
): VocalLineEvent {
	const base = c.base ?? 'quarter';
	const dots = c.dots ?? 0;
	const type = c.type ?? (c.pitch ? 'note' : 'rest');
	const fraction = c.tuplet ? tupletFraction(c.tuplet) : durationFraction(base, dots);
	/* IT SITS IN THE ANCHOR'S MEASURE, at the anchor's onset plus the anchor's
	   own length. The renderer draws barlines off `measureIndex` and keys its
	   per-measure accidental state to it, and it spaces on durations rather
	   than on onsets, so this is the field that has to be right and the onset
	   is the field that has to be honest. At the head of a part both are the
	   downbeat of measure 0. The anchor here is the read event, so where the
	   anchor's own duration was corrected `reflowOnsets` moves this onset to
	   the corrected end. */
	const anchorMeasure = anchor ? anchor.measureIndex : 0;
	const measureIndex = c.entered?.measureIndex ?? anchorMeasure;
	/* Across a barline (cause 1c) the anchor's end is the wrong base: the entry
	   opens the measure it names, so it starts on that downbeat. */
	const onset =
		anchor && measureIndex === anchorMeasure
			? addFractions(anchor.rhythmicPosition.fraction, anchor.duration.fraction)
			: { numerator: 0, denominator: 1 };
	return withForm(withMarks({
		id,
		type,
		measureIndex,
		rhythmicPosition: { fraction: onset },
		duration: { base, dots, ...(c.tuplet ? { tuplet: c.tuplet } : {}), fraction },
		...(type === 'note' && c.pitch ? { pitch: c.pitch } : {}),
		...(c.tied === 'start' ? { tied: { type: 'start' as const } } : {})
	}, c.noteMarks), c.accidentalForm);
}

/**
 * One entry's share of the space a tuplet claims.
 *
 * The group's own sentence, read as arithmetic: `normalNotes` of `normalType`
 * divided between `actualNotes` entries. Exported so the fraction the diff
 * writes and the fraction anything else computes are one function.
 */
export function tupletFraction(t: TupletInfo): Fraction {
	const unit = durationFraction(t.normalType, 0);
	return reduceFraction(unit.numerator * t.normalNotes, unit.denominator * t.actualNotes);
}

function addFractions(a: Fraction, b: Fraction): Fraction {
	return reduceFraction(
		a.numerator * b.denominator + b.numerator * a.denominator,
		a.denominator * b.denominator
	);
}

function subtractFractions(a: Fraction, b: Fraction): Fraction {
	return addFractions(a, { numerator: -b.numerator, denominator: b.denominator });
}

function reduceFraction(numerator: number, denominator: number): Fraction {
	const g = greatestCommonDivisor(Math.abs(numerator), Math.abs(denominator));
	return { numerator: numerator / g, denominator: denominator / g };
}

function greatestCommonDivisor(a: number, b: number): number {
	return b === 0 ? a || 1 : greatestCommonDivisor(b, a % b);
}

/**
 * The id of the note `delta` places along the line from `id`, skipping rests
 * and anything already deleted, or `null` at either end.
 *
 * Stopping at the ends rather than wrapping, on `handleNotePick`'s own
 * precedent: a wrap would silently carry the singer from the last note of the
 * piece back to the first, which reads as the selection vanishing.
 */
export function neighbourId(
	vocalLine: VocalLineEvent[],
	map: CorrectionMap,
	id: string,
	delta: 1 | -1
): string | null {
	const live = vocalLine.filter((e) => e.type !== 'rest' && !map[e.id]?.deleted);
	const i = live.findIndex((e) => e.id === id);
	if (i < 0) return null;
	const j = i + delta;
	return j >= 0 && j < live.length ? live[j].id : null;
}

/** The first selectable note of a line, or null where there is none. */
export function firstNoteId(vocalLine: VocalLineEvent[], map: CorrectionMap): string | null {
	const ev = vocalLine.find((e) => e.type !== 'rest' && !map[e.id]?.deleted);
	return ev ? ev.id : null;
}

/**
 * MIDI of a pitch, re-exported so the correction surface has one import rather
 * than two and so a caller cannot reach for a second height instrument.
 */
export { pitchToMidi };

const OLD_READER_ID = /^(r\d+)-(?:na-na|\d+-\d+)-([^-]+)$/;

/**
 * THE ID RE-KEY, N.97, ruled by Dann 2026-08-24.
 *
 * The reader used to build an event id as `r{measureIndex}-{onsetNum}-{onsetDen}-{x}`,
 * with `na-na` standing in for the onset where a duration abstention had cost
 * it. The onset is a RUNNING SUM over the measure's preceding events, so
 * removing one event early in a measure renamed every event after it and every
 * correction keyed to those names stopped landing. N.97 removes clef and
 * key-signature false positives on purpose, which is exactly the change that
 * would have done it, so the id is now `r{measureIndex}-{x}`: two properties of
 * where the ink is, neither of which moves when a neighbour is removed.
 *
 * A stored map is re-keyed HERE, at load, by stripping the two onset segments.
 * The rule is SYNTACTIC and needs no knowledge of the score: an old id is the
 * reader's `r` and bar number, an onset of two numbers or `na-na`, and an x. A
 * new one has two segments, or three when the reader's collision suffix fired.
 * Four segments alone are not enough: a MusicXML file's own note ids are kept as
 * they are, and `P1-m3-v1-n2` is not old (N.204 unit e, D7).
 *
 * IDEMPOTENT BY THAT SAME COUNT. A migrated id has two or three segments and is
 * never four, so running this again is a no-op. It is safe on a map that has
 * already been through it, on a mixed map, and on a map from a future version.
 *
 * ON A COLLISION THE FIRST ENTRY WINS. Two old ids in one measure can strip to
 * the same new id only if they shared an x, which means the reader emitted two
 * events at one x in one measure; the later ones are dropped and become
 * orphans, which `orphanIds` then counts and the drawer declares. Insertion
 * order decides, which for an object read back from IndexedDB is the order it
 * was written in.
 */
export function migrateCorrectionIds(map: CorrectionMap): CorrectionMap {
	let changed = false;
	const out: CorrectionMap = {};
	for (const [id, correction] of Object.entries(map)) {
		const old = OLD_READER_ID.exec(id);
		if (!old) {
			out[id] = correction;
			continue;
		}
		changed = true;
		const next = `${old[1]}-${old[2]}`;
		if (!(next in out)) out[next] = correction;
	}
	return changed ? out : map;
}

/**
 * The ids in `map` that no event in `vocalLine` carries.
 *
 * A correction that fails to land must never fail silently: the drawer counts
 * these and says so. The count is DERIVED on every read rather than stored,
 * because whether a correction lands is a fact about the current read and not
 * about the correction.
 *
 * A deletion whose target is already gone is NOT an orphan by a different
 * standard: it is one, and it is counted, because the singer's instruction did
 * not reach a note. What it is not is a defect to fix by dropping the entry,
 * since the same bytes re-read may well bring the note back.
 */
export function orphanIds(vocalLine: VocalLineEvent[], map: CorrectionMap, graceIds: readonly string[] = []): string[] {
	const ids = Object.keys(map);
	if (ids.length === 0) return [];
	// N.187: a read grace note's id is live (it is in `graceNotes`, not in the line).
	const live = new Set([...vocalLine.map((ev) => ev.id), ...graceIds]);
	/* N.92 slice 3. A HAND-ENTERED ENTRY IS NEVER IN THE READ, so measuring it
	   against the read would report every one of them lost the moment it was
	   entered. It is judged by its ANCHOR instead: an entry lands when the
	   entry it follows is still there, and the head of the part is always
	   there. An entry anchored to another hand-entered one lands when that one
	   does, so a chain is orphaned or kept whole. */
	const entered = new Set(ids.filter((id) => map[id]?.entered));
	const lands = (id: string, depth: number): boolean => {
		if (depth > 512) return false;
		const after = map[id]?.entered?.after ?? null;
		if (after === null) return true;
		if (entered.has(after)) return lands(after, depth + 1);
		return live.has(after);
	};
	return ids.filter((id) => (entered.has(id) ? !lands(id, 0) : !live.has(id)));
}
