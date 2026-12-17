/**
 * QUEUE row 17, at the snapshot: what the stand-ins do with a reading off the
 * shape, and with a voice that has sung nothing. Kept in analysis/ because the
 * module map lets voice/ import nothing from here.
 */
import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from '$lib/voice/engine/types';
import { MITTON_FR2, template } from '$lib/voice/engine/stand-ins';
import { buildVoiceProfileSnapshot } from './analyze-score-adapter';
import { pick } from './adapter-grid';

describe('a sung value off the shape', () => {
	const f = (f1: number, f2: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
		({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user', ...extra }) as CalibratedFormant;

	it('uses a 1063 Hz [i], which the guard fails, as it uses a kept one (lane 66, Step 5): sung, and counts like any other', () => {
		const sung = pick(['e', 'ɛ', 'a', 'ɑ', 'o', 'u']); // seven core vowels with the [i]: personal (lane 162)
		const bad = buildVoiceProfileSnapshot({ i: f(1063, 2250), ...sung } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		const kept = buildVoiceProfileSnapshot({ i: f(1063, 2250, { plausibilityOverride: true, plausibility: 'implausible' }), ...sung } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		expect(bad.snapshot.fR1Source?.i).toBe('sung');
		expect(bad.snapshot.fR1.i).toBe(1063);
		expect(bad).toEqual(kept);
	});

	it('leaves a kept 1063 Hz [i] in place, and the median keeps it from moving the synthetic vowels much (lane 162): no outlier is taken out', () => {
		const sung = pick(['e', 'ɛ', 'a', 'ɑ', 'o', 'u']);
		const withOdd = buildVoiceProfileSnapshot({ ...sung, i: f(1063, 2250, { plausibilityOverride: true, plausibility: 'implausible' }) } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		const withOwn = buildVoiceProfileSnapshot({ ...sung, i: f(296, 1705) } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		expect(withOdd.snapshot.fR1.i).toBe(1063);
		expect(withOdd.snapshot.fR1Source?.i).toBe('sung');
		expect(withOdd.snapshot.fR1Source?.['ɨ']).toBe('derived');
		expect(withOdd.snapshot.fR1['ɨ'] / withOwn.snapshot.fR1['ɨ']).toBeLessThan(1.1);
	});

	it('adds nothing to a voice with no sung vowel and no placeholder type ("Not sure"): the page still says nothing was measured', () => {
		const { snapshot, standIns, generic } = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, 'not-sure');
		expect(snapshot.fR1).toEqual({});
		expect(standIns).toBeUndefined();
		expect(generic).toBe(false);
	});
});

/**
 * QUEUE row 166 (Dann ratified 2026-10-31 13:19 to 13:21): a declared type alone, nothing sung.
 * The five Tier 1 ids take the template whole, every vowel a placeholder; the rest keep the empty profile.
 * QUEUE row 167 (ruling of 2026-11-19, sections 1 and 8): contralto, countertenor, and bass-baritone join them on a neighbour's staff;
 * "Not sure" and no type keep the empty profile.
 */
describe('a declared voice type with nothing sung (row 166)', () => {
	const TEN = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ'];
	const BUCKET = { soprano: 'soprano', 'mezzo-soprano': 'tenor-mezzo', contralto: 'tenor-mezzo', countertenor: 'tenor-mezzo', tenor: 'tenor-mezzo', baritone: 'baritone', 'bass-baritone': 'bass', bass: 'bass' } as const;
	const f = (f1: number, f2: number): CalibratedFormant =>
		({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;

	for (const id of ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass'] as const) {
		it(`${id}: the template's six Bozeman values, ten vowels, all 'surrogate', generic true`, () => {
			const a = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, id);
			const t = template(BUCKET[id]);
			expect(a.generic).toBe(true);
			expect(a.completeness.formants).toBe(true);
			expect(Object.keys(a.snapshot.fR1).sort()).toEqual([...TEN].sort());
			for (const v of TEN) expect(a.snapshot.fR1Source?.[v]).toBe('surrogate');
			for (const v of ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'] as const) {
				expect(a.snapshot.fR1[v]).toBeCloseTo(t.f1[v], 0);
				expect(a.snapshot.fR2?.[v]).toBeCloseTo(t.f2[v], 0);
			}
			expect(a.standIns?.bucket).toBe(BUCKET[id]);
			expect(Object.values(a.standIns!.steps).filter((s) => s !== 'derived').every((s) => s === 'template')).toBe(true);
		});
	}

	for (const id of ['not-sure', 'other-text', undefined]) {
		it(`${id ?? 'no type'}: today's empty profile, generic false`, () => {
			const a = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, id);
			expect(a.snapshot.fR1).toEqual({});
			expect(a.snapshot.fR1Source).toEqual({});
			expect(a.standIns).toBeUndefined();
			expect(a.generic).toBe(false);
			expect(a.completeness.formants).toBe(false);
		});
	}

	it('one to six core vowels sampled: nothing sampled is used, the type stands whole, generic true (lane 162)', () => {
		const none = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, 'baritone');
		for (const sung of [pick(['u']), pick(['i', 'e', 'ɛ', 'ɑ']), pick(['u'], { 'ɨ': f(404, 1100) }), pick(['i', 'e', 'ɛ', 'a', 'ɑ', 'o'])]) {
			const a = buildVoiceProfileSnapshot(sung, undefined, undefined, undefined, 'baritone');
			expect(a.generic, Object.keys(sung).join()).toBe(true);
			expect(a.snapshot).toEqual(none.snapshot);
		}
		// A type with no research-based values ("Not sure"): nothing below seven is used, so the page says nothing was measured.
		expect(buildVoiceProfileSnapshot(pick(['u', 'o']), undefined, undefined, undefined, 'not-sure').snapshot.fR1).toEqual({});
		const c = buildVoiceProfileSnapshot(pick(['u', 'o']), undefined, undefined, undefined, 'contralto');
		expect(c.generic).toBe(true);
		expect(c.standIns?.bucket).toBe('tenor-mezzo');
		expect(c.snapshot.fR1Source?.u).toBe('surrogate');
	});

	it('seven core vowels sung is the singer\'s own profile: sung values used, the hard vowels synthesized, generic false', () => {
		const a = buildVoiceProfileSnapshot(pick(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u']), undefined, undefined, undefined, 'baritone');
		expect(a.generic).toBe(false);
		expect(a.snapshot.fR1Source?.u).toBe('sung');
		expect(a.snapshot.fR1.u).toBe(346);
		for (const v of ['ɨ', 'ɪ', 'ʌ'] as const) expect(a.snapshot.fR1Source?.[v]).toBe('derived');
	});

	it('leaves range, tessitura, and passaggio as typed: none typed means none present', () => {
		const a = buildVoiceProfileSnapshot({}, undefined, undefined, undefined, 'soprano');
		expect(a.snapshot.range).toBeUndefined();
		expect(a.snapshot.tessitura).toBeUndefined();
		expect(a.snapshot.passaggio).toBeUndefined();
		expect(a.completeness).toEqual({ formants: true, range: false, tessitura: false, passaggio: false });
	});

	it('a voice whose only reading the guard fails counts it: sung, not generic, the same as the same voice with it kept (lane 66, Step 5)', () => {
		const five = pick(['e', 'ɛ', 'a', 'ɑ', 'o', 'u']);
		const a = buildVoiceProfileSnapshot({ ...five, i: f(1063, 2250) } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		const kept = buildVoiceProfileSnapshot({ ...five, i: { ...f(1063, 2250), plausibilityOverride: true as const, plausibility: 'implausible' as const } } as Partial<Record<Vowel, CalibratedFormant>>, undefined, undefined, undefined, 'bass');
		expect(a.generic).toBe(false);
		expect(a.snapshot.fR1Source?.i).toBe('sung');
		expect(a.snapshot.fR1.i).toBe(1063);
		expect(a).toEqual(kept);
	});
});
