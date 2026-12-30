import { describe, expect, it } from 'vitest';
import { adultFR2, outsideAdultVoice } from './adult-range';
import { REFERENCE } from './synthesis';
import { PLACEHOLDER_PROFILE_TYPES, researchValues } from './stand-ins';
import { VOWELS, type Vowel } from './types';

/** Dann's readings on the test page, 30 December 2026: both frys of every take, [fR1, fR2]. */
const LIVE: Record<Vowel, [number, number][]> = {
	i: [[322, 1770], [305, 1761]], e: [[378, 1524], [399, 1646]], ɛ: [[507, 1388], [482, 1358]], a: [[659, 1105], [695, 1072], [675, 1069], [650, 1087], [656, 1106]],
	ɑ: [[603, 1028], [610, 1025], [601, 1029], [611, 1040]], o: [[429, 801], [429, 783]], u: [[383, 722], [380, 722]], ɨ: [[424, 1186], [415, 1122]], ɪ: [[425, 1428], [427, 1445]], ʌ: [[598, 1088], [590, 1083]],
};

describe('a fry outside any adult voice', () => {
	it("refuses both frys of Dann's false [i], whose fR1 is right", () => {
		expect(outsideAdultVoice('i', { f1: 321.3, f2: 984.6 })).toBe(true);
		expect(outsideAdultVoice('i', { f1: 336.2, f2: 975.0 })).toBe(true);
	});
	it('keeps every other reading of the same evening', () => {
		for (const v of VOWELS) for (const [f1, f2] of LIVE[v]) expect(outsideAdultVoice(v, { f1, f2 }), `${v} ${f1}/${f2}`).toBe(false);
	});
	it("keeps the thesis's values and every voice type's, whatever the singer declared", () => {
		for (const v of VOWELS) {
			expect(outsideAdultVoice(v, REFERENCE[v]), v).toBe(false);
			for (const type of PLACEHOLDER_PROFILE_TYPES) { const r = researchValues(type); expect(outsideAdultVoice(v, { f1: r.fR1[v], f2: r.fR2[v] }), `${type} ${v}`).toBe(false); }
		}
	});
	it('has limits well past the ovals, which reach 2.5 semitones each way', () => {
		for (const v of VOWELS) { const { low, high } = adultFR2(v); expect(12 * Math.log2(REFERENCE[v].f2 / low)).toBeGreaterThan(5); expect(high / researchValues('soprano').fR2[v]).toBeCloseTo(2, 5); }
		expect(Math.round(adultFR2('i').low)).toBe(1138);
	});
	it('never refuses a fry for having no second resonance, and still refuses an impossible fR1', () => {
		expect(outsideAdultVoice('i', { f1: 296 })).toBe(false);
		expect(outsideAdultVoice('i', { f1: 1400, f2: 1705 })).toBe(true);
	});
});
