/**
 * The accidental rule and its carry (N.102, N.103), and, from N.192, the key in
 * force at each bar.
 *
 * MOVED OUT OF `staff-renderer.ts` (which is at its ratchet ceiling) so that the
 * key-change drawing could be added without raising it. `staff-renderer.ts`
 * re-exports every name here, so the package's surface is unchanged. The code
 * moved as it was, except for the key: where the renderer once read one
 * `keySignatures[0]` for the whole piece, the carry now takes the key of each
 * bar from the measure's own snapshot (`Measure.keySignature`), as
 * `meterDeclaredAt` does for the meter, because `sliceScore` keeps only a
 * system's first key.
 */
import type { ParsedScore, Pitch, VocalLineEvent } from './types';
import { graceGroupsOf } from './grace-draw';

/**
 * The key signature's fifths at a bar, from the measure's own snapshot, else
 * the score's first key, else `fallback`.
 */
export function keyInForce(parsed: ParsedScore, measureIndex: number, fallback = 0): number {
  return parsed.measures[measureIndex]?.keySignature.fifths ?? parsed.keySignatures[0]?.signature.fifths ?? fallback;
}

/**
 * N.192. The key the bar AFTER `toMeasure` opens on, where it differs from the key
 * of `toMeasure`: what a system ending there must close with a courtesy signature.
 * Read from the whole score, because a slice cannot see the bar after it.
 */
export function outgoingKeyAfter(parsed: ParsedScore, toMeasure: number): number | undefined {
  const next = parsed.measures[toMeasure + 1]?.keySignature.fifths;
  const last = parsed.measures[toMeasure]?.keySignature.fifths;
  return next !== undefined && last !== undefined && next !== last ? next : undefined;
}

/**
 * N.192. The key a bar DECLARES: its own, where it differs from the bar before
 * it. Read from the per-measure snapshot because `sliceScore` drops the list. A
 * slice's first bar declares nothing (its head draws the key).
 */
export function keyDeclaredAt(parsed: ParsedScore, measureIndex: number): { from: number; to: number } | undefined {
  const here = parsed.measures[measureIndex]?.keySignature;
  const before = parsed.measures[measureIndex - 1]?.keySignature;
  if (!here || !before || here.fifths === before.fifths) return undefined;
  return { from: before.fifths, to: here.fifths };
}

// Order in which sharps / flats are added by the key signature.
export const SHARP_ORDER: Pitch['step'][] = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
export const FLAT_ORDER: Pitch['step'][] = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

/**
 * The key an accidental is carried under: step AND octave, so a B flat in one
 * octave says nothing about a B in another (r116, per
 * `brief-n102-courtesy-accidentals_r1_2026-09-02.md` §4).
 */
export function accidentalKey(p: Pitch): string {
  return `${p.step}${p.octave}`;
}

/** The alteration a key signature imposes on a given diatonic step. */
export function keySignatureAlter(step: Pitch['step'], fifths: number): number {
  if (fifths > 0 && SHARP_ORDER.slice(0, fifths).includes(step)) return 1;
  if (fifths < 0 && FLAT_ORDER.slice(0, -fifths).includes(step)) return -1;
  return 0;
}

/** What a note's accidental draws, once the two carry maps have had their say. */
export type AccidentalMark = 'none' | 'required' | 'courtesy';

/**
 * Decide what one note's accidental draws, and ADVANCE the two carry maps.
 *
 * N.102 increment 1b. This is the whole accidental rule, in one place, and it
 * exists so that the draw loop and `accidentalStateAtEndOf` cannot drift.
 * Before this the rule lived only inside the draw loop, so the paginator had no
 * way to ask what state a slice inherits without restating the rule and
 * inviting the two copies to disagree.
 *
 * IT MUTATES BOTH MAPS, exactly as the draw loop did when it owned the rule:
 * a drawn accidental of either kind puts the note's alter into `measureAcc`, so
 * the rest of the bar is governed by it, and a drawn courtesy also drops its key
 * from `prevMeasureAcc`, so a second recurrence in this bar draws nothing.
 *
 * @param pitch           the sung note's pitch
 * @param fifths          the key signature in force
 * @param measureAcc      what has been stated so far in THIS bar (mutated)
 * @param prevMeasureAcc  what stood at the end of the bar before (mutated)
 */
