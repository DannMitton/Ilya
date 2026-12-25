/**
 * correction-record.ts: what one stored correction says, and the one way a change is folded into the map.
 *
 * It stands under `correction.ts`, `singer-marks.ts`, and `accidental-brackets.ts`, which all read and write the record, so that
 * none of the three has to import another to know its shape. `correction.ts` hands these on, and most readers take them there.
 */
import type { NoteBase, Pitch, TupletInfo } from '@ilya/score-parser';

/** The four marks, in the order the Length row shows them. */
export const SINGER_MARKS = ['staccato', 'tenuto', 'fermata', 'breath'] as const;
export type SingerMark = (typeof SINGER_MARKS)[number];

/** One note's marks, as the record stores them. */
export type NoteMarks = Partial<Record<SingerMark, 'on' | 'off'>>;

/** The singer's bracket record, as `NoteCorrection.accidentalForm` stores it. */
export type AccidentalForm = 'parens' | 'bare';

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

/** Corrections by event id, the shape `PairingMap` already established. */
export type CorrectionMap = Record<string, NoteCorrection>;

/** Whether every field of a record is absent, so that a field added to `NoteCorrection` is counted without being named here. */
export const saysNothing = (c: NoteCorrection): boolean => Object.values(c).every((v) => v === undefined);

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
	if (saysNothing(entry)) {
		const { [id]: _dropped, ...rest } = next;
		return rest;
	}
	return next;
}

/** Whether two values of a correction say the same thing, whatever order their fields were written in. An `undefined` field is a field not there. */
function sameValue(a: unknown, b: unknown): boolean {
	if (a === b) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
	const x = a as Record<string, unknown>;
	const y = b as Record<string, unknown>;
	return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => sameValue(x[k], y[k]));
}

/** Whether two maps hold the same corrections, so a verb that changed nothing leaves no step for Undo. */
export const sameCorrections = (a: CorrectionMap, b: CorrectionMap): boolean => sameValue(a, b);
