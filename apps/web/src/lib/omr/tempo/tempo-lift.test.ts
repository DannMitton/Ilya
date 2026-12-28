/** Words lifted off a drawn page: strokes for letters, and a staff. */
import { describe, expect, it } from 'vitest';
import type { GreyPage } from '../grey-page';
import { liftWords, type LiftedRow, type PageStaves } from './tempo-lift';

const SP = 16;
const blank = (): GreyPage => ({ width: 600, height: 400, data: new Uint8Array(600 * 400).fill(255) });
function ink(g: GreyPage, x: number, y: number, w: number, h: number) {
	for (let yy = y; yy < y + h; yy++) g.data.fill(0, yy * g.width + x, yy * g.width + x + w);
}
/** A word of strokes 6 wide and 14 high, 10 apart, its foot at `foot(x)`. */
function word(g: GreyPage, x: number, foot: (x: number) => number, letters: number) {
	for (let i = 0; i < letters; i++) ink(g, x + 10 * i, Math.round(foot(x + 10 * i)) - 14, 6, 14);
}
const staff = (g: GreyPage, top: number) => [0, 1, 2, 3, 4].forEach((k) => ink(g, 20, top + k * SP, 560, 2));
/** How much of the page's ink a row takes for its own. */
const inkIn = (g: GreyPage, r: LiftedRow) => r.mine.reduce((n, own, i) => n + (own && g.data[(r.y + Math.floor(i / r.width)) * g.width + r.x + (i % r.width)] === 0 ? 1 : 0), 0);
const on: PageStaves = { staves: [{ top: 200, bottom: 264 }], space: SP, slope: 0 };

describe('the words lifted', () => {
	it('lifts a word over the staff, and nothing of the staff or what stands on it', () => {
		const g = blank();
		staff(g, 200);
		word(g, 100, () => 160, 5);
		word(g, 300, () => 240, 5);
		const rows = liftWords(g, on);
		expect(rows).toHaveLength(1);
		expect(rows[0].x).toBe(98);
		expect(rows[0].x + rows[0].width).toBeGreaterThanOrEqual(146);
		expect(rows[0].y).toBeLessThan(146);
		expect(inkIn(g, rows[0])).toBe(5 * 6 * 14);
	});

	it('leaves out what crosses a word: a slur over it does not come with it', () => {
		const g = blank();
		word(g, 100, () => 160, 5);
		ink(g, 60, 150 - 14, 200, 2);
		ink(g, 60, 136, 2, 60);
		const [row] = liftWords(g, on);
		expect(inkIn(g, row)).toBe(5 * 6 * 14);
	});

	it('keeps the full stop, which tells « rit. » from a sung syllable', () => {
		const g = blank();
		word(g, 100, () => 160, 3);
		ink(g, 132, 156, 4, 4);
		const [row] = liftWords(g, on);
		expect(inkIn(g, row)).toBe(3 * 6 * 14 + 16);
	});

	it('parts two words that stand well apart, and two lines', () => {
		const g = blank();
		word(g, 100, () => 160, 4);
		word(g, 300, () => 160, 4);
		word(g, 100, () => 120, 4);
		expect(liftWords(g, on)).toHaveLength(3);
	});

	it('follows a page that tilts', () => {
		const g = blank();
		word(g, 100, (x) => 100 + 0.1 * x, 12);
		expect(liftWords(g, { ...on, slope: 0.1 })).toHaveLength(1);
	});

	it('finds ink in shadow as on paper', () => {
		const g = blank();
		for (let i = 0; i < g.data.length; i++) g.data[i] = i % g.width < 300 ? 110 : 255;
		for (let i = 0; i < 5; i++) for (let y = 146; y < 160; y++) g.data.fill(20, y * g.width + 100 + 10 * i, y * g.width + 106 + 10 * i);
		expect(liftWords(g, on).some((r) => r.x === 98)).toBe(true);
	});
});
