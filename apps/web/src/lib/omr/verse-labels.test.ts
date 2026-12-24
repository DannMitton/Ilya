/** The label at the head of a written-out verse, and the bracketed line that ends one. The texts are the reader's on Nightingale page 4 and Derviz page 3 (2026-12-24). */
import { describe, expect, it } from 'vitest';
import type { KeptSystem } from './kept-bands';
import type { RowLayout, WordBox } from './underlay-page';
import { isSetApart, marginOf, verseLabel } from './verse-labels';

describe('verseLabel', () => {
	it('reads a label with one letter wrong, and its number where the reader gave one', () => {
		expect(verseLabel('Купа ѣ\nиѣ. -')).toEqual({ verse: null });
		expect(verseLabel('Кунл.2. -\nрег» 2. "')).toEqual({ verse: 2 });
		expect(verseLabel('Кунл.ѣ.\nкекѣ З. ;')).toEqual({ verse: null });
		expect(verseLabel('3-й Куплетъ.')).toEqual({ verse: 3 });
	});

	it('reads no label in a bare margin, an instrument, a tempo, or a scrap', () => {
		for (const text of ['', '.', 'СПалпѣ.', 'Ріалпо.\nА»', 'CANTO.', 'Пѣніе.', 'Голосъ', 'куда']) expect(verseLabel(text)).toBeNull();
	});
});

describe('isSetApart', () => {
	const row: RowLayout = { id: 0, transform: { scale: 1, pad: 0, angle: 0, width: 4000, height: 40 }, offsetX: 0, offsetY: 0 };
	const words = (...at: [string, number][]): WordBox[] => at.map(([text, x0]) => ({ text, x0, x1: x0 + 60, y0: 0, y1: 30 }));

	it('knows a bracketed line at the right, whatever its words, and past a speck at the left', () => {
		expect(isSetApart(row, words(['-', 800], ['(Еебѳоби', 3000], ['ше', 3200], ['Ечо', 3300], [')', 3440]), 2000)).toBe(true);
		expect(isSetApart(row, words(['ергаби', 3100], ['аоте', 3200], [')', 3440]), 2000)).toBe(true);
	});

	it('does not take a line of underlay with a bracket in it, nor a line at the right with none', () => {
		expect(isSetApart(row, words(['йей', 760], ['х(ойёс', 2500], ['тес', 3300]), 2000)).toBe(false);
		expect(isSetApart(row, words(['слезахъ', 3000]), 2000)).toBe(false);
		expect(isSetApart(row, words([')', 3000]), 2000)).toBe(false);
	});
});

describe('marginOf', () => {
	const system = (y0: number): KeptSystem => ({ page: 1, system: 1, bars: [1, 4], why: null, band: { x0: 0, x1: 1, y0, y1: y0 + 0.02, space: 0.004 } });
	const staves = [0.2, 0.3].map((cy, index) => ({ cx: 0.5, cy, w: 0.6, h: 0.02, index }));

	it('is left of the staff over the band', () => {
		const m = marginOf(system(0.32), staves)!;
		expect(m.x0).toBe(0);
		expect([m.x1, m.y0, m.y1].map((n) => +n.toFixed(3))).toEqual([0.2, 0.28, 0.32]);
	});

	it('is nothing where no staff stands over the band', () => {
		expect(marginOf(system(0.1), staves)).toBeNull();
	});
});
