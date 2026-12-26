/**
 * ONE READING FROM A VOWEL'S FRYS (Dann 2026-12-26 07:24 UTC: "first pass of two samples, then a third if the two conflict"; 07:30 UTC: "Ilya averages the two that agree
 * most closely"). A take holds two frys, and their average is the reading. Two that stand apart cannot say which of them strayed, so the reading is marked uncertain and
 * the capture screen comes back for a third. Of three, the two closest are averaged and the other is left out.
 *
 * WHERE THE THIRD SETTLES NOTHING, even the closest two stand apart: their average is the reading, and it stays uncertain.
 */
import { mean } from './dsp';
import type { CalibratedFormant } from './types';

/**
 * How far apart two frys may stand on fR1, as a fraction. JUDGEMENT, not a published limit: about twice the widest gap expected between two honest frys of one singer
 * in one sitting (a spread of 4.2%, 30 takes, one bass). It is asked of fR1 only, because no limit for fR2 has been tested.
 */
const FRYS_APART = 0.12;

const CONFIDENCE = ['low', 'medium', 'high'] as const;
const F2_QUALITY = ['absent', 'marginal', 'clear'] as const;
/** The least sure of them: an average is no surer than its weakest part. */
const least = <T extends string>(scale: readonly T[], xs: readonly T[]): T => scale[Math.min(...xs.map((x) => scale.indexOf(x)))];

type Pair = readonly [CalibratedFormant, CalibratedFormant];
/** The gap between two frys on fR1, as a fraction of their average. */
const gap = ([a, b]: Pair): number => Math.abs(a.f1 - b.f1) / mean([a.f1, b.f1]);

/** @param frys the take's two clear frys. @param third the circle-back's clear fry, once there is one. */
export function combineFrys(frys: Pair, third?: CalibratedFormant): CalibratedFormant {
	const [a, b] = frys;
	const pairs: Pair[] = third ? [[a, b], [a, third], [b, third]] : [[a, b]];
	const kept = pairs.reduce((best, p) => (gap(p) < gap(best) ? p : best));

	const { f2: _f2, uncertain: _u, ...first } = kept[0];
	const out: CalibratedFormant = { ...first, f1: mean(kept.map((f) => f.f1)), confidence: least(CONFIDENCE, kept.map((f) => f.confidence)), samples: kept.length };
	// fR2 is the weaker peak and may be missing from a fry: it is averaged over the frys that have it.
	const f2s = kept.flatMap((f) => (typeof f.f2 === 'number' && f.f2Quality !== 'absent' ? [f.f2] : []));
	const quality = least(F2_QUALITY, kept.map((f) => f.f2Quality ?? 'marginal'));
	out.f2Quality = f2s.length === 0 ? 'absent' : quality === 'absent' ? 'marginal' : quality;
	if (f2s.length > 0) out.f2 = mean(f2s);
	if (kept.some((f) => f.noiseFloor === 'unmeasured')) out.noiseFloor = 'unmeasured';
	if (gap(kept) > FRYS_APART) out.uncertain = true;
	return out;
}
