/**
 * Lane 162: the threshold. All seven core vowels recorded make a voice personal; below seven, nothing recorded unlocks anything personal.
 * The test of "sung" itself is pinned in `plausibility.test.ts` and `analysis/every-sung-reading-counts.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from './types';
import { CORE_VOWELS, coreCount, isPersonal, stableCore } from './sung';

const r = (f1: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
	({ f1, f2: 1500, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user', ...extra }) as CalibratedFormant;
const of = (vs: readonly Vowel[], over: Partial<Record<Vowel, CalibratedFormant>> = {}) => ({ ...Object.fromEntries(vs.map((v) => [v, r(400)])), ...over }) as Partial<Record<Vowel, CalibratedFormant>>;

describe('the seven core vowels (lane 162)', () => {
	it('are [i], [e], [ɛ], [a], [ɑ], [o], [u]', () => {
		expect([...CORE_VOWELS]).toEqual(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u']);
	});
});

describe('isPersonal: all seven core vowels', () => {
	it('is false for 0 to 6 core vowels recorded and true for 7', () => {
		const ns = [0, 1, 2, 3, 4, 5, 6, 7];
		expect(ns.map((n) => isPersonal(of(CORE_VOWELS.slice(0, n))))).toEqual([false, false, false, false, false, false, false, true]);
		expect(ns.map((n) => coreCount(of(CORE_VOWELS.slice(0, n))))).toEqual(ns);
	});
	it('requires [a]: six core vowels and the three hard vowels is not personal', () => {
		expect(isPersonal(of(['i', 'e', 'ɛ', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ']))).toBe(false);
		expect(isPersonal(of(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u']))).toBe(true);
	});
	it('counts every stored reading: an unclear take is never stored, so keep means keep', () => {
		expect(isPersonal(of(['i', 'e', 'ɛ', 'a', 'ɑ', 'o'], { u: r(350, { confidence: 'low', reading: 'provisional' }) }))).toBe(true);
	});
	it('does not count an estimate or a take with no first resonance', () => {
		expect(isPersonal(of(['i', 'e', 'ɛ', 'a', 'ɑ', 'o'], { u: r(350, { reading: 'estimated' }) }))).toBe(false);
		expect(isPersonal(of(['i', 'e', 'ɛ', 'a', 'ɑ', 'o'], { u: r(0) }))).toBe(false);
	});
	it('stableCore lists the recorded core vowels in roster order', () => {
		expect(stableCore(of(['u', 'a', 'i', 'ɨ']))).toEqual(['i', 'a', 'u']);
	});
});
