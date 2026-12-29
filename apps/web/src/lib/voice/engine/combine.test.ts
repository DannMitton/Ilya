import { describe, expect, it } from 'vitest';
import { combineFrys } from './combine';
import type { CalibratedFormant } from './types';

const f = (f1: number, f2?: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant => ({
	f1, ...(f2 === undefined ? { f2Quality: 'absent' as const } : { f2, f2Quality: 'clear' as const }),
	confidence: 'high', reading: 'captured', source: 'measured-user', noiseFloor: 'measured', picker: 'path', ...extra
});
const at = (...f1s: number[]) => {
	const [a, b, c] = f1s.map((x) => f(x, 1700));
	return combineFrys([a, b], c);
};

describe('two frys', () => {
	it('are averaged, fR1 and fR2 each for itself', () => {
		expect(combineFrys([f(300, 1700), f(310, 1720)])).toEqual({ ...f(305, 1710), samples: 2 });
	});
	it('are uncertain from just over 12% apart on fR1, and their average stands', () => {
		expect(at(94.01, 105.99).uncertain).toBeUndefined();
		expect(at(93.99, 106.01)).toMatchObject({ f1: 100, uncertain: true, samples: 2 });
		expect(at(106.01, 93.99).uncertain).toBe(true);
	});
	it('ask nothing of fR2: no limit for it has been tested', () => {
		expect(combineFrys([f(300, 1200), f(300, 1700)]).uncertain).toBeUndefined();
	});
});

describe('the third fry', () => {
	it('settles two that stood apart: the odd one is left out, wherever it lies and whichever came first', () => {
		expect(at(300, 400, 304)).toMatchObject({ f1: 302, samples: 2 });
		expect(at(400, 300, 396)).toMatchObject({ f1: 398, samples: 2 });
		expect(at(300, 400, 304).uncertain).toBeUndefined();
	});
	it('that lands between them still leaves one out: the two that agree most closely are averaged (Dann 2026-12-26 07:30 UTC)', () => {
		expect(at(300, 342, 325)).toMatchObject({ f1: 333.5, samples: 2 });
	});
	it('that settles nothing leaves the average of the closest two, still uncertain', () => {
		expect(at(300, 500, 380)).toMatchObject({ f1: 340, samples: 2, uncertain: true });
	});
});

describe('what the reading carries', () => {
	it('reads fR2 from the frys that have it, and never leaks one the first fry had alone as clear', () => {
		expect(combineFrys([f(300), f(301)])).toMatchObject({ f2Quality: 'absent' });
		expect('f2' in combineFrys([f(300), f(301)])).toBe(false);
		expect(combineFrys([f(300, 1700), f(301)])).toMatchObject({ f2: 1700, f2Quality: 'marginal' });
		expect(combineFrys([f(300), f(301, 1710)])).toMatchObject({ f2: 1710, f2Quality: 'marginal' });
	});
	it('is as sure as its least sure fry, and carries an unmeasured room', () => {
		expect(combineFrys([f(300, 1, { confidence: 'medium' }), f(300, 1)]).confidence).toBe('medium');
		expect(combineFrys([f(300, 1), f(300, 1, { noiseFloor: 'unmeasured' })]).noiseFloor).toBe('unmeasured');
	});
	it('takes nothing from the fry that is left out', () => {
		expect(combineFrys([f(300, 1700), f(400, 900, { confidence: 'low' })], f(302, 1710))).toMatchObject({ f2: 1705, confidence: 'high' });
	});
});
