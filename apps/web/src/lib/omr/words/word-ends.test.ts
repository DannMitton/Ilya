import { describe, expect, it } from 'vitest';
import type { Token } from './underlay-seat';
import { between, colonsAsStops, endsWord } from './word-ends';

describe('what stands between two syllables', () => {
	it('a comma, and every other mark that ends a word, ends it, whatever hyphen follows', () => {
		for (const mark of [',', ';', ':', '!', '?', '…', '»', ')', ',-', '?.']) expect(endsWord(`рѣчь${mark}`, 'но')).toBe(true);
	});

	it('a full stop ends a word before a capital, and may be a hyphen before a small letter', () => {
		expect(between('небо.', 'Спит')).toBe('end');
		expect(between('ук.', 'лоны')).toBe('stop');
		expect(between('без', '.мя')).toBe('nothing'); // the gap's mark belongs to `before`; `joinGaps` looks for one stuck to the next syllable itself
	});

	it('a hyphen or nothing says nothing', () => {
		expect(between('ук-', 'лоны')).toBe('nothing');
		expect(between('ук', 'Лоны')).toBe('nothing');
	});

	it('a lone colon in the middle of the gap is a stop, and one close to its word stays a colon', () => {
		const row = (x0: number): Token[] => [{ text: 'Мно', x0: 0, x1: 10 }, { text: ':', x0, x1: x0 + 3 }, { text: 'го', x0: 38, x1: 48 }];
		expect(colonsAsStops(row(22)).map((t) => t.text)).toEqual(['Мно', '.', 'го']);
		expect(colonsAsStops(row(12))).toEqual(row(12));
	});
});
