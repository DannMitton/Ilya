import { describe, expect, it } from 'vitest';
import { sameCorrections } from './correction-record';

describe('sameCorrections', () => {
	it('does not mind the order the notes or their fields were written in', () => {
		expect(sameCorrections({ a: { dots: 1, base: 'half' }, b: { tied: 'start' } }, { b: { tied: 'start' }, a: { base: 'half', dots: 1 } })).toBe(true);
	});
	it('takes a field written as undefined for a field not there', () => {
		expect(sameCorrections({ a: { dots: 1, base: undefined } }, { a: { dots: 1 } })).toBe(true);
	});
	it('tells apart a value, a note, and a field within a field', () => {
		const time = (beats: number) => ({ a: { timeSignature: { beats, beatType: 4, through: 'next' as const } } });
		expect(sameCorrections({ a: { dots: 1 } }, { a: { dots: 2 } })).toBe(false);
		expect(sameCorrections({ a: { dots: 1 } }, {})).toBe(false);
		expect(sameCorrections(time(3), time(4))).toBe(false);
		expect(sameCorrections(time(3), time(3))).toBe(true);
	});
});
