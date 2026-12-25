/** QUEUE row 112: a photographed page brought to what the look for a poem was measured on. A word is a bar of ink. */
import { describe, expect, it } from 'vitest';
import { clearEdges, leanOf, unlean } from './poem-level';
import { poemBlocks } from './poem-region';

const W = 1000;
const H = 1400;
const all = { y0: 0, y1: 1 };
/** Eight lines of a poem, falling `lean` rows for each column, on paper with a desk `desk` columns and rows wide round it. */
function page(lean: number, desk: number) {
	const data = new Uint8Array(W * H).fill(250);
	for (const [k, row] of [0, 1, 2, 3, 5, 6, 7, 8].entries()) {
		for (let x = 200; x < 600 + ((k * 37) % 60); x++) {
			const top = 300 + row * 28 + Math.round(lean * (x - W / 2));
			for (let y = top; y < top + 14; y++) data[y * W + x] = 20;
		}
	}
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.min(x, y, W - 1 - x, H - 1 - y) < desk) data[y * W + x] = 60;
	return { width: W, height: H, data };
}

describe('a photographed page with a poem', () => {
	it('gives no block as it stands, and the poem once the desk is gone and the lines are level', () => {
		const photo = page(0.03, 60);
		expect(poemBlocks(photo, all)).toEqual([]);
		const clear = clearEdges(photo);
		const lean = leanOf(clear, 0, H);
		expect(lean).toBeCloseTo(0.03, 2);
		const blocks = poemBlocks(unlean(clear, lean), all);
		expect(blocks).toHaveLength(1);
		expect(blocks[0]).toMatchObject({ lines: 8, stanzas: [4] });
	});

	it('leaves a level scan as it was', () => {
		const scan = page(0, 0);
		expect(Buffer.compare(clearEdges(scan).data, scan.data)).toBe(0);
		expect(leanOf(scan, 0, H)).toBe(0);
		expect(unlean(scan, 0)).toBe(scan);
	});
});