export function advanceAccidentalState(
  pitch: Pitch,
  fifths: number,
  measureAcc: Record<string, number>,
  prevMeasureAcc: Record<string, number>,
): AccidentalMark {
  const key = accidentalKey(pitch);
  const inEffect = key in measureAcc ? measureAcc[key] : keySignatureAlter(pitch.step, fifths);
  if (pitch.alter !== inEffect) {
    measureAcc[key] = pitch.alter;
    return 'required';
  }
  // Lane 180: a note re-struck in a bar a tie carried another alteration into is cautioned, as the next bar is.
  const tiedHere = measureAcc[TIED + key];
  if (tiedHere !== undefined && tiedHere !== pitch.alter && !(key in measureAcc)) {
    measureAcc[key] = pitch.alter;
    return 'courtesy';
  }
  const prev = prevMeasureAcc[key] ?? prevMeasureAcc[TIED + key];
  if (prev !== undefined && prev !== pitch.alter && !(key in measureAcc)) {
    measureAcc[key] = pitch.alter;
    delete prevMeasureAcc[key];
    delete prevMeasureAcc[TIED + key];
    return 'courtesy';
  }
  return 'none';
}

/**
 * LANE 180 (Dann, 2026-12-21: the sign on «Ночь» bar 11 is "not wrong, just unasked for"; "do it now").
 * A NOTE TIED OVER FROM THE BAR BEFORE DRAWS NO SIGN, except where it opens a system.
 *
 * SOURCED, rule 119 (p. 81), quoted from the extraction: "Restate the accidental on a note tied over a barline
 * (recommended); without it the tied note can be misread as re-struck and the tie as a slur." Gould recommends
 * the restatement; she does not require it, and Dann ruled it off.
 * JUDGEMENT: a tied note that opens a system keeps the rule's sign, because there the tie's start is on the line
 * above and the singer reads the new line's first note alone. The extraction says nothing on this case.
 *
 * The tied note leaves the bar's own state alone, so a later re-struck note of that pitch in the bar still draws
 * its sign. What it held is kept under `TIED` for the next bar only, so the next bar's courtesy (rule 121) still
 * reads it.
 */
export const TIED = 'tied:';

/** True for the second or a later note of a tie chain, as the score marks it. */
export function continuesTie(ev: { tied?: { type: string } }): boolean {
  return ev.tied?.type === 'stop' || ev.tied?.type === 'continue';
}

/* Lane 180, desk review (2026-12-21): a scan reader can mark a tie between two different pitches (F tied to F♯, E to
   G♯). Only a tie that joins the same pitch, alteration included, may drop the sign; any other "tie" draws as a struck
   note. The last sung note is kept in the bar's state under these two keys (the next bar reads it from `prevMeasureAcc`). */
const LAST_POS = 'last:pos';
const LAST_ALTER = 'last:alter';
const STEPS = 'CDEFGAB';

/** Records a sung note (not a grace note) as the last one of the line, for the next note's tie check. */
export function noteSung(pitch: Pitch, measureAcc: Record<string, number>): void {
  measureAcc[LAST_POS] = pitch.octave * 7 + STEPS.indexOf(pitch.step);
  measureAcc[LAST_ALTER] = pitch.alter ?? 0;
}

/** True when `ev` continues a tie from a note of the same pitch and alteration, the note sung just before it. */
export function tiedFromSamePitch(
  ev: { pitch: Pitch; tied?: { type: string } },
  measureAcc: Record<string, number>,
  prevMeasureAcc: Record<string, number>,
): boolean {
  if (!continuesTie(ev)) return false;
  const from = LAST_POS in measureAcc ? measureAcc : prevMeasureAcc;
  return from[LAST_POS] === ev.pitch.octave * 7 + STEPS.indexOf(ev.pitch.step) && from[LAST_ALTER] === (ev.pitch.alter ?? 0);
}

/** A tied-over note's step of the carry: nothing stated in this bar; its alteration kept for the next bar's courtesy. */
export function advanceTiedOver(pitch: Pitch, measureAcc: Record<string, number>): void {
  measureAcc[TIED + accidentalKey(pitch)] = pitch.alter;
}

/** What a note's accidental draws once the print and the singer have had their say (A7): nothing, the bare sign, or the sign in parentheses. */
export type AccidentalDrawn = 'none' | 'bare' | 'parens';

/**
 * A7 (N.190, parts 1 and 2; Dann's rulings of 2026-10-19 and 2026-12-07). What one
 * note's accidental DRAWS, and the carry advanced. The one decision the draw loop,
 * `columnInk` (the width twin), and `doubleAccidentalsDrawn` share. The sign is
 * always the pitch's own; only whether and how it is drawn is decided here.
 *
 * THE BAR'S STATE ADVANCES BY THE RULE ALONE (`advanceAccidentalState`), whatever
 * is printed or bracketed, so `accidentalStateAtEndOf` keeps its bare call.
 *
 * THE ORDER:
 *  1. The guard. A printed sign counts only where its alteration is the pitch's
 *     (`pitch.alter`); otherwise (a pitch the singer changed, or re-spelled by a
 *     key mark) the note is read as printing no sign.
 *  2. The singer's record (`form`): `'parens'` always draws the pitch's sign in
 *     parentheses; `'bare'` takes them off and adds nothing, so where the note
 *     would draw nothing without the record it draws nothing.
 *  3. A printed sign that agrees is drawn as printed, bare or parenthesized.
 *  4. A note marked as printing no sign draws the rule's required sign and no
 *     courtesy (ruling 3: the score's own signs replace Ilya's courtesies).
 *  5. A note with no mark (a scan, a file that prints none, a note she entered,
 *     a transposed drawing) takes the rule whole: required bare, courtesy in
 *     parentheses (N.102).
 */
