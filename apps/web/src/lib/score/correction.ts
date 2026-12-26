/**
 * The singer's corrections to a score that was read, as pure data, after the behaviour of Finale's Speedy Entry (Dann 2026-08-24).
 *
 * The corrections are kept as a map by event id and applied after the read, as placements are. A song stores the bytes it was read from and reads
 * them again when it opens, so a change made in the line itself would be lost. The ids are built from the measure and the ink's x, so the same
 * bytes give the same ids and the corrections land again. `migrateCorrectionIds` carries over a map with older ids.
 */

import {
	addFrac,
	frac,
	noteLength,
	pitchToMidi,
	spellPitch,
	STEPS,
	subFrac,
	type Fraction,
	type GraceNote,
	type NoteBase,
	type Pitch,
	type SpellingContext,
	type TupletInfo,
	type VocalLineEvent
} from '@ilya/score-parser';
import { withForm } from './accidental-brackets';
import { saysNothing, withCorrection, type CorrectionMap, type NoteCorrection } from './correction-record';
import { gracesByPrincipal, type GraceSides } from './grace-sides';
import { withMarks } from './singer-marks';

export { withCorrection, type CorrectionMap, type NoteCorrection };

/** A correction that makes this note a grace note: it stands out of the line. */
export const madeGrace = (c: NoteCorrection | undefined): boolean => !!c && c.grace !== undefined && c.grace !== 'none';

/** The digits that Finale's Speedy Entry binds to lengths. The touch buttons and the keys both read this table. */
export const DIGIT_BASE: Record<string, NoteBase> = {
	'1': '64th',
	'2': '32nd',
	'3': '16th',
	'4': 'eighth',
	'5': 'quarter',
	'6': 'half',
	'7': 'whole'
};

/** The lengths a singer chooses from on touch, from 64th to whole, each with its SMuFL metronome note (stem up) and its word. */
export const LENGTH_CELLS: ReadonlyArray<{ base: NoteBase; glyph: string; key: string }> = [
	{ base: '64th', glyph: '\uE1DD', key: 'correct.len64th' },
	{ base: '32nd', glyph: '\uE1DB', key: 'correct.len32nd' },
	{ base: '16th', glyph: '\uE1D9', key: 'correct.len16th' },
	{ base: 'eighth', glyph: '\uE1D7', key: 'correct.len8th' },
	{ base: 'quarter', glyph: '\uE1D5', key: 'correct.lenQuarter' },
	{ base: 'half', glyph: '\uE1D3', key: 'correct.lenHalf' },
	{ base: 'whole', glyph: '\uE1D2', key: 'correct.lenWhole' },
];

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
	return noteLength(base, dots);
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
 * One semitone up or down, spelled by the app's one speller in the key the note sounds in, so D nudged down is D♭ in E♭ major and not C♯. Pass
 * the key in force at this note and, where the score has no key, the note before it.
 *
 * A nudge changes the pitch, so the speller chooses its name. The accidental verbs below change the spelling, so there the singer chooses.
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
const PITCH_FLOOR_MIDI = 24;
const PITCH_CEILING_MIDI = 96;

export function stepAllowed(from: Pitch, to: Pitch): boolean {
	const t = pitchToMidi(to);
	if (t >= PITCH_FLOOR_MIDI && t <= PITCH_CEILING_MIDI) return true;
	const f = pitchToMidi(from);
	return t < PITCH_FLOOR_MIDI ? t > f : t < f;
}

/**
 * The accidental verbs. Flat lowers the spelling one degree for each press (B, B♭, B𝄫), sharp raises it, and natural returns to the plain letter. A
 * double is the limit.
 *
 * The sound follows the spelling: the letter and octave never move, so a flattened B sounds a semitone lower, as the singer sees it.
 *
 * Each verb returns the SAME object when it changes nothing, so a press past the limit leaves the corrections as they were.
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
 * Drop a note's corrections to the NOTE, restoring exactly what the reader read.
 *
 * THE BAR'S OWN MARKS STAY. "Undo my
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
 * Take out of one note's record whatever the read already says, and the record itself if nothing is left. So a verb that ends where the read began
 * leaves no correction: a tie put on and taken off, a pitch nudged up and back. `withCorrection` drops only an empty record, since it does not know
 * the read.
 *
 * `read` is the event as it was read. A note the singer entered has none, and neither does a grace note: the map then comes back as given.
 *
 * `fields` names what the verb wrote, and only those are settled, because any other field is her earlier decision. Without it every field is.
 *
 * Three cases are left alone on purpose:
 * - A pitch on a rest. It is what `toggleRest` returns to, and on a rest that was read it may be her nudge (Dann 2026-11-24).
 * - A base or dots on a record that holds a tuplet, whose definition includes them.
 * - Any pitch while the map holds a key mark. Under a mark that notes follow, a recorded pitch pins the note (`movable` in `key-signature.ts`), so one
 *   that equals the read is a decision. The cost is that a pitch nudged up and back then leaves a record.
 */
