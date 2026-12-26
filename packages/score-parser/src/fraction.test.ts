/**
 * The one home for rhythm arithmetic (N.204, entry 11). The app held about ten
 * copies of `gcd` that disagreed at zero and on a negative number; the first two
 * tests pin the answers every caller now gets.
 */
import { describe, expect, it } from 'vitest';
import { addFrac, frac, fracCompare, gcd, mulFrac, normalizeFraction, subFrac, ZERO } from './fraction';
import { isNoteBase, NOTE_VALUES, noteLength } from './note-values';
import { feltBeatInWholes } from './tempo-seam';
import type { NoteBase } from './types';

const f = (numerator: number, denominator: number) => ({ numerator, denominator });

describe('exact fractions', () => {
	it('gcd is never 0 and never negative, so a caller can always divide by it', () => {
		expect([gcd(0, 0), gcd(0, 6), gcd(6, 0), gcd(-6, 4), gcd(6, -4)]).toEqual([1, 6, 6, 2, 2]);
	});

	it('frac keeps the sign on the numerator, writes zero one way, and reads a zero denominator as no length', () => {
		expect([frac(2, -4), frac(-2, -4), frac(0, -8), frac(3, 0)]).toEqual([f(-1, 2), f(1, 2), f(0, 1), f(0, 1)]);
	});

	it('normalizeFraction refuses what is not a fraction', () => {
		expect(() => normalizeFraction(f(1, 0))).toThrow(RangeError);
		expect(() => normalizeFraction(f(0.5, 1))).toThrow(TypeError);
	});

	it('adds, subtracts, multiplies, and compares exactly', () => {
		expect(addFrac(f(1, 3), f(1, 6))).toEqual(f(1, 2));
		expect(subFrac(f(1, 4), f(1, 4))).toEqual(ZERO);
		expect(mulFrac(f(3, 8), f(2, 3))).toEqual(f(1, 4));
		expect(fracCompare(f(1, 3), f(3, 8))).toBeLessThan(0);
	});
});

describe('note values', () => {
	it('each value is half of the one before it', () => {
		const order: NoteBase[] = ['breve', 'whole', 'half', 'quarter', 'eighth', '16th', '32nd', '64th', '128th'];
		expect(Object.keys(NOTE_VALUES)).toEqual(order);
		for (let i = 1; i < order.length; i++) expect(mulFrac(NOTE_VALUES[order[i]], f(2, 1))).toEqual(NOTE_VALUES[order[i - 1]]);
	});

	it('each dot adds half of what precedes it', () => {
		expect([0, 1, 2, 3].map((d) => noteLength('quarter', d))).toEqual([f(1, 4), f(3, 8), f(7, 16), f(15, 32)]);
	});

	it('a felt beat counts every dot (a double-dotted quarter was read as a dotted one)', () => {
		expect(feltBeatInWholes({ unit: 'quarter', dots: 2 })).toEqual(f(7, 16));
	});

	it('knows a note value from any other word', () => {
		expect([isNoteBase('16th'), isNoteBase('long'), isNoteBase(undefined)]).toEqual([true, false, false]);
	});
});
