/**
 * How far a note's ink reaches on each side of its head: accidentals, dots, stem, and the turning unit. The spacing measures
 * with these and the drawing places with them, so a mark stands in the room that was made for it.
 */

import type { RenderClef } from './clef-select';
import { diatonicOf } from './pitch';
import type { NoteBase, Pitch, VocalLineEvent } from './types';
import { inkMetrics, type InkMetrics } from './ink-metrics';
import { accidentalDrawn, carryIntoMeasure, keySignatureAlter, type AccidentalCarry } from './accidental-carry';
import { hasStem } from './note-values';
import type { AnalyzedEvent } from './analysis-types';
import { DEFAULTS, type StaffRenderOptions } from './staff-options';
import { CROSSING_RING_REACH } from './ring-geometry';

/**
 * The air between the sung unit's right ink edge and the turning unit's left
 * ink edge, in stave spaces (N.106, Dann's ruling 2026-09-02).
 *
 * It is added to the 1.6 px the two-voice offset has always carried, so the
 * displacement is `1.6 + TURNING_CLEARANCE_SP x lineGap` and the two numbers
 * stay legible as what they are: the old offset, and the air Dann asked for
 * on top of it.
 *
 * JUDGEMENT, and it carries no rule number. Gould's own two-voice spacing is
 * a chord's, and N.106 is precisely the ruling that this layer is not a
 * chord. Exported so the tests read the same number the renderer draws.
 */
export const TURNING_CLEARANCE_SP = 0.25;

/** Diatonic number of the middle staff line, per clef (bass D3, treble B4). */
export const MIDDLE_LINE: Record<RenderClef, number> = {
  bass: diatonicOf({ step: 'D', alter: 0, octave: 3 }),
  treble: diatonicOf({ step: 'B', alter: 0, octave: 4 }),
  // Sounding pitches: under the 8 below, the middle line B4 sounds B3. The
  // line arrives at sounding pitch (`vocal-octave.ts`), so it is placed an
  // octave above where treble would put it, as the edition prints it.
  'treble-8vb': diatonicOf({ step: 'B', alter: 0, octave: 3 }),
};

// ── N.103: the spacer sees ink ──────────────────────────────────────

/**
 * The clearance between one column's rightmost ink and the next column's
 * leftmost ink, in stave spaces. N.103, desk default, Dann's to wave off.
 *
 * Half a stave space, which is the floor Gould r235 already gives the
 * underlay text, on the reasoning that ink is ink: if two syllables may not
 * come closer than this, neither may an augmentation dot and the accidental
 * that follows it.
 *
 * THE BRIEF NAMES IT `INK_CLEAR`. The `_SP` suffix is this file's convention
 * for a stave-space quantity (`HEAD_RUN_IN_SP`, `TURNING_CLEARANCE_SP`,
 * `STEM_LENGTH_SP`) and is added so the unit is legible where it is spent.
 * Nothing else about it changed.
 */
export const INK_CLEAR_SP = 0.5;

/**
 * The clearance AFTER a displaced turning unit, in stave spaces. N.103, ruled
 * by Dann 2026-09-02, desk default 1.0, and the point of the item.
 *
 * His words: "Lavender pitches relate to the black ink that precedes them.
 * When lavender is too close to a following adjacent black ink note, it blurs
 * this clarity. I'm looking for a way to insist on space after the lavender to
 * preserve its impression as a unit relating to the preceding note."
 *
 * A turning pitch is a property of the vowel that corresponds to the note it
 * follows (his words). The biglyph belongs to its parent SEMANTICALLY, and
 * proximity is how the page SHOWS that, not why it is so. N.106 seats the unit
 * `TURNING_CLEARANCE_SP` from the sung unit, which is 0.25, so the gap after
 * it has to be visibly larger or the page states the opposite of the meaning.
 * Four times the leading gap is the desk default. The number is Dann's to set
 * by eye once he has seen it.
 *
 * It replaces `INK_CLEAR_SP` only where the previous column's rightmost ink IS
 * a displaced turning unit. An ALIGNED turning unit, a third or more, draws
 * nothing right of the sung head and does not trigger it.
 */
export const TURNING_TRAIL_SP = 1.0;

/** The px between a notehead and its own accidental, sung line and turning alike. */
export const ACC_GAP_PX = 1.5;

/** The px the two-voice offset has carried since 2026-07-12, kept by N.106. */
const TURNING_OFFSET_PX = 1.6;