export const SETTLE_FIELDS = ['pitch', 'base', 'dots', 'type', 'tied'] as const;
type SettleField = (typeof SETTLE_FIELDS)[number];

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

/** The map with one field of an entry's record set, or removed where `value` is undefined; a record left saying nothing is dropped. */
export function withField<K extends keyof NoteCorrection>(map: CorrectionMap, id: string, field: K, value: NoteCorrection[K] | undefined): CorrectionMap {
	const next: NoteCorrection = { ...map[id] };
	if (value === undefined) delete next[field];
	else next[field] = value;
	if (!saysNothing(next)) return { ...map, [id]: next };
	const { [id]: _gone, ...others } = map;
	return others;
}

/** Whether a record says anything about the NOTE, beyond the bar's own marks. */
export function amendsNote(c: NoteCorrection | undefined): boolean {
	if (!c) return false;
	const { barline: _b, timeSignature: _t, keySignature: _k, ...rest } = c;
	return !saysNothing(rest);
}

/**
 * The corrected vocal line: pitches and durations replaced, deleted events removed, and everything else carried through.
 *
 * A corrected note keeps its id and its syllable, so placements still find it. A deleted note's syllable goes with it: most deletions are notes the
 * reader found by mistake, and removing one puts the syllables after it back in place.
 *
 * Returns the input array itself where the map is empty.
 */
export function applyCorrections(
	vocalLine: VocalLineEvent[],
	map: CorrectionMap,
	/** The read grace notes, so that one the singer made a full note ('none') can enter the line before its main note. */
	graceNotes?: readonly GraceNote[]
): VocalLineEvent[] {
	if (Object.keys(map).length === 0) return vocalLine;

	/* A grace note made a full note stands in the line immediately before its main note, or after it for an after-grace. Where the main note is gone
	   (deleted, or made a grace note), it passes to the next note that stands. */
	const isFull = (g: GraceNote): boolean => map[g.id]?.grace === 'none' && !map[g.id]?.deleted;
	const madeFull = gracesByPrincipal((graceNotes ?? []).filter(isFull));
	let carried: GraceNote[] = [];
	const asEvent = (g: GraceNote, host: VocalLineEvent): VocalLineEvent => {
		const c = map[g.id]!;
		const base = c.base ?? g.base;
		return withSingersMarks({
			id: g.id,
			type: 'note',
			measureIndex: host.measureIndex,
			rhythmicPosition: { fraction: host.rhythmicPosition.fraction },
			duration: { base, dots: c.dots ?? 0, fraction: durationFraction(base, c.dots ?? 0) },
			pitch: c.pitch ?? g.pitch
		}, c);
	};
	/* An entry the singer made in the gap after a READ grace note hangs on that grace note's id, which is in no line: it
	   stands where the grace note stands, before its principal (after it, for an after-grace), seated in the principal's bar.
	   A grace note the singer deleted keeps its place here, so what they entered after it stands, as it does after any deleted note. */
	const readGraces = gracesByPrincipal((graceNotes ?? []).filter((g) => !isFull(g)));
	const stubAt = (host: VocalLineEvent): VocalLineEvent => ({ ...host, duration: { ...host.duration, fraction: { numerator: 0, denominator: 1 } } });

	/* Entered notes, gathered by the entry they follow so that the walk below emits each in its place. Two in one gap keep the order they were
	   entered in, because the second is anchored to the first. */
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
		if (depth > MAX_CHAIN) return;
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
			// One the singer deleted, or made a grace note, is not in the line; what they entered after it still is.
			if (c.deleted || madeGrace(c)) {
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
		const standing = !c || !(c.deleted || madeGrace(c));
		const full = madeFull.get(ev.id) ?? NO_GRACES;
		const graces = readGraces.get(ev.id) ?? NO_GRACES;
		if (standing) {
			for (const g of [...carried, ...full.before]) emitFull(g, ev);
			carried = [];
		} else carried.push(...full.before, ...full.after);
		for (const g of graces.before) emitEntered(g.id, stubAt(ev), 0);
		if (standing) {
			out.push(c ? amend(ev, c) : ev);
			for (const g of full.after) emitFull(g, ev);
		}
		/* What the singer entered after a deleted note still stands: she deleted the reader's note and not her own work. The same holds for a note
		   made a grace note, and for what follows the grace notes that leaned on it. */
		emitEntered(ev.id, ev, 0);
		for (const g of graces.after) emitEntered(g.id, ev, 0);
	}
	// No later note stands to take them: they close the line where the last note was.
	const last = vocalLine[vocalLine.length - 1];
	if (last) for (const g of carried) emitFull(g, last);
	return reflowOnsets(vocalLine, out, map);
}

