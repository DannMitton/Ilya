/**
 * The four vowels Bozeman does not chart, [ɨ ɪ ʌ a], from the vowels he does: each one's fR1 as a ratio of one anchor's, and its fR2 as a
 * step from one anchor towards another. The guard centres its window for these four on `expectedF1` (`plausibility.ts`), and the
 * research-based values for a voice type are filled in with `derive` (`stand-ins.ts`). A singer's own missing vowels are worked out
 * another way (`synthesis.ts`).
 *
 * The ratios are fitted to Mitton (2020), Table 5.3: [ɪ]'s 1.0315 is 393 / 381, and [ɨ]'s 1.365 is 404 / 296.
 */
import type { Vowel } from './types';

/** Each derived vowel's fR1: the anchor it follows, and the ratio to it. The one home of the four ratios. */
const F1_OF: Partial<Record<Vowel, readonly [anchor: Vowel, ratio: number]>> = {
	ɨ: ['i', 1.365], ɪ: ['e', 1.0315], ʌ: ['ɑ', 1], a: ['ɑ', 1.15],
};

/** The anchors each derived vowel needs. No anchor is itself derived, so nothing chains. */
export const DERIVE_ANCHORS: Partial<Record<Vowel, Vowel[]>> = {
	ɨ: ['i', 'u'],
	ɪ: ['e', 'i'],
	ʌ: ['ɑ', 'ɛ'],
	a: ['ɑ'],
};

/** The fR1 of a derived vowel from the anchors' fR1, unrounded; null for a vowel that is not derived, or whose anchor is missing. */
export function expectedF1(vowel: Vowel, f1s: Partial<Record<Vowel, number>>): number | null {
	const [anchor, ratio] = F1_OF[vowel] ?? [];
	const f1 = anchor && f1s[anchor];
	return f1 === undefined || ratio === undefined ? null : ratio * f1;
}

const F2_OF: Partial<Record<Vowel, (f2: Record<string, number>) => number>> = {
	ɨ: ({ i, u }) => i - 0.67 * (i - u),
	ɪ: ({ e, i }) => e + 0.39 * (i - e),
	ʌ: ({ ɑ, ɛ }) => ɑ + 0.52 * (ɛ - ɑ),
	a: ({ ɑ }) => 1.10 * ɑ,
};

const round1 = (x: number): number => Math.round(x * 10) / 10;

/** Both resonances of a derived vowel, to 0.1 Hz, from anchors that hold every vowel `DERIVE_ANCHORS` names for it; null for any other vowel. */
export function derive(vowel: Vowel, anchors: { f1: Partial<Record<Vowel, number>>; f2: Record<string, number> }): { f1: number; f2: number } | null {
	const f1 = expectedF1(vowel, anchors.f1), f2 = F2_OF[vowel]?.(anchors.f2);
	return f1 === null || f2 === undefined ? null : { f1: round1(f1), f2: round1(f2) };
}
