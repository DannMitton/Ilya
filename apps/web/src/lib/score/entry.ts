/**
 * What a singer can enter that a correction to a read note cannot express: a new entry, a note made a rest or a rest made a note, and a tuplet
 * over several notes. It reads and writes the corrections through `correction.ts`. Pure data, with no DOM.
 */

import { gcd, type NoteBase, type Pitch, type TupletInfo, type VocalLineEvent } from '@ilya/score-parser';
import { settleAgainstRead, type CorrectionMap, type NoteCorrection } from './correction';

/**
 * Where the insertion bar stands.
 *
 * ON an entry, or IN a gap between two of them. `after: null` is the gap
 * before the first entry, and the gap after the last entry is the one whose
 * `after` names it. Speedy's bar is always in one of these places, and the
 * schematic's §1 and §4 draw the two states.
 */
export type Cursor =
	| { kind: 'entry'; id: string }
	/* `measureIndex` (cause 1c, 2026-10-15): the measure whose caret run the bar
	   stands in. A gap has no measure of its own, because the head gap of
	   measure k and the tail gap of k − 1 are one place; this says which of the
	   two the singer is looking at. OPTIONAL, and `sameCursor` ignores it, so
	   every place that names a gap without a measure reads as it always did. */
	| { kind: 'gap'; after: string | null; measureIndex?: number };

/** Two cursors naming the same place. */
export function sameCursor(a: Cursor | null, b: Cursor | null): boolean {
	if (!a || !b) return a === b;
	if (a.kind !== b.kind) return false;
	return a.kind === 'entry' ? a.id === (b as typeof a).id : a.after === (b as { after: string | null }).after;
}

/** Every place the cursor can stand, in order: the head gap, then each entry, rests included, with the gap that follows it. */
export function positions(line: readonly VocalLineEvent[]): Cursor[] {
	const out: Cursor[] = [{ kind: 'gap', after: null }];
	for (const ev of line) {
		out.push({ kind: 'entry', id: ev.id });
		out.push({ kind: 'gap', after: ev.id });
	}
	return out;
}

/**
 * The places within one measure: its head gap, then each entry with the gap after it.
 *
 * It is a slice of `positions(line)`: the entry at `line[k]` has index `2k+1`, and the gaps on either side are `2k` and `2k+2`. So the gap at a
 * barline is the same object whichever of its two measures holds the Loupe. Empty for a measure with no entry.
 */
export function positionsInMeasure(
	line: readonly VocalLineEvent[],
	measureIndex: number,
): Cursor[] {
	let first = -1;
	let last = -1;
	for (let i = 0; i < line.length; i++) {
		if (line[i].measureIndex !== measureIndex) continue;
		if (first < 0) first = i;
		last = i;
	}
	if (first < 0) return [];
	return positions(line).slice(2 * first, 2 * last + 3);
}

/**
 * The place `delta` along from this one, or null at either end.
 *
 * Stopping rather than wrapping, on `neighbourId`'s own precedent: a wrap
 * would carry the singer from the end of the piece back to its beginning,
 * which reads as the bar vanishing.
 */
export function stepCursor(
	line: readonly VocalLineEvent[],
	cursor: Cursor,
	delta: 1 | -1,
): Cursor | null {
	const all = positions(line);
	const i = all.findIndex((p) => sameCursor(p, cursor));
	if (i < 0) return null;
	const j = i + delta;
	return j >= 0 && j < all.length ? all[j] : null;
}

/** The entry the bar stands on or immediately after, or null at the head. */
export function previousEntry(
	line: readonly VocalLineEvent[],
	cursor: Cursor,
): VocalLineEvent | null {
	if (cursor.kind === 'gap') {
		if (cursor.after === null) return null;
		return line.find((e) => e.id === cursor.after) ?? null;
	}
	const i = line.findIndex((e) => e.id === cursor.id);
	return i > 0 ? line[i - 1] : null;
}

/**
 * The pitch a new note arrives at: the previous note's, which the PITCH label already names before the note exists (Dann 2026-08-25). Rests are
 * passed over, since they show the singer no pitch.
 *
 * With no note before it, the staff's middle line: B4 in treble, D3 in bass, B3 in a treble with an 8 below. No clef reads as treble, as in
 * `chooseClef`.
 */
