import { describe, expect, it } from 'vitest';
import { combineSamples, middle } from './combine';
import type { CalibratedFormant } from './types';

const f = (f1: number, f2?: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant => ({
	f1, ...(f2 === undefined ? { f2Quality: 'absent' as const } : { f2, f2Quality: 'clear' as const }),
	confidence: 'high', reading: 'captured', source: 'measured-user', noiseFloor: 'measured', picker: 'path', ...extra
});

describe('one reading from the clear samples of a take', () => {
	it('takes the middle, not the mean', () => {
		expect(middle([300, 900, 310])).toBe(310);
		expect(middle([300, 310])).toBe(305);
		expect(combineSamples([f(300, 1700), f(360, 1710), f(302, 1200)])).toEqual({ ...f(302, 1700), samples: 3 });
	});
	it('needs two, and says how many it rests on', () => {
		expect(combineSamples([])).toBeNull();
		expect(combineSamples([f(300)])).toBeNull();
		expect(combineSamples([f(300, 1700), f(310, 1720)])).toMatchObject({ f1: 305, f2: 1710, samples: 2 });
	});
	it('refuses two that disagree by more than 15%, and keeps the middle of three whatever their spread', () => {
		expect(combineSamples([f(300), f(345)])).not.toBeNull();
		expect(combineSamples([f(300), f(360)])).toBeNull();
		expect(combineSamples([f(300), f(360), f(420)])?.f1).toBe(360);
	});
	it('reads fR2 from the samples that have it, and is only as sure of it as the middle sample', () => {
		const none = combineSamples([f(300), f(301), f(302)])!;
		expect([none.f2, none.f2Quality]).toEqual([undefined, 'absent']);
		const one = combineSamples([f(300, 1700), f(301), f(302)])!;
		expect([one.f2, one.f2Quality]).toEqual([1700, 'marginal']);
		// the first sample's own fR2 never leaks through when it is the one that lacks it
		const two = combineSamples([f(300), f(301, 1700), f(302, 1710)])!;
		expect([two.f2, two.f2Quality]).toEqual([1705, 'clear']);
	});
	it('takes the middle grade of three and the lower of two, and carries an unmeasured room', () => {
		expect(combineSamples([f(300, 1, { confidence: 'medium' }), f(300, 1), f(300, 1)])!.confidence).toBe('high');
		expect(combineSamples([f(300, 1, { confidence: 'medium' }), f(300, 1)])!.confidence).toBe('medium');
		expect(combineSamples([f(300, 1), f(300, 1, { noiseFloor: 'unmeasured' })])!.noiseFloor).toBe('unmeasured');
	});
});
