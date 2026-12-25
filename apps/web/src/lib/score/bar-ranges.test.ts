/** Row 181 step 6: the banner's bars as pieces, each bar number a link (`bar-ranges.ts`). */
import { describe, expect, it } from 'vitest';
import { barPieces, barsOf } from './bar-ranges';

describe('barPieces', () => {
	it('links each bar number, a range at its first and last bar, and links nothing else', () => {
		expect(barPieces([[4, 4], [9, 12], [39, 39]], 'en').filter((p) => p.bar !== undefined).map((p) => p.bar)).toEqual([4, 9, 12, 39]);
		expect(barPieces([[9, 12]], 'fr').map((p) => [p.text, p.bar])).toEqual([['9', 9], [' à ', undefined], ['12', 12]]);
	});
});

describe('barsOf', () => {
	it('lists every bar of the ranges once, in order: the walk\'s "1 of 3"', () => {
		expect(barsOf([[4, 4], [9, 11]])).toEqual([4, 9, 10, 11]);
		expect(barsOf([[3, 5], [4, 6]])).toEqual([3, 4, 5, 6]);
		expect(barsOf([])).toEqual([]);
	});
});
