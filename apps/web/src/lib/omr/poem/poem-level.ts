/**
 * What a photograph does to the look for a poem (`poem-region.ts`), undone first (QUEUE row 112; Dann 2026-12-25, one page that holds a
 * poem and its music). The look was measured on scans: paper to the edge of the picture, lines level. In a photograph a desk frames the
 * paper, so every row holds ink from side to side, and the page leans, so its lines run into one another. `levelPage` evens the light
 * before this; here the desk is taken away and the lean is found.
 *
 * A PAGE THAT STANDS LEVEL IS NOT TURNED (`GAIN`), so the lines of a scan are found where they were. Pure.
 */
import type { GreyPage } from '../grey-page';

/** A cell this much darker than white, on a page whose light is even, is not paper. */
const DARK = 80;
/** What is taken away round the desk: the paper's own edge is a slope of greys, this share of the page's width. */
const HEM = 0.006;
/** The lean looked for: rows down for each column across, about three degrees either way. */
const MOST_LEAN = 0.05;
const STEP = 0.0025;
/** The lines must stand this much clearer on the lean than on the level. */
const GAIN = 1.15;

/** The page with everything dark that reaches its edge written white: a desk, or a scan's shadow. */
export function clearEdges(page: GreyPage): GreyPage {
	const { width, height, data } = page;
	const gone = new Uint8Array(data.length);
	const queue: number[] = [];
	const take = (i: number): void => {
		if (gone[i] || data[i] > 255 - DARK) return;
		gone[i] = 1;
		queue.push(i);
	};
	for (let x = 0; x < width; x++) [x, (height - 1) * width + x].forEach(take);
	for (let y = 0; y < height; y++) [y * width, y * width + width - 1].forEach(take);
	for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
		const x = i % width;
		if (x > 0) take(i - 1);
		if (x < width - 1) take(i + 1);
		if (i >= width) take(i - width);
		if (i < data.length - width) take(i + width);
	}
	const hem = Math.max(1, Math.round(width * HEM));
	const out = data.slice();
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!gone[y * width + x]) continue;
			for (let ny = Math.max(0, y - hem); ny <= Math.min(height - 1, y + hem); ny += hem) {
				out.fill(255, ny * width + Math.max(0, x - hem), ny * width + Math.min(width, x + hem + 1));
			}
		}
	}
	return { width, height, data: out };
}

/** How many rows a line of print between rows `y0` and `y1` falls for each column across; 0 where the lines are level. */
export function leanOf(page: GreyPage, y0: number, y1: number): number {
	const { width, data } = page;
	const xs: number[] = [];
	const ys: number[] = [];
	for (let y = y0; y < y1; y++) for (let x = 0; x < width; x++) if (data[y * width + x] < 255 - DARK) (xs.push(x - width / 2), ys.push(y - y0));
	const reach = Math.ceil(MOST_LEAN * width);
	/** Lines on this lean stand apart where the ink gathers in few rows. */
	const clear = (lean: number): number => {
		const rows = new Float64Array(y1 - y0 + 2 * reach + 1);
		xs.forEach((x, i) => rows[Math.round(ys[i] - lean * x) + reach]++);
		return rows.reduce((sum, n) => sum + n * n, 0);
	};
	let best = 0;
	let most = GAIN * clear(0);
	for (let k = -Math.round(MOST_LEAN / STEP); k <= Math.round(MOST_LEAN / STEP); k++) {
		const c = clear(k * STEP);
		if (c > most) [best, most] = [k * STEP, c];
	}
	return best;
}

/** The page with a line on this lean brought level: column x is taken `lean` rows lower for each column from the middle. */
export function unlean(page: GreyPage, lean: number): GreyPage {
	if (lean === 0) return page;
	const { width, height, data } = page;
	const out = new Uint8Array(data.length).fill(255);
	for (let x = 0; x < width; x++) {
		const down = Math.round(lean * (x - width / 2));
		for (let y = Math.max(0, -down); y < Math.min(height, height - down); y++) out[y * width + x] = data[(y + down) * width + x];
	}
	return { width, height, data: out };
}
