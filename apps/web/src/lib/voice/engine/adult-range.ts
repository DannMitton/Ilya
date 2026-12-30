/**
 * OUTSIDE ANY ADULT VOICE (lane 162, A3). A fry whose numbers fit no adult voice on this vowel is not stored, whatever type the singer declared.
 *
 * fR1: a vowel Bozeman charts whose fR1 falls outside the union of every voice type's band, margins applied (`checkPlausibility` with no type). [a] and the hard
 * vowels have no band of their own, so their fR1 is never set aside here: the flag on a singer's own centre is deferred until counted (Dann 2026-12-16 05:05 UTC).
 *
 * fR2 (Dann 2026-12-30 02:58 UTC: "You'd think that data so far outside the ovoid would trigger a flag?"): all ten vowels. Dann's [i] was stored at 329 / 980 Hz, where his
 * others read about 1720 to 1790. A steady tone near 980 Hz, 20 dB under his recorded [i], gives that reading: the tone is taken for fR2 and the true one moves to the third track.
 * The path picker can't tell, because it never knows the vowel, so the test stands here, after it.
 *
 * THE LIMITS ARE JUDGEMENT, set well past the ovals (2.5 semitones each way, `chart/zones.ts`): seven semitones below a bass's value, an octave above a soprano's
 * (`researchValues`). [i]'s floor is 1138 Hz. Measured on one bass, whose readings stay within 2.5 semitones of the bass value on every vowel. The ceiling is the looser because
 * speakers of English front their [u] a long way: the altos of Henrich, Smith, and Wolfe (2011, Table II) spoke "who'd" at 1510 Hz, SD 280. A stray sound that lands inside the range still passes.
 */
import { checkPlausibility } from './plausibility';
import { researchValues } from './stand-ins';
import type { Vowel } from './types';

const FR2_FLOOR_SEMITONES = 7, FR2_CEILING_SEMITONES = 12;
const lowest = researchValues('bass').fR2, highest = researchValues('soprano').fR2;

/** The fR2 a fry may have on this vowel, in Hz. */
export const adultFR2 = (vowel: Vowel): { low: number; high: number } => ({ low: lowest[vowel] * 2 ** (-FR2_FLOOR_SEMITONES / 12), high: highest[vowel] * 2 ** (FR2_CEILING_SEMITONES / 12) });

/** @param f2 absent when the fry gave no second resonance, which is never a reason to refuse it. */
export function outsideAdultVoice(vowel: Vowel, { f1, f2 }: { f1: number; f2?: number }): boolean {
	const r = checkPlausibility(f1, vowel, undefined);
	if (r.anchorSource === 'bozeman' && r.plausibility === 'implausible') return true;
	const { low, high } = adultFR2(vowel);
	return f2 !== undefined && (f2 < low || f2 > high);
}
