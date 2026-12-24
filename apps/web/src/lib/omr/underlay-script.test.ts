/** QUEUE row 227: a German row read back in Cyrillic letters is told by how unsure the reader was. The numbers are Nightingale page 4's (2026-12-24). */
import { describe, expect, it } from 'vitest';
import { cyrillicRows, rowConfidence } from './underlay-script';
import type { WordBox } from './underlay-page';

const row = (conf: number | undefined, ...words: string[]): WordBox[] => words.map((text, i) => ({ text, x0: i * 10, x1: i * 10 + 8, y0: 0, y1: 10, ...(conf === undefined ? {} : { conf }) }));

describe('cyrillicRows', () => {
	it('leaves the German row out, over the Russian or under it', () => {
		const russian = row(73, 'мой', 'соловей');
		const german = row(4, 'Ѵіеуе', 'уйѣде');
		expect(cyrillicRows([russian, german])).toEqual([true, false]);
		expect(cyrillicRows([german, russian])).toEqual([false, true]);
	});

	it('keeps two Russian verses, one read less surely than the other', () => {
		expect(cyrillicRows([row(60, 'слезы'), row(85, 'тоска')])).toEqual([true, true]);
	});

	it('leaves out a German row that stands alone, the Russian one cut away', () => {
		expect(cyrillicRows([row(10, 'Рталте', 'іел')])).toEqual([false]);
	});

	it('says nothing against a row the reader gave no confidence for', () => {
		expect(cyrillicRows([row(undefined, 'мой'), []])).toEqual([true, true]);
	});

	it('weighs words by their letters, and marks by nothing', () => {
		expect(rowConfidence([...row(90, 'соловей'), ...row(20, 'о'), ...row(1, '—')])).toBeCloseTo((90 * 7 + 20) / 8);
	});
});