/**
 * Stave steps between two pitches: 0 a unison, 1 a second, 2 a third.
 *
 * Clef-independent, because a step is a step on any stave. N.106 measured this
 * in pixels and had to divide by the half-space to get back to it; this states
 * it directly, so the draw loop and `columnInk` cannot disagree about whether a
 * turning unit is displaced.
 */
export function staveSteps(a: Pitch, b: Pitch): number {
  return Math.abs(diatonicOf(a) - diatonicOf(b));
}

/** Where an augmentation dot sits: beside a head in a space, and in the space above a head on a line (an even number of half-spaces from the middle line). */
function dotSeatY(y: number, staffMidY: number, lineGap: number): number {
  const steps = (y - staffMidY) / (lineGap / 2);
  const onLine = Math.abs(steps - Math.round(steps)) < 0.01 && Math.round(steps) % 2 === 0;
  return onLine ? y - lineGap / 2 : y;
}

/** The width of the accidental a turning pitch prints, 0 where what is in force already says it. Records in `state` the accidental it prints. */
export function turningAccidentalW(M: InkMetrics, tp: Pitch, fifths: number, state: Record<string, number>): number {
  const key = `${tp.step}${tp.octave}`;
  const inForce = key in state ? state[key] : keySignatureAlter(tp.step, fifths);
  const w = tp.alter !== inForce ? M.turningAccW(tp.alter) : 0;
  if (w > 0) state[key] = tp.alter;
  return w;
}

/**
 * The x of each augmentation dot and the right ink edge of the last one, as
 * offsets from the notehead centre, and the y they all sit at. Gould r111: half a stave space clear of the
 * head, and clear of the ledger lines where the note sits outside the stave.
 */
export function dotGeometry(
  M: InkMetrics,
  base: NoteBase,
  dotCount: number,
  y: number,
  staffMidY: number,
): { first: number; right: number; y: number } {
  const dotY = dotSeatY(y, staffMidY, M.lineGap);
  let first = M.headHalfW(base) + M.dotClear;
  if (Math.abs(dotY - staffMidY) > 2 * M.lineGap) first = Math.max(first, M.ledgerHalf(base) + M.dotClear);
  return { first, right: first + (dotCount - 1) * (M.dotW + M.dotClear) + M.dotW, y: dotY };
}

/** A rest's dots: each one's left edge from the rest's centre, and the rest's right ink edge with them. */
export function restDotsAt(M: InkMetrics, d: { base: NoteBase; dots?: number }): { at: number[]; right: number } {
  const edge = M.restHalfW(d.base);
  const at = Array.from({ length: d.dots ?? 0 }, (_, i) => edge + M.dotClear + i * (M.dotW + M.dotClear));
  return { at, right: at.length ? at[at.length - 1] + M.dotW : edge };
}

/**
 * The sung unit's right ink edge, as an offset from the notehead centre: the
 * notehead, its dots where it has any, and an UP-stem, which stands on the
 * right of the head. A down-stem is on the left and a whole note has none.
 * N.106's triglyph, measured.
 */
export function sungRightEdge(
  M: InkMetrics,
  base: NoteBase,
  stemUp: boolean,
  dotsRight: number,
): number {
  let right = M.headHalfW(base);
  if (hasStem(base) && stemUp) right = Math.max(right, M.stemHalfUp + M.stemT / 2);
  return Math.max(right, dotsRight);
}

/**
 * Where a DISPLACED turning unit sits, as offsets from the notehead centre.
 * N.106's rule, in one place so the draw loop and `columnInk` cannot restate
 * it: the unit's left ink edge sits at the sung unit's right ink edge plus
 * `TURNING_OFFSET_PX` plus `TURNING_CLEARANCE_SP`, and the accidental leads it
 * when there is one.
 */
export function turningUnitAt(
  M: InkMetrics,
  sungRight: number,
  accW: number,
): { left: number; tx: number; right: number } {
  const left = sungRight + TURNING_OFFSET_PX + M.sp(TURNING_CLEARANCE_SP);
  const tx = left + accW + (accW > 0 ? ACC_GAP_PX : 0) + M.turningHeadW / 2;
  return { left, tx, right: tx + M.turningHeadW / 2 };
}

/** One column's ink, as offsets from the notehead centre. */
export interface ColumnInk {
  /** Leftmost ink, positive, measured leftward from `nx`. */
  left: number;
  /** Rightmost ink, positive, measured rightward from `nx`. */
  right: number;
  /** True where `right` is a turning unit N.106 displaced. */
  turningDisplaced: boolean;
  /** Row 78c: a crossing's red ring stands this far beyond its ink and syllable on each side (`CROSSING_RING_REACH`). */
  ringReach?: number;
}