/**
 * Move the onsets by what the corrections did to the durations. The renderer spaces on durations and groups beams on onsets, so without this a
 * lengthened first note drew the bar with new spacing and old beats.
 *
 * Each onset moves by the durations now before it in its measure, less those the read held there. It is a shift and not a new count from the
 * barline, so a gap that the source wrote with `<forward>` survives, and an untouched measure keeps its own event objects.
 *
 * An entered note's base is the end of the read event its chain follows, or zero at the head of the part. A duration that cannot be summed leaves
 * the rest of its measure where it stood.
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
		sum = sum && length ? addFrac(sum, length) : null;
		endOf.set(ev.id, { base: length ? addFrac(onset, length) : onset, before: sum });
	}

	/* The measure an anchor sits in, entered ones included (cause 1c). */
	const measureOf = (id: string, depth = 0): number | undefined => {
		const e = map[id]?.entered;
		if (!e) return readMeasure.get(id);
		if (e.measureIndex !== undefined) return e.measureIndex;
		if (e.after === null) return 0;
		return depth > MAX_CHAIN ? undefined : measureOf(e.after, depth + 1);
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
		if (depth > MAX_CHAIN) return undefined;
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
		sum = sum && summable(ev.duration.fraction) ? addFrac(sum, ev.duration.fraction) : null;
		const slot = slotOf(ev.id);
		if (!slot || !slot.before || !before) return ev;
		let onset = addFrac(slot.base, subFrac(before, slot.before));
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

const NO_GRACES: GraceSides = { before: [], after: [] };

/** How many hand-entered entries deep one gap's chain is followed. Nothing writes a chain that loops; the bound keeps one from hanging the page. */
export const MAX_CHAIN = 512;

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
		/* A note made a rest carries no pitch on the drawn event. The record keeps it, so that making it a note again brings back the same one.
		   The test is `c.type` and not `type`: a rest that was READ may carry a corrected pitch, which must stay, although the renderer
		   does not draw it. No test covers that case. */
		...(c.type === 'rest' ? { pitch: undefined } : c.pitch ? { pitch: c.pitch } : {}),
		duration: durationChanged
			? {
					...ev.duration,
					base,
					dots,
					...(tuplet ? { tuplet } : {}),
					/* The singer's tuplet is the ratio itself: the group's `normalNotes` of `normalType`, divided by its count. */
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
	return withSingersMarks(out, c);
}

/** An event with the marks and the accidental's form that the singer gave it. */
const withSingersMarks = (ev: VocalLineEvent, c: NoteCorrection): VocalLineEvent => withForm(withMarks(ev, c.noteMarks), c.accidentalForm);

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
			? addFrac(anchor.rhythmicPosition.fraction, anchor.duration.fraction)
			: { numerator: 0, denominator: 1 };
	return withSingersMarks({
		id,
		type,
		measureIndex,
		rhythmicPosition: { fraction: onset },
		duration: { base, dots, ...(c.tuplet ? { tuplet: c.tuplet } : {}), fraction },
		...(type === 'note' && c.pitch ? { pitch: c.pitch } : {}),
		...(c.tied === 'start' ? { tied: { type: 'start' as const } } : {})
	}, c);
}

/**
 * One entry's share of the space a tuplet claims.
 *
 * The group's own sentence, read as arithmetic: `normalNotes` of `normalType`
 * divided between `actualNotes` entries. Exported so the fraction the diff
 * writes and the fraction anything else computes are one function.
 */
function tupletFraction(t: TupletInfo): Fraction {
	const unit = durationFraction(t.normalType, 0);
	return frac(unit.numerator * t.normalNotes, unit.denominator * t.actualNotes);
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

/**
 * MIDI of a pitch, re-exported so the correction surface has one import rather
 * than two and so a caller cannot reach for a second height instrument.
 */
export { pitchToMidi };

const OLD_READER_ID = /^(r\d+)-(?:na-na|\d+-\d+)-([^-]+)$/;

/**
 * Re-key a stored map from the older ids. An id was once `r{measure}-{onsetNum}-{onsetDen}-{x}`, with `na-na` for an unknown onset. The onset is a
 * running sum, so removing one event renamed every event after it and their corrections stopped landing. It is now `r{measure}-{x}`.
 *
 * The rule reads the id alone: the reader's `r` and a measure number, an onset of two numbers or `na-na`, and an x. Four segments alone are not
 * enough, because a MusicXML file keeps its own note ids and `P1-m3-v1-n2` is not old. A new id has two or three segments, so a map can safely
 * pass through again.
 *
 * If two old ids become one, the first wins. The other is dropped, and `orphanIds` does not see it.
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
	// A read grace note's id is live (it is in `graceNotes`, not in the line).
	const live = new Set([...vocalLine.map((ev) => ev.id), ...graceIds]);
	/* An entered note is never in the read, so it is judged by its anchor: it lands when the entry it follows is still there, or is itself an
	   entered note that lands. The head of the part is always there. */
	const entered = new Set(ids.filter((id) => map[id]?.entered));
	const lands = (id: string, depth: number): boolean => {
		if (depth > MAX_CHAIN) return false;
		const after = map[id]?.entered?.after ?? null;
		if (after === null) return true;
		if (entered.has(after)) return lands(after, depth + 1);
		return live.has(after);
	};
	return ids.filter((id) => (entered.has(id) ? !lands(id, 0) : !live.has(id)));
}
