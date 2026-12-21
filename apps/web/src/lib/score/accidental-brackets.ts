/**
 * accidental-brackets.ts: the bracket button in Corrections' ACCIDENTAL row (A7, N.190 part 2).
 *
 * RULED. Dann 2026-12-07 02:39 (`OPEN.md`, N.190): one more button beside flat, sharp, and natural
 * that puts the drawn accidental in brackets, or takes the brackets away, without ever changing the
 * pitch; on a note with no drawn sign, it adds a bracketed courtesy. 02:38: on a score that prints its
 * signs Ilya adds no courtesy of its own, and the singer applies one by hand where she wishes; this is
 * that hand.
 *
 * THE RECORD. `NoteCorrection.accidentalForm`: `'parens'` (draw this note's sign in brackets) or `'bare'`
 * (take the brackets off; it adds nothing, so where the note would draw nothing without the record it
 * draws nothing). Absent is as read. It never holds a sign: the sign is always the pitch's own, so it
 * can never contradict the pitch. `applyCorrections` carries it onto the event
 * (`VocalLineEvent.accidentalDisplay.form`) with `withForm`, and `accidentalDrawn` in the score parser
 * draws it.
 *
 * THE SETTLE, `settleMarks`'s shape: a record whose drawing equals the drawing with no record is
 * stored as no record, so two presses leave the map as it was. A record that a LATER change leaves
 * equal to the drawing is kept and lights Restore, the coarseness `settleAgainstRead` accepts for a
 * pitch under a key mark (`correction.ts`); nothing here re-reads the whole map.
 *
 * ONE WALK GIVES BOTH DRAWINGS. The bar's state advances by the accidental rule alone, whatever is
 * printed or bracketed (`accidentalDrawn`), so the drawing with and without this note's record stand
 * on one carry. The walk is built from what the verbs already hold: the line with its grace stops
 * (`line()`), the grace notes (`graces()`, whose stops advance the carry and draw by the rule), and the
 * key of each bar (`keyOf`).
 */
import {
	accidentalDrawn,
	advanceAccidentalState,
	carryIntoMeasure,
	newAccidentalCarry,
	type AccidentalDrawn,
	type VocalLineEvent,
} from '@ilya/score-parser';
import { withCorrection, type CorrectionMap, type NoteCorrection } from './correction';

/** The singer's bracket record, as `NoteCorrection.accidentalForm` stores it. */
export type AccidentalForm = 'parens' | 'bare';

/** Put a record's form onto an event; the event itself where there is none. */
export function withForm(ev: VocalLineEvent, form: AccidentalForm | undefined): VocalLineEvent {
	if (!form || ev.type !== 'note') return ev;
	return { ...ev, accidentalDisplay: { ...ev.accidentalDisplay, form } };
}

/** What a record of `form` draws, given what the note draws with no record (`accidentalDrawn`, item 2). */
export function drawnWith(without: AccidentalDrawn, form: AccidentalForm | undefined): AccidentalDrawn {
	if (form === 'parens') return 'parens';
	if (form === 'bare') return without === 'none' ? 'none' : 'bare';
	return without;
}

/**
 * What the note `id` draws now and what it would draw with no record, walking the line as the page
 * draws it. Undefined for a rest, a grace stop, or an id not in the line.
 *
 * @param line      the corrected line, grace stops included (`CorrectionVerbsDeps.line`)
 * @param graceIds  the ids of the grace stops in it
 * @param fifthsAt  the key signature in force at a bar of the line
 */
export function drawnAt(
	line: readonly VocalLineEvent[],
	graceIds: ReadonlySet<string>,
	fifthsAt: (measureIndex: number) => number,
	id: string,
): { now: AccidentalDrawn; without: AccidentalDrawn } | undefined {
	if (graceIds.has(id) || line.length === 0) return undefined;
	const carry = newAccidentalCarry(fifthsAt(line[0].measureIndex), undefined, fifthsAt);
	const turning: Record<string, number> = {};
	for (const ev of line) {
		carryIntoMeasure(carry, turning, ev.measureIndex);
		if (ev.type !== 'note' || !ev.pitch) continue;
		if (graceIds.has(ev.id)) {
			advanceAccidentalState(ev.pitch, carry.fifths, carry.measureAcc, carry.prevMeasureAcc);
			continue;
		}
		const at = { pitch: ev.pitch, accidentalDisplay: ev.accidentalDisplay, tied: ev.tied }; // lane 180: a tied-over note draws as the page draws it
		if (ev.id !== id) {
			accidentalDrawn(at, carry.fifths, carry.measureAcc, carry.prevMeasureAcc);
			continue;
		}
		const print = ev.accidentalDisplay?.print;
		const now = accidentalDrawn(at, carry.fifths, { ...carry.measureAcc }, { ...carry.prevMeasureAcc });
		const without = accidentalDrawn({ pitch: ev.pitch, tied: ev.tied, accidentalDisplay: print === undefined ? undefined : { print } }, carry.fifths, { ...carry.measureAcc }, { ...carry.prevMeasureAcc });
		return { now, without };
	}
	return undefined;
}

/** The form a press writes, from what the note draws now: bare becomes bracketed, bracketed bare, nothing a bracketed sign. */
export function pressedForm(now: AccidentalDrawn): AccidentalForm {
	return now === 'parens' ? 'bare' : 'parens';
}

/**
 * Write the press's record for `id` and settle it against the drawing with no record. Returns the
 * new map; the pitch is never touched.
 */
export function pressParens(map: CorrectionMap, id: string, drawn: { now: AccidentalDrawn; without: AccidentalDrawn }): CorrectionMap {
	const form = pressedForm(drawn.now);
	const settled = drawnWith(drawn.without, form) === drawn.without;
	const next: NoteCorrection = { ...map[id] };
	if (settled) delete next.accidentalForm;
	else next.accidentalForm = form;
	return withCorrection({ ...map, [id]: next }, id, {});
}
