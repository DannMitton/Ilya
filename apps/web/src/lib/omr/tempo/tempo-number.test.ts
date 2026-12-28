/** The metronome mark beside a heading (N.178): drawn here in shapes, since no score's picture is kept in the repository. */
import { describe, expect, it } from 'vitest';
import type { GreyPage } from '../grey-page';
import { agreedNumber, numberBeside, numberShape, NUMBER_SPACE as SP } from './tempo-number';

const W = 420;
const H = 130;
type Paint = (x: number, y: number, w: number, h: number, grey?: number) => void;

function strip(draw: (box: Paint) => void): GreyPage {
	const data = new Uint8Array(W * H).fill(255);
	draw((x, y, w, h, grey = 0) => {
		for (let yy = y; yy < y + h; yy++) data.fill(grey, yy * W + x, yy * W + x + w);
	});
	return { width: W, height: H, data };
}
const FOOT = 110;
const note = (box: Paint, kind: 'half' | 'quarter' | 'eighth' | 'sixteenth' = 'quarter', x = 100) => {
	box(x, FOOT - 22, 28, 22);
	box(x + 26, FOOT - 76, 3, 76);
	if (kind === 'half') box(x + 6, FOOT - 16, 15, 11, 255);
	if (kind === 'eighth' || kind === 'sixteenth') box(x + 28, FOOT - 74, 14, 8);
	if (kind === 'sixteenth') box(x + 28, FOOT - 56, 14, 8);
};
const equals = (box: Paint, x = 150) => (box(x, FOOT - 20, 20, 4), box(x, FOOT - 8, 20, 4));
const figures = (box: Paint, n: number, x = 190) => {
	for (let i = 0; i < n; i++) box(x + i * 28, FOOT - 32, 18, 32);
};
const shape = (draw: (box: Paint) => void) => {
	const s = numberShape(strip(draw));
	return s && s !== 'unplain' ? `${s.note.unit}${s.note.dots ? '.' : ''} ${s.count}` : s;
};

describe('numberShape', () => {
	it('tells the note by its shape and counts the figures', () => {
		expect(shape((b) => (note(b), equals(b), figures(b, 3)))).toBe('quarter 3');
		expect(shape((b) => (note(b, 'half'), equals(b), figures(b, 2)))).toBe('half 2');
		expect(shape((b) => (note(b, 'eighth'), equals(b), figures(b, 2)))).toBe('eighth 2');
		expect(shape((b) => (note(b), b(136, FOOT - 14, 6, 6), equals(b), figures(b, 2)))).toBe('quarter. 2');
	});

	it('cuts out the figures alone', () => {
		const s = numberShape(strip((b) => (note(b), equals(b), figures(b, 2), b(250, FOOT - 6, 5, 5))));
		expect(s).toMatchObject({ x: 190, y: FOOT - 32, width: 46, height: 32 });
	});

	it('says that a mark stands there where a part of it is not plain', () => {
		expect(shape((b) => (note(b, 'sixteenth'), equals(b), figures(b, 2)))).toBe('unplain');
		expect(shape((b) => (note(b), equals(b)))).toBe('unplain');
		// « 66–72 »
		expect(shape((b) => (note(b), equals(b), figures(b, 2), b(246, FOOT - 18, 16, 4), figures(b, 2, 270)))).toBe('unplain');
	});

	it('finds none where there is none', () => {
		expect(shape((b) => figures(b, 3))).toBeNull();
		// A bracket is no note.
		expect(shape((b) => (b(120, FOOT - 60, 4, 70), equals(b), figures(b, 2)))).toBeNull();
	});
});

describe('agreedNumber', () => {
	it('takes a number that three looks give and none contradicts', () => {
		expect(agreedNumber(['108', '108', '108', '108'], 3)).toBe(108);
		expect(agreedNumber(['84', '4', '84', '84'], 2)).toBe(84);
	});
	it('takes none otherwise', () => {
		expect(agreedNumber(['52', '32', '52', '52'], 2)).toBeNull();
		expect(agreedNumber(['84', '4', '', '84'], 2)).toBeNull();
		expect(agreedNumber(['10', '10', '10', '10'], 3)).toBeNull();
		expect(agreedNumber(['12', '12', '12', '12'], 2)).toBeNull();
	});
});

describe('numberBeside', () => {
	const word = (text: string, x0: number, conf = 90, y1 = 120) => ({ text, conf, x0, x1: x0 + 10 * text.length, y0: 100, y1 });
	const mark = { x0: 0, x1: 100, y0: 100, y1: 120 };
	it('sees the figures or « M.M. » on the heading’s line', () => {
		expect(numberBeside([word('Andante', 0), word('72)', 150)], mark, SP)).toBe(true);
		expect(numberBeside([word('M.M.', 120)], mark, SP)).toBe(true);
	});
	it('leaves a figure far off, on another line, or barely read', () => {
		expect(numberBeside([word('72', 900)], mark, SP)).toBe(false);
		expect(numberBeside([word('72', 150, 90, 300)], mark, SP)).toBe(false);
		expect(numberBeside([word('72', 150, 10)], mark, SP)).toBe(false);
	});
});
