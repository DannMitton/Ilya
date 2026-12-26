/** One name for a bar, whoever asks (N.204, entry 14). */
import { describe, expect, it } from 'vitest';
import { barNumberOf } from './bar-number';
import type { Measure } from './types';

const bars = (...numbers: string[]) => ({ measures: numbers.map((number, index) => ({ index, number }) as unknown as Measure) });

describe('barNumberOf', () => {
	it('gives the printed number', () => {
		expect(barNumberOf(bars('0', '1', '2a'), 0)).toBe('0');
		expect(barNumberOf(bars('0', '1', '2a'), 2)).toBe('2a');
	});
	it('gives the place where the number is blank, or the bar or the score is missing', () => {
		expect(barNumberOf(bars('', ' '), 0)).toBe('1');
		expect(barNumberOf(bars('', ' '), 1)).toBe('2');
		expect(barNumberOf(bars('1'), 4)).toBe('5');
		expect(barNumberOf(null, 2)).toBe('3');
	});
	it('finds a bar by its index, not its place in the list', () => {
		expect(barNumberOf({ measures: bars('1', '2', '3').measures.slice(1) }, 2)).toBe('3');
	});
});