export function arrivalPitch(
	line: readonly VocalLineEvent[],
	cursor: Cursor,
	clef?: { sign: 'G' | 'F' | 'C'; octaveChange?: number },
): Pitch {
	const stop =
		cursor.kind === 'gap'
			? cursor.after === null
				? -1
				: line.findIndex((e) => e.id === cursor.after)
			: line.findIndex((e) => e.id === cursor.id) - 1;
	for (let i = stop; i >= 0; i--) {
		const p = line[i]?.pitch;
		if (p) return { ...p };
	}
	return middleLine(clef);
}

/** The pitch on the middle line of the staff this clef draws. */
export function middleLine(clef?: { sign: 'G' | 'F' | 'C'; octaveChange?: number }): Pitch {
	if (clef?.sign === 'F') return { step: 'D', alter: 0, octave: 3 };
	const drop = clef?.octaveChange === -1 ? 1 : 0;
	return { step: 'B', alter: 0, octave: 4 - drop };
}

/**
 * The namespace hand-entered ids live in.
 *
 * A COLON, and that is load-bearing rather than decorative.
 * `migrateCorrectionIds` decides an id is the old four-segment reader form by
 * counting DASH-separated segments (`correction.ts`, its `parts.length` test), so a synthetic id
 * carrying dashes could be re-keyed into nonsense at load. A colon carries no
 * meaning to that rule, so `hand:7` passes through it untouched and stays
 * itself across every reload.
 */
export const ENTERED_PREFIX = 'hand:';

export function isEnteredId(id: string): boolean {
	return id.startsWith(ENTERED_PREFIX);
}

/**
 * The next free hand id.
 *
 * Counted off the map rather than off a clock, so the same sequence of
 * corrections always produces the same ids and a stored document is
 * reproducible. Ids are never reused: the highest ever issued sets the floor,
 * so an undone entry does not hand its name to the next one and leave a stale
 * reference pointing at a different note.
 */
export function nextEnteredId(map: CorrectionMap): string {
	let top = 0;
	for (const id of Object.keys(map)) {
		if (!isEnteredId(id)) continue;
		const n = Number(id.slice(ENTERED_PREFIX.length));
		if (Number.isFinite(n) && n > top) top = n;
	}
	return `${ENTERED_PREFIX}${top + 1}`;
}

/**
 * Enter an entry at the bar, and report the id to take afterwards.
 *
 * THE ANCHOR IS AN ID, NOT AN INDEX, for the same reason the whole diff is
 * keyed by id: an index into the read moves when the reader's next pass finds
 * one more or one fewer event, and the entry would land somewhere else. The
 * anchor may name a reader event OR another hand-entered one, so a run of
 * entries in one gap is a chain and its order cannot be ambiguous.
 *
 * ENTERING ON AN ENTRY PUTS THE NEW ONE AFTER IT, which is Speedy: the bar
 * bisects a notehead and a duration typed there follows it.
 */
export function enterEntry(
	map: CorrectionMap,
	cursor: Cursor,
	spec: { base: NoteBase; dots: number; pitch?: Pitch },
): { map: CorrectionMap; id: string } {
	const id = nextEnteredId(map);
	const after = cursor.kind === 'gap' ? cursor.after : cursor.id;
	/* THE GAP'S MEASURE TRAVELS WITH THE ENTRY (cause 1c). A note entered at the
	   head caret of measure k is anchored to the last entry of k − 1, so the
	   anchor alone would seat it in k − 1 while the loupe showed k. */
	const measureIndex = cursor.kind === 'gap' ? cursor.measureIndex : undefined;
	const entry: NoteCorrection = {
		entered: { after, ...(measureIndex !== undefined ? { measureIndex } : {}) },
		base: spec.base,
		dots: spec.dots,
		type: spec.pitch ? 'note' : 'rest',
		...(spec.pitch ? { pitch: spec.pitch } : {}),
	};
	return { map: { ...map, [id]: entry }, id };
}

/** What an entry currently is, correction included. */
export function currentType(ev: VocalLineEvent, map: CorrectionMap): 'note' | 'rest' {
	return map[ev.id]?.type ?? ev.type;
}

/**
 * Make a note a rest, or a rest a note at the arrival pitch. A note made a rest keeps its pitch in the record, so that making it a note again
 * brings back the same one.
 */
