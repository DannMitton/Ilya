/**
 * N.199 Step 1: `resolveVowelValues`, the one function that gives every vowel its fR1 and fR2. The adapter's output
 * is pinned byte for byte by `analysis/adapter-golden.test.ts`; these pin the flag the chart uses.
 */
import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from './types';
import { VOWELS } from './types';
import { resolveVowelValues } from './resolve-values';
import { template } from './stand-ins';

const f = (f1: number, f2: number): CalibratedFormant => ({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;

describe('the placeholder flag', () => {
	// QUEUE row 167 (ruling of 2026-11-19, sections 1 and 8): eight declared types have a starting profile; "Not sure" and no type take none.
	const WITHHELD = ['not-sure', undefined, ''];
	const EIGHT = ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass'];

	it('declared-types (the adapter, and the default) withholds stand-ins from a voice that has sung nothing and is not one of the eight', () => {
		for (const type of WITHHELD) {
			const r = resolveVowelValues({}, type);
			expect(r.standIns, String(type)).toBeUndefined();
			expect(Object.keys(r.fR1), String(type)).toEqual([]);
			expect(r.generic).toBe(false);
			expect(resolveVowelValues({}, type, { placeholders: 'declared-types' })).toEqual(r);
		}
	});

	it('declared-types fills a voice of the eight whole, every vowel a surrogate, and calls it generic', () => {
		for (const type of EIGHT) {
			const r = resolveVowelValues({}, type);
			expect(r.generic, type).toBe(true);
			for (const v of VOWELS) {
				expect(r.fR1[v], `${type} ${v}`).toBeGreaterThan(0);
				expect(r.fR2[v]).toBeGreaterThan(0);
				expect(r.fR1Source[v]).toBe('surrogate');
			}
		}
	});

	it('always gives every voice, including the withheld ones, all ten values, and still says generic only for the eight', () => {
		for (const type of [...WITHHELD, ...EIGHT]) {
			const r = resolveVowelValues({}, type, { placeholders: 'always' });
			expect(r.standIns, String(type)).toBeDefined();
			for (const v of VOWELS) {
				expect(r.fR1[v], `${type} ${v}`).toBeGreaterThan(0);
				expect(r.fR2[v]).toBeGreaterThan(0);
			}
			expect(r.generic).toBe(EIGHT.includes(type as string));
		}
	});

	it('for the eight, always and declared-types give the same answer', () => {
		for (const type of EIGHT) expect(resolveVowelValues({}, type, { placeholders: 'always' })).toEqual(resolveVowelValues({}, type));
	});

	const FIVE_CORE: Partial<Record<Vowel, CalibratedFormant>> = { i: f(296, 1705), e: f(381, 1532), ɛ: f(577, 1311), o: f(489, 826), u: f(346, 804) };

	const BELOW: Array<[string, Partial<Record<Vowel, CalibratedFormant>>]> = [
		['one core vowel', { u: f(346, 804) }],
		['four core vowels', { i: f(296, 1705), e: f(381, 1532), ɛ: f(577, 1311), ɑ: f(617, 1013) }],
		['one core and one hard vowel', { u: f(346, 804), 'ɨ': f(404, 1100) }],
	];

	const SEVEN: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'];
	const BASS: Record<Vowel, CalibratedFormant> = {
		i: f(296, 1705), e: f(381, 1532), ɪ: f(393, 1600), ɨ: f(404, 1100), ɛ: f(577, 1311),
		a: f(711, 1113), ɑ: f(617, 1013), ʌ: f(616, 1167), o: f(489, 826), u: f(346, 804),
	};
	const pick = (vs: Vowel[], k = 1) => Object.fromEntries(vs.map((v) => [v, f(BASS[v].f1 * k, (BASS[v].f2 as number) * k)])) as Partial<Record<Vowel, CalibratedFormant>>;

	it('below seven core vowels nothing recorded is used: the chosen type stands whole (lane 162)', () => {
		for (const type of EIGHT) {
			const none = resolveVowelValues({}, type);
			const six = resolveVowelValues(pick(['i', 'e', 'ɛ', 'ɑ', 'o', 'u']), type);
			expect(six, type).toEqual(none);
			expect(six.generic).toBe(true);
			expect(Object.values(six.fR1Source).every((s) => s === 'surrogate')).toBe(true);
		}
		for (const type of WITHHELD) {
			const r = resolveVowelValues(pick(['i', 'e', 'ɛ']), type);
			expect(Object.keys(r.fR1), String(type)).toEqual([]);
			expect(r.anySung).toBe(false);
		}
	});

	it('with all seven, every recorded value stands and [ɪ ʌ ɨ] are synthesized (Barreda and Nearey; lane 162)', () => {
		const r = resolveVowelValues(pick(SEVEN, 1.25), 'soprano');
		for (const v of SEVEN) {
			expect(r.fR1Source[v]).toBe('sung');
			expect(r.fR1[v]).toBeCloseTo(BASS[v].f1 * 1.25, 6);
		}
		for (const v of ['ɪ', 'ʌ', 'ɨ'] as Vowel[]) {
			expect(r.fR1Source[v]).toBe('derived');
			expect(r.fR2Source[v]).toBe('derived');
			// A voice that is the reference scaled by 1.25 gets the reference's own [ɪ ʌ ɨ] scaled by 1.25.
			expect(r.fR1[v]).toBeCloseTo(BASS[v].f1 * 1.25, 0);
			expect(r.fR2[v]).toBeCloseTo((BASS[v].f2 as number) * 1.25, 0);
		}
		expect(r.generic).toBe(false);
		expect(r.anySung).toBe(true);
		expect(r.standIns).toBeUndefined();
		expect(resolveVowelValues(pick(SEVEN, 1.25), 'soprano', { placeholders: 'always' })).toEqual(r);
	});

	it('the speaker term is a median: one odd core vowel does not move the synthetic values', () => {
		const odd = { ...pick(SEVEN), u: f(900, 2500) };
		const r = resolveVowelValues(odd, 'bass');
		expect(r.fR1.u).toBe(900);
		expect(r.fR1['ɨ']).toBeCloseTo(404, 0);
		expect(r.fR2['ɪ']).toBeCloseTo(1600, 0);
	});

	it('a recorded hard vowel stands as recorded; a core vowel with no fR2 takes a synthetic fR2', () => {
		const r = resolveVowelValues({ ...pick(SEVEN), ɨ: f(450, 1300), o: { ...f(489, 0), f2: undefined, f2Quality: 'absent' } as CalibratedFormant }, 'bass');
		expect(r.fR1['ɨ']).toBe(450);
		expect(r.fR1Source['ɨ']).toBe('sung');
		expect(r.fR1Source.o).toBe('sung');
		expect(r.fR2Source.o).toBe('derived');
		expect(r.fR2.o).toBeCloseTo(826, 0);
	});

});
