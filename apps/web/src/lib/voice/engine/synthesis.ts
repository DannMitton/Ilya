/**
 * THE SYNTHETIC VOWELS (lane 162; Dann 2026-12-16 04:35 UTC, "adopt Barreda and Nearey"; seven-core ruling 05:18 UTC).
 *
 * Once a singer has recorded all seven core vowels [i e ɛ a ɑ o u] (`isPersonal`, `sung.ts`), *Ilya* synthesizes [ɪ], [ʌ], and [ɨ] until she
 * records them. The method is the log-additive model of Barreda and Nearey (2018, JASA 144(1), 500-520, doi 10.1121/1.5047742), as
 * phonTools' `imputeformants` applies it to missing vowels: a speaker's log formant = the reference vowel's log formant + one speaker term.
 *
 * - THE REFERENCE: one singer's measured vowels, Mitton (2020), Table 5.3, pp. 81-82 (a bass, fry in singing posture), fR1 and fR2 for all ten.
 *   Dann 2026-12-16 04:46 UTC: "For now, the reference is one singer's measured vowels (Mitton 2020), and this will change to reflect new
 *   research as it is published." The values are the ones `analysis/adapter-grid.ts` holds as `BASS`; the derivation constants of
 *   `derivations.ts` were back-fitted to them (1.365 = 404 / 296, and so on), which agrees with every one. DESK: check the twenty against the PDF.
 * - THE SPEAKER TERM: the MEDIAN of log(hers / reference) over her seven core vowels and both resonances where recorded (Dann 05:05 UTC,
 *   "scale = median"). One number per voice. A median, so one odd take cannot move the other vowels.
 * - THE SYNTHETIC VALUE: reference × exp(term), for each resonance of each vowel she has not recorded. It also fills a core vowel's fR2 when her
 *   take gave no usable second resonance.
 *
 * [ɨ] uses the same method and carries a wider mark on the chart (desk default under the 04:35 ruling): voices differ, so read it as a likely
 * neighbourhood. Computed per snapshot, never stored (`CONTRACT.md` §6).
 */
import type { Vowel } from './types';

/** Mitton (2020), Table 5.3: fR1 and fR2 in Hz for the ten vowels. */
export const REFERENCE: Readonly<Record<Vowel, { f1: number; f2: number }>> = {
	i: { f1: 296, f2: 1705 },
	e: { f1: 381, f2: 1532 },
	ɪ: { f1: 393, f2: 1600 },
	ɨ: { f1: 404, f2: 1100 },
	ɛ: { f1: 577, f2: 1311 },
	a: { f1: 711, f2: 1113 },
	ɑ: { f1: 617, f2: 1013 },
	ʌ: { f1: 616, f2: 1167 },
	o: { f1: 489, f2: 826 },
	u: { f1: 346, f2: 804 },
};

/** The vowels *Ilya* synthesizes once the seven core vowels are recorded, in roster order. */
export const SYNTHETIC_VOWELS: readonly Vowel[] = ['ɨ', 'ɪ', 'ʌ'];

/** The vowel drawn with a wider mark: its synthetic value is the least certain. */
export const WIDE_MARK_VOWEL: Vowel = 'ɨ';

const median = (xs: number[]): number => {
	const s = [...xs].sort((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * The speaker term: median of log(hers / reference) over every recorded value handed in (fR1 and fR2 by vowel). NaN when nothing is handed in.
 */
export function speakerTerm(f1: Partial<Record<Vowel, number>>, f2: Partial<Record<Vowel, number>>): number {
	const logs: number[] = [];
	for (const [v, x] of Object.entries(f1) as [Vowel, number][]) if (x > 0 && REFERENCE[v]) logs.push(Math.log(x / REFERENCE[v].f1));
	for (const [v, x] of Object.entries(f2) as [Vowel, number][]) if (x > 0 && REFERENCE[v]) logs.push(Math.log(x / REFERENCE[v].f2));
	return logs.length ? median(logs) : NaN;
}

/** The synthetic value of one resonance of one vowel, rounded to 0.1 Hz. */
export function synthesize(vowel: Vowel, resonance: 'f1' | 'f2', term: number): number {
	return Math.round(REFERENCE[vowel][resonance] * Math.exp(term) * 10) / 10;
}