export function toggleRest(
	map: CorrectionMap,
	line: readonly VocalLineEvent[],
	id: string,
	fallback: Pitch,
	/** The event as the reader read it: with it, a conversion that ends where the read began leaves no record. */
	read?: VocalLineEvent,
): CorrectionMap {
	const ev = line.find((e) => e.id === id);
	if (!ev) return map;
	const now = currentType(ev, map);
	if (now === 'note') {
		/* The pitch is written down on the way out. `applyCorrections` drops it from the drawn event, so a record that never held one would
		   have nothing to return to, and a G4 came back as the arrival pitch, D4. */
		return settleAgainstRead({ ...map, [id]: { ...map[id], type: 'rest', pitch: map[id]?.pitch ?? ev.pitch } }, id, read, ['type', 'pitch']);
	}
	const remembered = map[id]?.pitch ?? ev.pitch ?? fallback;
	return settleAgainstRead({ ...map, [id]: { ...map[id], type: 'note', pitch: remembered } }, id, read, ['type', 'pitch']);
}

/** Whether an entry currently carries a tie to the one after it. */
export function currentTie(ev: VocalLineEvent, map: CorrectionMap): boolean {
	const c = map[ev.id]?.tied;
	if (c) return c === 'start';
	return ev.tied?.type === 'start' || ev.tied?.type === 'continue';
}

/** Whether a tie may start here: the next entry must be a note of the same pitch. Between two pitches the same curve is a slur, which means something else (Gould). */
export function canTie(line: readonly VocalLineEvent[], map: CorrectionMap, id: string): boolean {
	const i = line.findIndex((e) => e.id === id);
	if (i < 0 || i + 1 >= line.length) return false;
	const here = line[i];
	const next = line[i + 1];
	if (currentType(here, map) !== 'note' || currentType(next, map) !== 'note') return false;
	const a = map[here.id]?.pitch ?? here.pitch;
	const b = map[next.id]?.pitch ?? next.pitch;
	if (!a || !b) return false;
	return a.step === b.step && a.alter === b.alter && a.octave === b.octave;
}

/** Toggle the tie that starts at this entry. */
export function toggleTie(map: CorrectionMap, ev: VocalLineEvent, read?: VocalLineEvent): CorrectionMap {
	const on = currentTie(ev, map);
	return settleAgainstRead({ ...map, [ev.id]: { ...map[ev.id], tied: on ? 'none' : 'start' } }, ev.id, read, ['tied']);
}

/** The rhythmic sentence the definition row states. */
export interface TupletDefinition {
	actualNotes: number;
	actualType: NoteBase;
	normalNotes: number;
	normalType: NoteBase;
}

/** The five values, in the fixed order the DURATION station already uses. */
export const TUPLET_VALUES: NoteBase[] = ['16th', 'eighth', 'quarter', 'half', 'whole'];

/** Finale's own default, and the session default until one is defined. */
export const DEFAULT_TUPLET: TupletDefinition = {
	actualNotes: 3,
	actualType: 'eighth',
	normalNotes: 2,
	normalType: 'eighth',
};

/** Step a count within 2..9, stopping at each end rather than wrapping. */
export function stepCount(n: number, delta: 1 | -1): number {
	return Math.min(9, Math.max(2, n + delta));
}

/** Step a duration along the five-value ladder, cycling. */
export function stepValue(base: NoteBase, delta: 1 | -1): NoteBase {
	const i = TUPLET_VALUES.indexOf(base);
	if (i < 0) return TUPLET_VALUES[0];
	const n = TUPLET_VALUES.length;
	return TUPLET_VALUES[(i + delta + n) % n];
}

/**
 * The entries a definition would take: this one and the ones after it, as many
 * as the count names.
 *
 * Returns an empty array where the run does not fit, which is what disables
 * the row rather than silently defining a short group.
 */
export function tupletRun(
	line: readonly VocalLineEvent[],
	id: string,
	count: number,
): VocalLineEvent[] {
	const i = line.findIndex((e) => e.id === id);
	if (i < 0 || i + count > line.length) return [];
	const run = line.slice(i, i + count);
	/* A tuplet does not cross a barline: it divides a beat inside one measure, and the renderer would draw one definition as two brackets. */
	const measure = run[0].measureIndex;
	return run.every((e) => e.measureIndex === measure) ? run : [];
}

