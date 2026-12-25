/**
 * THREE FRY SAMPLES, ONE READING (Dann 2026-12-16 05:07 and 2026-12-25 04:37 UTC: "three fry samples per vowel on intake"). A vowel's take holds
 * three fry samples. Each is measured alone, as a whole take was before; the reading kept is the MIDDLE value of the clear ones, fR1 and fR2 each
 * for itself, never the mean: one sample that goes astray moves a mean toward it and leaves the middle where it was.
 *
 * WHAT IS ENOUGH: two clear samples of the three. One sample may be missed (unclear, outside any adult voice, or never settled into fry). Two samples
 * have no middle, so their reading is halfway between them, and they must agree on fR1 to within `T_TWO_AGREE`: where they do not, nothing
 * says which of them is the vowel.
 */
import type { CalibratedFormant } from './types';

export const SAMPLES_PER_TAKE = 3;
export const CLEAR_SAMPLES_NEEDED = 2;
/**
 * JUDGEMENT. One singer's three takes of a vowel in one sitting spread by 3 to 13% on fR1 (ten vowels, 2026-11-22, `path` picker). Measured on takes
 * minutes apart, not on samples seconds apart, and on one bass.
 */
export const T_TWO_AGREE = 0.15;

/** The middle value; halfway between the middle two when the count is even. */
export function middle(xs: readonly number[]): number {
	const s = [...xs].sort((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const CONFIDENCE = ['low', 'medium', 'high'] as const;
const F2 = ['absent', 'marginal', 'clear'] as const;
/** The middle grade; the lower of two. */
const middleGrade = <T extends string>(scale: readonly T[], xs: readonly T[]): T =>
	scale[Math.floor(middle(xs.map((x) => scale.indexOf(x))))];

/** The one reading of a take's clear samples, or null where they do not make one. The caller has already left out every sample that is not clear. */
export function combineSamples(clear: readonly CalibratedFormant[]): CalibratedFormant | null {
	if (clear.length < CLEAR_SAMPLES_NEEDED) return null;
	const f1s = clear.map((s) => s.f1);
	const f1 = middle(f1s);
	if (clear.length === 2 && Math.abs(f1s[0] - f1s[1]) / f1 > T_TWO_AGREE) return null;
	const { f2: _f2, ...first } = clear[0];
	const out: CalibratedFormant = { ...first, f1, confidence: middleGrade(CONFIDENCE, clear.map((s) => s.confidence)), samples: clear.length };
	// fR2 is the weaker peak and may be missing from a sample: its middle is taken over the samples that have it, and its grade over all of them.
	const f2s = clear.flatMap((s) => (typeof s.f2 === 'number' && s.f2Quality !== 'absent' ? [s.f2] : []));
	if (f2s.length > 0) {
		const grade = middleGrade(F2, clear.map((s) => s.f2Quality ?? 'marginal'));
		out.f2 = middle(f2s);
		out.f2Quality = grade === 'absent' ? 'marginal' : grade;
	} else out.f2Quality = 'absent';
	if (clear.some((s) => s.noiseFloor === 'unmeasured')) out.noiseFloor = 'unmeasured';
	return out;
}