/**
 * What one column actually draws, measured from the notehead's centre.
 *
 * N.103. `columnAdvance` knew `minGap`, the duration, and the underlay, and
 * nothing about accidentals, dots, courtesy clusters, or the turning layer, all
 * of which the draw loop adds after the columns are placed. This is the
 * measurement the spacer was missing.
 *
 * IT ADVANCES THE TWO CARRIES, exactly as the draw loop does, because whether a
 * flat draws at all depends on every note before it in the bar. It calls
 * `advanceAccidentalState` and `carryIntoMeasure` rather than restating either,
 * so a walk through `columnInk` and a walk through the draw loop see the same
 * marks on the same notes. That is the whole reason the state is a parameter and
 * not a local.
 *
 * THE MEASURE-OPENING NUDGE IS NOT APPLIED. The draw loop holds a measure-opening
 * accidental off the barline at `nx - 16`, which makes its ink NARROWER on the
 * left than this reports. Reporting the un-nudged width is the conservative
 * answer for a minimum, and a measure opening gets `BARLINE_ROOM` on top of the
 * advance regardless.
 *
 * THE STEM SIDE IS THE ANALYSIS'S, then Gould's positional default. The beam
 * pass has not run at layout time and cannot, so a beamed note with no analysis
 * takes the positional answer here and the beam's answer on the page. It costs
 * at most `stemHalfUp + stemT / 2 - headHalfW` on the right, which is 0.05 px at
 * the production stave, and both call sites make the same call, so pagination
 * and rendering still agree with each other.
 */
export function columnInk(
  ev: VocalLineEvent,
  a: AnalyzedEvent | undefined,
  accState: AccidentalCarry,
  turningState: Record<string, number>,
  options: StaffRenderOptions = {},
): ColumnInk {
  const M = inkMetrics(options);
  carryIntoMeasure(accState, turningState, ev.measureIndex);

  if (ev.type === 'rest' || !ev.pitch) {
    const half = M.restHalfW(ev.duration.base);
    return { left: half, right: restDotsAt(M, ev.duration).right, turningDisplaced: false };
  }

  const pitch = ev.pitch;
  const base = ev.duration.base;
  const staffMidY = options.staffMidY ?? DEFAULTS.staffMidY;
  const clef: RenderClef = options.clef ?? 'treble';
  const y = staffMidY - (diatonicOf(pitch) - MIDDLE_LINE[clef]) * (M.lineGap / 2);

  // ── Left: the head, then whatever accidental the rule says draws ──
  let left = M.headHalfW(base);
  // A7: what draws is `accidentalDrawn`'s answer, the call the draw loop makes, the print and her brackets included.
  const drawn = accidentalDrawn({ pitch, accidentalDisplay: ev.accidentalDisplay, tied: ev.tied }, accState.fifths, accState.measureAcc, accState.prevMeasureAcc, ev.measureIndex === accState.firstMeasure);
  const accW = drawn === 'bare' ? M.accidentalW(pitch.alter) : drawn === 'parens' ? M.parensW(pitch.alter) : 0;
  if (accW > 0) left = Math.max(left, M.headHalfW(base) + ACC_GAP_PX + accW);

  // ── Right: the head, an up-stem, the dots ──
  const dotCount = ev.duration.dots ?? 0;
  let dotsRight = -Infinity;
  if (dotCount > 0) {
    dotsRight = dotGeometry(M, base, dotCount, y, staffMidY).right;
  }
  const stemUp = a ? a.timbre === 'close' : y > staffMidY;
  let right = sungRightEdge(M, base, stemUp, dotsRight);

  // ── The turning unit ──
  let turningDisplaced = false;
  if (a) {
    const tp = a.turningPitch;
    const turningAccW = turningAccidentalW(M, tp, accState.fifths, turningState);
    if (staveSteps(tp, pitch) > 1) {
      // Aligned: the accidental hangs left of the sung head's own position.
      if (turningAccW > 0) left = Math.max(left, M.turningHeadW / 2 + ACC_GAP_PX + turningAccW);
    } else {
      turningDisplaced = true;
      right = turningUnitAt(M, right, turningAccW).right;
    }
  }

  return { left, right, turningDisplaced, ...(a?.crossing ? { ringReach: CROSSING_RING_REACH } : {}) };
}
