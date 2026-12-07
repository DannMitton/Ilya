/**
 * Dann's eight sung readings as `docs/sessions/memo-sonnet-readings-against-zones_r1_2026-12-03.md` built them (lane 107's tests): [ɛ] and [o] stable
 * (`confidence: 'high'`), the rest "marked provisional" (`confidence: 'low'`), `f2Quality: 'clear'`. Whether his stored readings carry these confidences is
 * not established (memo, "What I could not establish").
 */
import type { CalibratedFormant, Vowel } from '../engine/types';

const r = (f1: number, f2: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
	({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user', ...extra }) as CalibratedFormant;
const unstable = (f1: number, f2: number) => r(f1, f2, { confidence: 'low', reading: 'provisional' });

export const MEMO: Partial<Record<Vowel, CalibratedFormant>> = {
	i: unstable(273, 1658), e: unstable(365, 1622), ɛ: r(531, 1352), a: unstable(681, 1080),
	ɑ: unstable(586, 999), ʌ: unstable(587, 1052), o: r(425, 744), u: unstable(289, 702)
};
