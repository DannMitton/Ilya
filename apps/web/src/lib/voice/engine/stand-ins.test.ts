/**
 * QUEUE row 17: stand-in vowel values, the tests the brief names. Expected
 * values are computed here from the template and the test's own inputs, never
 * read back from the module under test.
 */
import { describe, expect, it } from 'vitest';
import { VOWELS } from './types';
import { CORE_BANDS } from './plausibility';
import { derive } from './derivations';
import { BOZEMAN_VOWELS, MITTON_FR2, researchValues, standInBucket, template } from './stand-ins';

const centre = (b: keyof typeof CORE_BANDS, v: (typeof BOZEMAN_VOWELS)[number]) => Math.sqrt(CORE_BANDS[b][v][0] * CORE_BANDS[b][v][1]);

describe('the starting staff', () => {
	it('picks Bozeman’s staff from the declared voice type', () => {
		const cases: Array<[string | undefined, string]> = [
			['soprano', 'soprano'],
			['mezzo-soprano', 'tenor-mezzo'],
			['contralto', 'tenor-mezzo'],
			['tenor', 'tenor-mezzo'],
			['countertenor', 'tenor-mezzo'],
			['baritone', 'baritone'],
			['bass-baritone', 'bass'],
			['bass', 'bass'],
			['not-sure', 'middle'],
			[undefined, 'middle'],
		];
		for (const [type, bucket] of cases) expect(standInBucket(type), String(type)).toBe(bucket);
	});

	it('takes each Bozeman vowel’s template at its band’s geometric centre, and fR2 from Mitton (2020) scaled to the staff', () => {
		const bass = template('bass');
		for (const v of BOZEMAN_VOWELS) {
			expect(bass.f1[v]).toBeCloseTo(centre('bass', v), 6);
			expect(bass.f2[v]).toBeCloseTo(MITTON_FR2[v], 6); // the bass staff's scale is 1
		}
		const sop = template('soprano');
		const scale = Math.exp(BOZEMAN_VOWELS.reduce((a, v) => a + Math.log(centre('soprano', v) / centre('bass', v)), 0) / 6);
		expect(sop.f2.i).toBeCloseTo(MITTON_FR2.i * scale, 6);
	});
});

describe('the research-based values for a voice type', () => {
	const TYPES = ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass', 'not-sure', undefined];

	it('give all ten vowels both resonances, whatever the type', () => {
		for (const type of TYPES) {
			const r = researchValues(type);
			expect(VOWELS.every((v) => r.fR1[v] > 0 && r.fR2[v] > 0), String(type)).toBe(true);
		}
	});

	it('are the staff\'s own template for the six vowels Bozeman charts', () => {
		for (const type of TYPES) {
			const r = researchValues(type), t = template(standInBucket(type));
			expect(r.report.bucket, String(type)).toBe(standInBucket(type));
			for (const v of BOZEMAN_VOWELS) {
				expect(r.fR1[v]).toBeCloseTo(t.f1[v], 0);
				expect(r.fR2[v]).toBeCloseTo(t.f2[v], 0);
				expect(r.report.steps[v]).toBe('template');
			}
		}
	});

	it('are derived from that template for the other four', () => {
		const r = researchValues('bass'), bass = template('bass');
		for (const v of ['ɨ', 'ɪ', 'ʌ', 'a'] as const) {
			const expected = derive(v, bass)!;
			expect(r.fR1[v]).toBeCloseTo(expected.f1, 0);
			expect(r.fR2[v]).toBeCloseTo(expected.f2, 0);
			expect(r.report.steps[v]).toBe('derived');
		}
	});
});

describe('the four derived vowels', () => {
	// Mitton (2020), Table 5.3, the voice the ratios are fitted to.
	const f1 = { i: 296, e: 381, ɛ: 577, ɑ: 617, u: 346 }, f2 = { i: 1705, e: 1532, ɛ: 1311, ɑ: 1013, u: 804 };
	it('come within 1 percent of the values measured on that voice', () => {
		for (const [v, m1, m2] of [['ɨ', 404, 1100], ['ɪ', 393, 1600], ['ʌ', 616, 1167], ['a', 711, 1113]] as const) {
			const d = derive(v, { f1, f2 })!;
			expect(Math.abs(d.f1 - m1) / m1, `${v} fR1`).toBeLessThan(0.01);
			expect(Math.abs(d.f2 - m2) / m2, `${v} fR2`).toBeLessThan(0.01);
		}
	});
	it('are the only ones: a charted vowel gives null', () => {
		for (const v of BOZEMAN_VOWELS) expect(derive(v, { f1, f2 })).toBeNull();
	});
});