/**
 * Define a tuplet over the run starting at this entry.
 *
 * THE SENTENCE IS APPLIED WHOLE, which is what makes the row a definition
 * rather than a label. `3 of eighth in the space of 2 of eighth` says the
 * group holds three eighths, so each entry in the run takes that value and
 * that tuplet, and the page re-engraves. Setting the ratio and leaving the
 * values alone would let the drawn bracket disagree with the notes under it.
 *
 * ONE UNDO REVERSES THE WHOLE OPERATION, because the caller snapshots the map
 * and this returns a new one: there is no per-entry step to unwind.
 */
export function applyTuplet(
	map: CorrectionMap,
	line: readonly VocalLineEvent[],
	id: string,
	def: TupletDefinition,
): CorrectionMap {
	const run = tupletRun(line, id, def.actualNotes);
	if (run.length === 0) return map;
	const tuplet: TupletInfo = {
		actualNotes: def.actualNotes,
		normalNotes: def.normalNotes,
		normalType: def.normalType,
	};
	const next = { ...map };
	for (const ev of run) {
		next[ev.id] = { ...next[ev.id], base: def.actualType, dots: 0, tuplet };
	}
	return next;
}

/** One run the tuplet row wrote: its entries, what was written, and the map as it stood before. */
export interface TupletWrite {
	ids: readonly string[];
	def: TupletDefinition;
	before: CorrectionMap;
}

/**
 * Take the tuplet row's own write off the entries of a run, so a smaller count does not leave the old run's last member on the old count.
 *
 * Each of `base`, `dots`, and `tuplet` goes back to what `before` held, and only where it still says what the row wrote: a length or a dot
 * the singer set on a member since is theirs and stays, as a pitch does (row 207), and nothing is put back that they have undone. A record
 * left saying nothing is removed.
 */
export function unapplyTuplet(map: CorrectionMap, { ids, def, before }: TupletWrite): CorrectionMap {
	const next = { ...map };
	for (const id of ids) {
		const c = next[id];
		const { tuplet: t } = c ?? {};
		if (!t || t.actualNotes !== def.actualNotes || t.normalNotes !== def.normalNotes || t.normalType !== def.normalType) continue;
		const was = before[id];
		const { base, dots, tuplet: _t, ...rest } = c;
		const back: NoteCorrection = {
			...rest,
			base: base === def.actualType ? was?.base : base,
			dots: dots === 0 ? was?.dots : dots,
			tuplet: was?.tuplet,
		};
		for (const k of ['base', 'dots', 'tuplet'] as const) if (back[k] === undefined) delete back[k];
		if (Object.keys(back).length > 0) next[id] = back;
		else delete next[id];
	}
	return next;
}

/**
 * What a measure holds against what its time signature asks for, or null when the two agree.
 *
 * An overfull measure is not blocked and not re-timed, and the page stays silent about it. The Loupe's tag carries the arithmetic, and only when
 * there is a disagreement (Dann 2026-08-26). A short measure counts too, a pickup or one that a deletion left short.
 */
export function measureFill(
	line: readonly VocalLineEvent[],
	measureIndex: number,
	signature: { beats: number; beatType: number } | undefined,
): { actual: number; expected: number } | null {
	if (!signature || !(signature.beats > 0) || !(signature.beatType > 0)) return null;
	const here = line.filter((e) => e.measureIndex === measureIndex);
	if (here.length === 0) return null;

	let num = 0;
	let den = 1;
	for (const e of here) {
		const f = e.duration.fraction;
		if (!f || !(f.denominator > 0)) return null;
		num = num * f.denominator + f.numerator * den;
		den = den * f.denominator;
		const g = gcd(num, den);
		num /= g;
		den /= g;
	}

	/* The unit is always the signature's own denominator, so the second number is its numerator and two readings of one bar can be compared (Dann
	   2026-08-27). A unit taken from what the bar holds changed with every correction: `29 of 8`, then `15 of 4`. The cost is a fraction: four quarters
	   and an eighth read `4.5 of 4`. */
	const expected = signature.beats;
	const scaled = (num * signature.beatType) / den;
	// Small integers throughout, so this is exact; the rounding is against
	// float residue rather than against a real fraction.
	const actual = Math.round(scaled * 1000) / 1000;
	if (!Number.isFinite(actual)) return null;
	if (actual === expected) return null;
	return { actual, expected };
}