export function accidentalDrawn(
  ev: Pick<VocalLineEvent, 'pitch' | 'accidentalDisplay' | 'tied'> & { pitch: Pitch },
  fifths: number,
  measureAcc: Record<string, number>,
  prevMeasureAcc: Record<string, number>,
  opensSystem = false,
): AccidentalDrawn {
  const print = ev.accidentalDisplay?.print;
  // Lane 180: a tied-over note inside a system draws only what the score prints or the singer asked for.
  if (!opensSystem && tiedFromSamePitch(ev, measureAcc, prevMeasureAcc)) {
    advanceTiedOver(ev.pitch, measureAcc);
    noteSung(ev.pitch, measureAcc);
    const form = ev.accidentalDisplay?.form;
    if (form === 'parens') return 'parens';
    if (print !== undefined && print !== 'none' && print.alter === ev.pitch.alter) return print.parens && form !== 'bare' ? 'parens' : 'bare';
    return 'none';
  }
  const mark = advanceAccidentalState(ev.pitch, fifths, measureAcc, prevMeasureAcc);
  noteSung(ev.pitch, measureAcc);
  let drawn: AccidentalDrawn;
  if (print === undefined) drawn = mark === 'required' ? 'bare' : mark === 'courtesy' ? 'parens' : 'none';
  else if (print !== 'none' && print.alter === ev.pitch.alter) drawn = print.parens ? 'parens' : 'bare';
  else drawn = mark === 'required' ? 'bare' : 'none';
  const form = ev.accidentalDisplay?.form;
  if (form === 'parens') return 'parens';
  if (form === 'bare') return drawn === 'none' ? 'none' : 'bare';
  return drawn;
}

/**
 * What a grace note's accidental draws (N.204 unit c, D9): `accidentalDrawn`'s order without the tie and without the
 * singer's record, which a grace note does not take. The one decision `layoutColumns` and the draw loop share.
 */
export function graceAccidentalDrawn(g: { pitch: Pitch; print?: { alter: number; parens: boolean } | 'none' }, c: AccidentalCarry): AccidentalDrawn {
  const mark = advanceAccidentalState(g.pitch, c.fifths, c.measureAcc, c.prevMeasureAcc);
  if (typeof g.print === 'object' && g.print.alter === g.pitch.alter) return g.print.parens ? 'parens' : 'bare';
  return mark === 'required' ? 'bare' : mark === 'courtesy' && g.print === undefined ? 'parens' : 'none';
}

/** A7: the event with the print's mark dropped and the singer's record kept, for a drawing in another key (step 4). */
export function withoutPrint<E extends Pick<VocalLineEvent, 'accidentalDisplay'>>(ev: E): E {
  if (ev.accidentalDisplay?.print === undefined) return ev;
  const { accidentalDisplay: { form } = {}, ...rest } = ev;
  return (form ? { ...rest, accidentalDisplay: { form } } : rest) as E;
}

/**
 * The sung line's accidental state as it stands at the END of `measureIndex`,
 * keyed the way `measureAcc` keys it.
 *
 * N.102 increment 1b, and the reason it exists: `paginateScore` renders every
 * system through its own `renderAnalyzedStaff` call on a rebased slice, so a
 * slice's first measure had no idea what the measure before it stated and no
 * courtesy was ever drawn on a measure that opens a system. The paginator now
 * computes this and hands it in as `incomingAccidentals`.
 *
 * IT WALKS FROM MEASURE 0, and it has to: a courtesy drawn in one bar writes to
 * that bar's `measureAcc`, so the state at the end of any bar depends on the
 * whole chain before it. It walks through `advanceAccidentalState`, the same
 * call the draw loop makes, so the two cannot answer differently.
 *
 * AN EMPTY RESULT IS A REAL ANSWER, not a failure. A bar in which the singer
 * altered nothing ends with nothing carried, and so does a bar the singer does
 * not sing at all. `measureIndex` below zero means there is no bar before the
 * slice, which is the first system's case.
 *
 * THE KEY IN FORCE, bar by bar (N.192). The walk judges each bar against the key
 * that bar has (`keyInForce`), and nothing carries across a change of key: the
 * old key's accidentals say nothing about the new key's staff. `fifths` is the
 * fallback for a score with no per-measure snapshot.
 */
