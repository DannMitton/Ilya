/** The printed hyphens found in a row's own ink (lane 188). */
import { describe, expect, it } from 'vitest';
import { barsOf, hyphensAmong, withHyphens, type Bar } from './underlay-hyphens';
import type { WordBox } from './underlay-page';

/** A white row of ink, 60 pixels tall, with the boxes given drawn black (ends inside). */
const row = (width: number, ...ink: [number, number, number, number][]) => {
	const data = new Uint8Array(width * 60).fill(255);
	for (const [x0, x1, y0, y1] of ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) data[y * width + x] = 0;
	return { width, height: 60, data, paper: 255 };
};
const bar = (x0: number, y = 48, width = 12): Bar => ({ x0, x1: x0 + width - 1, y0: y, y1: y + 3 });
/** A word whose letters are ten pixels wide each. */
const word = (text: string, x0: number): WordBox => {
	const symbols = [...text].map((c, i) => ({ text: c, x0: x0 + i * 10, y0: 20, x1: x0 + i * 10 + 9, y1: 48 }));
	return { text, x0, y0: 20, x1: x0 + text.length * 10 - 1, y1: 48, symbols };
};
const read = (words: WordBox[], bars: Bar[]) => withHyphens(words, bars).map((w) => w.text);

describe('barsOf', () => {
	it('finds a short flat bar that has nothing above it', () => {
		expect(barsOf(row(100, [10, 25, 20, 48], [40, 51, 46, 49], [70, 85, 20, 48]))).toEqual([{ x0: 40, x1: 51, y0: 46, y1: 49 }]);
	});

	it('takes no speck, no period, no long line, and no bar under a letter', () => {
		expect(barsOf(row(200, [10, 13, 46, 49], [40, 100, 46, 49], [120, 131, 46, 49], [120, 131, 20, 22]))).toEqual([]);
	});
});

describe('hyphensAmong', () => {
	it('leaves out a dash, which stands higher than the hyphens of its row, and a line much longer than they are', () => {
		expect(hyphensAmong([bar(10), bar(60), bar(110, 38), bar(160), bar(210, 48, 26)]).map((b) => b.x0)).toEqual([10, 60, 160]);
	});
});

describe('withHyphens', () => {
	it('writes a hyphen where the reader gave nothing, and where it gave a period or a colon', () => {
		expect(read([word('пей', 0), word('те', 60)], [bar(38)])).toEqual(['пей', '-', 'те']);
		for (const mark of ['.', ':', '-']) expect(read([word('пей', 0), word(mark, 40), word('те', 60)], [bar(38)])).toEqual(['пей', '-', 'те']);
	});

	it('marks the hyphen, so that a wide one is not taken for a dash', () => {
		expect(withHyphens([word('ви', 0), word('дать', 60)], [bar(30, 48, 21)])[1]).toMatchObject({ text: '-', hyphen: true });
	});

	it('leaves a mark that ends a word alone', () => {
		for (const mark of [',', ';', '!', '?']) expect(read([word('но', 0), word(mark, 30), word('раз', 60)], [bar(28)])).toEqual(['но', mark, 'раз']);
	});

	it('writes it inside a word the reader ran together, in place of the mark it gave there', () => {
		expect(read([word('песни', 0)], [bar(27, 48, 8)])).toEqual(['пес-ни']);
		expect(read([word('пес.ни', 0)], [bar(29, 48, 10)])).toEqual(['пес-ни']);
	});

	it('puts it after a letter whose box the reader stretched over it, and ends that box at the bar', () => {
		const stretched = word('крас', 0);
		stretched.x1 = 100;
		stretched.symbols![3].x1 = 100;
		const [first, next] = withHyphens([stretched, word('ных', 70)], [bar(45)]);
		expect([first.text, next.text]).toEqual(['крас-', 'ных']);
		expect(first.symbols![3].x1).toBe(45);
		expect(first.x1).toBe(56);
	});

	it('leaves no piece without a vowel, and writes no second hyphen beside the one the reader gave', () => {
		// The bar falls a letter early: «пре|з».
		expect(read([word('през', 0), word('реньем', 60)], [bar(30, 48, 8)])).toEqual(['през-', 'реньем']);
		expect(read([word('злоб-но', 0)], [bar(30, 48, 8)])).toEqual(['злоб-но']);
	});

	it('takes the mark the reader wrote for the bar, and not a word whose box is stretched over both', () => {
		const wide = { ...word('вн', 0), x1: 75 };
		expect(read([wide, word('и', 40), word('-', 60)], [bar(60, 48, 10)])).toEqual(['вн', 'и', '-']);
	});

	it('changes nothing in a row with no bars', () => {
		const words = [word('дай', 0), word('те', 60)];
		expect(withHyphens(words, undefined)).toEqual(words);
	});
});
