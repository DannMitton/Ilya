/** Where a chorus takes over from the soloist: the edge of a system drawn by hand, and the song's own judgement over its systems. */
import { describe, expect, it } from 'vitest';
import { chorusStart, systemEdge, type SystemEdge } from './choir-bracket';
import type { GreyPage } from './grey-page';
import { inkLevels, staffIn, type StaffBoxLike } from './staff-geometry';
import type { PlacedStaff } from './words/underlay-band';

const W = 1400;
const H = 1200;
const SPACE = 20;
const LEFT = 150;

/** Staves with their top lines at `tops`, the thin line that joins them, and a bracket over `bracket` (first and last staff); every row moved right by `lean` a row, as a turned page is. */
function drawn(tops: number[], bracket: [number, number] | null, thin = 3, lean = 0): GreyPage {
	const data = new Uint8Array(W * H).fill(255);
	const dot = (x: number, y: number) => {
		const px = Math.round(x + lean * (y - 600));
		const py = Math.round(y - lean * (x - 700));
		for (const d of [0, 1]) if (px >= 0 && px < W && py + d >= 0 && py + d < H) data[(py + d) * W + px] = 20;
	};
	const fill = (x0: number, x1: number, y0: number, y1: number) => {
		for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) dot(x, y);
	};
	for (const top of tops) for (let k = 0; k < 5; k++) fill(LEFT, 1300, top + k * SPACE - 1, top + k * SPACE + 1);
	fill(LEFT, LEFT + thin, tops[0], tops[tops.length - 1] + 4 * SPACE);
	if (bracket) fill(LEFT - 16, LEFT - 6, tops[bracket[0]] - 5, tops[bracket[1]] + 4 * SPACE + 5);
	return { width: W, height: H, data };
}

const box = (top: number, staves = 1): StaffBoxLike => {
	const h = staves === 1 ? 4 * SPACE + 10 : 15 * SPACE;
	return { cx: 725 / W, cy: (top + (staves === 1 ? 2 * SPACE : h / 2)) / H, w: 1150 / W, h: h / H, index: 0 };
};

/** `staffIn` keeps one of a piano's two staves; here it is the upper. */
function edge(page: GreyPage, a: StaffBoxLike, b: StaffBoxLike | null): SystemEdge | null {
	const ink = inkLevels(page);
	const placed = (x: StaffBoxLike): PlacedStaff => ({ box: x, staff: staffIn(page, x.h * H > 6 * SPACE ? box(510) : x, ink)! });
	return systemEdge(page, placed(a), b && placed(b), ink);
}

const TOPS = [150, 330, 510, 690];

describe('systemEdge: what stands beside the voice at the left of a system', () => {
	it('reads the bracket round a choir’s staves as a wide stroke', () => {
		const e = edge(drawn(TOPS, [0, 3]), box(150), box(330))!;
		expect(e.pair).toBe(true);
		expect(e.stroke).toBeGreaterThan(0.4);
	});
	it('reads the thin line where the soloist stands over the bracketed choir', () => {
		const e = edge(drawn(TOPS, [1, 3]), box(150), box(330))!;
		expect(e.over).toBe(true);
		expect(e.stroke).toBeLessThan(0.3);
	});
	it('does not take the dark desk beside a photographed page for a bracket', () => {
		const page = drawn(TOPS, [1, 3]);
		for (let y = 0; y < H; y++) page.data.fill(30, y * W, y * W + 110);
		expect(edge(page, box(150), box(330))!.stroke).toBeLessThan(0.3);
	});
	it('follows the lean of a turned page', () => {
		for (const lean of [-0.03, 0.03]) {
			expect(edge(drawn(TOPS, [0, 3], 3, lean), box(150), box(330))!.stroke).toBeGreaterThan(0.4);
			expect(edge(drawn(TOPS, [1, 3], 3, lean), box(150), box(330))!.stroke).toBeLessThan(0.3);
		}
	});
	it('gives a voice over the piano no pair, and a piano no edge', () => {
		const page = drawn([150, 510, 690], null);
		expect(edge(page, box(150), box(500, 2))).toEqual({ stroke: 0.15 });
		expect(edge(page, box(500, 2), null)).toBeNull();
	});
});

const solo: SystemEdge = { stroke: 0.2 };
const over: SystemEdge = { stroke: 0.17, pair: true };
const choir: SystemEdge = { stroke: 0.45, pair: true };
const faint: SystemEdge = { stroke: 0.35, pair: true };

describe('chorusStart: the first system of a chorus that runs to the end', () => {
	it('finds it after the soloist', () => {
		expect(chorusStart([solo, solo, choir, choir])).toBe(2);
	});
	it('takes the last one, where a chorus stands before the soloist too', () => {
		expect(chorusStart([choir, solo, solo, choir])).toBe(3);
	});
	it('leaves in a chorus the soloist sings over, or comes back after', () => {
		expect(chorusStart([solo, over, over])).toBeNull();
		expect(chorusStart([solo, choir, choir, solo])).toBeNull();
		expect(chorusStart([solo, choir, over])).toBeNull();
		// Heavy print: the soloist's own line is thick, and still far thinner than the bracket under it (Rossini, Stabat Mater no. 5).
		expect(chorusStart([solo, choir, { stroke: 0.37, pair: true, over: true }])).toBeNull();
	});
	it('leaves a score that is a chorus from its first system, and one that has none', () => {
		expect(chorusStart([choir, choir])).toBeNull();
		expect(chorusStart([solo, solo])).toBeNull();
		expect(chorusStart([])).toBeNull();
	});
	it('neither starts nor ends a chorus at a system it knows nothing of', () => {
		expect(chorusStart([solo, null, choir, undefined, faint, choir, null])).toBe(2);
		expect(chorusStart([solo, faint])).toBeNull();
	});
	it('asks more of a bracket where the print’s thin lines are thick', () => {
		const thick: SystemEdge = { stroke: 0.36 };
		expect(chorusStart([thick, thick, { stroke: 0.45, pair: true }])).toBeNull();
		expect(chorusStart([thick, thick, { stroke: 0.6, pair: true }])).toBe(2);
	});
});