/* ── The beat ───────────────────────────────────────────────────────
   The Loupe names the beat of the taken note. It is worked out beside `measureFill`, which judges a measure against the same signature, so that the
   two agree on what a beat is. */

/** Where a position inside a measure falls, counted in the metre's own beats. */
export interface BeatPosition {
	/** The beat, counted from 1. */
	beat: number;
	/** The pulse inside that beat, counted from 1. Absent on the beat itself. */
	pulse?: number;
}

/**
 * Compound metre: 6/8 is two beats of a dotted quarter (Dann 2026-09-08). When the numerator is a multiple of 3 and the denominator is 8 or 16, the
 * beat is three of the denominator's units, so 3/8 holds one beat. Every other signature counts its denominator's unit.
 *
 * 6/4 and 9/4 are not compound here. A 6/4 meant as two dotted halves cannot be told from one meant as six quarters without reading the beaming,
 * and Ilya does not guess.
 */
export function isCompound(signature: { beats: number; beatType: number }): boolean {
	return (
		signature.beats % 3 === 0 &&
		signature.beats > 0 &&
		(signature.beatType === 8 || signature.beatType === 16)
	);
}

/**
 * The beat a position falls on, from its distance past the barline in whole notes. Every value is a ratio of small integers, so nothing is
 * compared as a float.
 *
 * Between beats it is the beat and the pulse within it: three pulses in a compound metre, two in a simple one. Where no whole pulse names the
 * place, it returns `null`, and the Loupe then says nothing about the beat.
 *
 * The division never gets finer to fit. If it did, `pulse 2` would mean the second eighth on one note and the second sixteenth on another, with
 * nothing to tell them apart. So a sixteenth off the beat in a simple metre, and most tuplet notes, name no beat.
 */
export function beatAt(
	onset: { numerator: number; denominator: number },
	signature: { beats: number; beatType: number } | undefined,
): BeatPosition | null {
	if (!signature || !(signature.beats > 0) || !(signature.beatType > 0)) return null;
	if (!(onset.denominator > 0) || onset.numerator < 0) return null;

	/* The beat's length in whole notes, as a fraction: three of the signature's
	   own units in a compound metre, one in a simple one. */
	const beatNum = isCompound(signature) ? 3 : 1;
	const beatDen = signature.beatType;

	/* `onset / beatLength`, kept as a ratio of integers. */
	const num = onset.numerator * beatDen;
	const den = onset.denominator * beatNum;
	if (!Number.isSafeInteger(num) || !Number.isSafeInteger(den) || den === 0) return null;

	const beatIndex = Math.floor(num / den);
	const remNum = num - beatIndex * den; // the offset into the beat, as remNum/den
	if (remNum === 0) return { beat: beatIndex + 1 };

	/* The offset, named in pulses of the beat's own division. One pulse is
	   `1 / division` of a beat, so the offset in pulses is
	   `remNum * division / den`, and a fraction there is a position no pulse
	   names. */
	const division = isCompound(signature) ? 3 : 2;
	const p = (remNum * division) / den;
	if (!Number.isInteger(p)) return null;
	return { beat: beatIndex + 1, pulse: p + 1 };
}

/**
 * The beat one entry stands on, in the line as the singer has corrected it: the durations before it in the measure, added up. `measureFill` adds
 * them the same way, so a lengthened, entered, or deleted note moves the beats after it. On an uncorrected score it agrees with the parser's
 * `rhythmicPosition`, which also starts at zero at every barline, a pickup's included.
 */
export function beatOfEntry(
	line: readonly VocalLineEvent[],
	measureIndex: number,
	eventId: string,
	signature: { beats: number; beatType: number } | undefined,
): BeatPosition | null {
	if (!signature) return null;
	let num = 0;
	let den = 1;
	for (const e of line) {
		if (e.measureIndex !== measureIndex) continue;
		if (e.id === eventId) return beatAt({ numerator: num, denominator: den }, signature);
		const f = e.duration.fraction;
		if (!f || !(f.denominator > 0)) return null;
		num = num * f.denominator + f.numerator * den;
		den = den * f.denominator;
		const g = gcd(num, den);
		num /= g;
		den /= g;
	}
	return null;
}

