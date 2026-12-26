/** The beats a measure's beams break at. Out of `staff-renderer.ts`, which is at its ceiling (N.204). */
import type { Fraction, TimeSignature } from './types';

/**
 * Beat length in whole-note units, for beam grouping. Compound metres
 * (3/8, 6/8, 9/8, 12/8) group by the dotted beat, so a bar of 3/8 beams as one; simple metres by denominator.
 */
function beatFraction(ts: TimeSignature): Fraction {
  const compound = ts.beatType >= 8 && ts.beats % 3 === 0;
  return { numerator: compound ? 3 : 1, denominator: ts.beatType };
}

/** 0-based index of the beat containing a rhythmic position. */
export function beatIndexOf(pos: Fraction, ts: TimeSignature): number {
  const b = beatFraction(ts);
  return Math.floor((pos.numerator * b.denominator) / (pos.denominator * b.numerator));
}