export function accidentalStateAtEndOf(
  parsed: ParsedScore,
  measureIndex: number,
  fifths: number,
): Record<string, number> {
  if (measureIndex < 0) return {};
  // N.103: the barline step is `carryIntoMeasure`, the same call the draw loop
  // and `layoutColumns` make. This function held the third copy of it.
  const carry = newAccidentalCarry(keyInForce(parsed, 0, fifths), undefined, (m) => keyInForce(parsed, m, fifths));
  const turningAcc: Record<string, number> = {};
  const graces = graceGroupsOf(parsed.graceNotes);
  for (const ev of parsed.vocalLine) {
    if (ev.measureIndex > measureIndex) break; // the vocal line is in measure order
    carryIntoMeasure(carry, turningAcc, ev.measureIndex);
    if (ev.type !== 'note' || !ev.pitch) continue;
    // N.187: a grace note is judged by the same carry, in the order it is sung, and governs the rest of the bar.
    const gg = graces.get(ev.id);
    for (const g of gg?.before ?? []) advanceAccidentalState(g.pitch, carry.fifths, carry.measureAcc, carry.prevMeasureAcc);
    if (tiedFromSamePitch({ pitch: ev.pitch, tied: ev.tied }, carry.measureAcc, carry.prevMeasureAcc)) advanceTiedOver(ev.pitch, carry.measureAcc);
    else advanceAccidentalState(ev.pitch, carry.fifths, carry.measureAcc, carry.prevMeasureAcc);
    noteSung(ev.pitch, carry.measureAcc);
    for (const g of gg?.after ?? []) advanceAccidentalState(g.pitch, carry.fifths, carry.measureAcc, carry.prevMeasureAcc);
  }
  // The bar asked about carried no sung event at all, so it states nothing.
  if (carry.curMeasure !== measureIndex) return {};
  // Lane 180: the last-note keys serve only the tie check inside the walk; the bar's stated signs are the answer.
  const { [LAST_POS]: _pos, [LAST_ALTER]: _alter, ...stated } = carry.measureAcc;
  return stated;
}

/** The sung line's accidental state, plus the key signature that governs it. */
export interface AccidentalCarry {
  fifths: number;
  /** What has been stated so far in THIS bar. Mutated by the walk. */
  measureAcc: Record<string, number>;
  /** What stood at the end of the bar before. Mutated by the walk. */
  prevMeasureAcc: Record<string, number>;
  /** The bar the carry currently stands in; -1 before the first. */
  curMeasure: number;
  /** Lane 180: the first bar the carry stood in, the bar that opens the system a renderer draws. */
  firstMeasure?: number;
  /** N.192: the key in force at a bar. Where it names a different key from the carry's, the carry takes it and nothing carries across. */
  fifthsAt?: (measureIndex: number) => number;
}

/**
 * A fresh carry, seeded the way the draw loop seeds itself.
 *
 * `incoming` is NOT the first measure's own state: it is the closing state of
 * the measure before, standing in for a bar this walk never sees (N.102
 * increment 1b). The first `carryIntoMeasure` moves it into `prevMeasureAcc`
 * under the same guard every later measure gets.
 */
export function newAccidentalCarry(fifths: number, incoming?: Record<string, number>, fifthsAt?: (measureIndex: number) => number): AccidentalCarry {
  return { fifths, measureAcc: { ...(incoming ?? {}) }, prevMeasureAcc: {}, curMeasure: -1, fifthsAt };
}

/**
 * Step the carry to `measureIndex`, if it is not already there.
 *
 * The outgoing measure's state becomes the courtesy source, but only for the
 * measure that DIRECTLY follows it: a skipped index is a tacet run, and nothing
 * carries across one. The turning layer keeps its own per-measure state and
 * resets with no carry at all.
 *
 * ONE definition, called by the draw loop and by `layoutColumns`, so the
 * spacer's idea of what draws and the page's idea cannot diverge at a barline.
 */
export function carryIntoMeasure(
  carry: AccidentalCarry,
  turningAcc: Record<string, number>,
  measureIndex: number,
): void {
  if (measureIndex === carry.curMeasure) return;
  if (carry.firstMeasure === undefined) carry.firstMeasure = measureIndex;
  carry.prevMeasureAcc = measureIndex === carry.curMeasure + 1 ? carry.measureAcc : {};
  const keyHere = carry.fifthsAt?.(measureIndex);
  if (keyHere !== undefined && keyHere !== carry.fifths) {
    carry.fifths = keyHere;
    carry.prevMeasureAcc = {};
  }
  carry.curMeasure = measureIndex;
  carry.measureAcc = {};
  for (const k of Object.keys(turningAcc)) delete turningAcc[k];
}
