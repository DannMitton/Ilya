import { describe, expect, it } from 'vitest';
import type { PrintedWord } from '../reader/printed-words';
import { rowsFromPrint } from './printed-rows';
import { framePoint, unframePoint, type FrameTransform } from './underlay-frame';
import type { RowLayout, WordBox } from './underlay-page';

/** A row 600 by 40 px of the page, from (100, 200), framed at twice its size. */
const row = (id: number, offsetY = 200): RowLayout => ({ id, transform: { scale: 2, pad: 16, angle: 0, width: 600, height: 40 }, offsetX: 100, offsetY });
const print = (text: string, x0: number, x1: number, y = 220): PrintedWord => ({ text, x0, x1, y });
/** What the reader gives, at page x, in the framed row's pixels. */
const box = (text: string, x0: number, x1: number, symbols?: [string, number, number][]): WordBox => {
	const at = (x: number) => (x - 100) * 2 + 16;
	return { text, x0: at(x0), x1: at(x1), y0: 20, y1: 60, ...(symbols ? { symbols: symbols.map(([t, a, b]) => ({ text: t, x0: at(a), x1: at(b), y0: 20, y1: 60 })) } : {}) };
};
const texts = (rows: WordBox[][]) => rows.map((r) => r.map((w) => w.text));

describe('framePoint', () => {
	it('is unframePoint the other way, turned rows included', () => {
		const t: FrameTransform = { scale: 1.7, pad: 16, angle: 1.3, width: 600, height: 40 };
		const p = framePoint(t, 123, 17);
		const back = unframePoint(t, p.x, p.y);
		expect(back.x).toBeCloseTo(123, 6);
		expect(back.y).toBeCloseTo(17, 6);
	});
});

describe('rowsFromPrint', () => {
	it('takes the letters from the print, and the hyphens from the reader', () => {
		const words = [print('Гру', 150, 180), print('зи', 220, 240), print('и', 270, 280)];
		const reads = [[box('І', 150, 156), box('ру', 160, 180), box('-', 195, 203), box('зи-и', 220, 280, [['з', 220, 229], ['и', 231, 240], ['-', 250, 257], ['и', 270, 280]])]];
		const [out] = rowsFromPrint([row(0)], reads, words);
		expect(out.map((w) => w.text)).toEqual(['Гру', '-', 'зи', '-', 'и']);
		expect(out[0].x0).toBe(116);
		expect(out[0].symbols!.map((s) => s.text)).toEqual(['Г', 'р', 'у']);
	});

	it('keeps a hyphen from inside a word narrow, so that it does not pass for a long dash', () => {
		const reads = [[box('чаль-', 150, 230, [['ч', 150, 165], ['ь', 180, 190], ['-', 200, 230]]), box('ной', 240, 270)]];
		const [out] = rowsFromPrint([row(0)], reads, [print('чаль', 150, 190), print('ной', 240, 270)]);
		expect(out.map((w) => w.text)).toEqual(['чаль', '-', 'ной']);
		expect(out[1].x1 - out[1].x0).toBe(2);
		expect((out[1].x0 + out[1].x1) / 2).toBe(box('', 215, 215).x0);
	});

	it('takes no hyphen from the head of the line that carries a syllable on', () => {
		const reads = [[box('не—', 150, 200, [['н', 150, 160], ['е', 162, 172], ['—', 190, 200]]), box('—', 205, 400), box('дру', 450, 480)]];
		expect(texts(rowsFromPrint([row(0)], reads, [print('не', 150, 172), print('дру', 450, 480)]))).toEqual([['не', '—', 'дру']]);
	});

	it('mends a row the reader could not read, where the page as a whole agrees', () => {
		const words = [print('напоминают', 150, 300), print('но', 150, 170, 420), print('ты', 200, 220, 420)];
		expect(texts(rowsFromPrint([row(0), row(1, 400)], [[box('напоминают', 150, 300)], [box('яъ', 150, 170), box('яъ', 200, 220)]], words))).toEqual([['напоминают'], ['но', 'ты']]);
	});

	it('keeps the reader\'s words where the text says something else: letters kept under other letters\' codes', () => {
		const reads = [[box('напоминают', 150, 300)]];
		expect(rowsFromPrint([row(0)], reads, [print('щжръцэгйшб', 150, 300)])).toEqual(reads);
	});

	it('leaves a scan as the reader gave it', () => {
		const reads = [[box('мир', 150, 200)]];
		expect(rowsFromPrint([row(0)], reads, [])).toEqual(reads);
	});
});
