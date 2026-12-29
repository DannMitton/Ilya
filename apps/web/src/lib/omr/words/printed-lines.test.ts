/** The long lines of a row of words, on crops drawn by hand. */
import { describe, expect, it } from 'vitest';
import { lineBetween, printedLines } from './printed-lines';

const S = 20;
type Box = readonly [x0: number, x1: number, y0: number, y1: number];
/** A white crop, 300 by 60, with each box inked, both ends in. */
function row(...boxes: Box[]) {
	const [width, height] = [300, 60];
	const data = new Uint8Array(width * height).fill(255);
	for (const [x0, x1, y0, y1] of boxes) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) data[y * width + x] = 0;
	return { width, height, data, paper: 255 };
}

describe('printedLines', () => {
	it('finds a line that sustains a vowel, and no hyphen', () => {
		expect(printedLines(row([100, 160, 40, 42], [200, 222, 40, 42]), S)).toEqual([[100, 161]]);
	});

	it('finds one that slopes by a few pixels, or that a worn plate broke', () => {
		expect(printedLines(row([100, 145, 40, 42], [140, 190, 41, 43]), S)).toEqual([[100, 191]]);
		expect(printedLines(row([100, 130, 40, 42], [133, 160, 40, 42]), S)).toEqual([[100, 161]]);
	});

	it('takes neither a beam nor the level strokes of letters that touch for one', () => {
		expect(printedLines(row([100, 160, 30, 40]), S)).toEqual([]);
		// Three letters joined at their feet, and three at their heads.
		const stems: Box[] = [100, 110, 120, 130, 140, 150].map((x) => [x, x + 4, 22, 42]);
		expect(printedLines(row([98, 156, 41, 42], ...stems), S)).toEqual([]);
		expect(printedLines(row([98, 156, 22, 23], ...stems), S)).toEqual([]);
	});

	it('takes none of the piano\'s ledger lines, a staff space apart, with a head on the last', () => {
		expect(printedLines(row([100, 140, 25, 26], [100, 140, 45, 46], [108, 130, 16, 34]), S)).toEqual([]);
	});

	it('takes none that the crop cuts off, as it cuts a beam', () => {
		expect(printedLines(row([100, 160, 0, 3]), S)).toEqual([]);
	});
});

describe('lineBetween', () => {
	it('is true where the line stands between the two, and false where it passes under their letters', () => {
		expect(lineBetween([[100, 160]], 95, 170, 5)).toBe(true);
		expect(lineBetween([[100, 160]], 104, 170, 5)).toBe(true);
		expect(lineBetween([[60, 160]], 95, 170, 5)).toBe(false);
	});
});
