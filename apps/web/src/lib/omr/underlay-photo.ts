/**
 * What a photograph does to a page that a scan does not, undone before the words are cut (lane 188, 2026-12-24).
 *
 * The underlay's rules were measured on scans: flat paper of one tone, filling the image, its staves level. A photograph of
 * a book breaks each of the three, and each broke the words:
 *
 * 1. THE PAPER IS NOT THE COMMONEST GREY. `paperTone` is the page's most frequent grey. A dark desk around the book can hold more pixels of one grey than the paper does,
 *    and the ink level then falls below every staff line (`inkLevels`): no staff is found, and no word is read. On Dann's iPhone page (IMG_6858) the commonest grey is 14.
 * 2. THE LIGHT IS UNEVEN. The page is bright under the lamp and dim at the gutter, so one ink level cannot serve it all.
 *    `levelPage` divides each pixel by the paper's own tone around it, which answers 1 and 2 together.
 * 3. THE STAVES TILT AND BEND. A row of words follows its staff. A band cut square to the image holds a row that climbs
 *    by more than its own height, so `cutRows` finds no gap between the words and the slurs under them. `bandAlongStaff`
 *    cuts the band along the staff's own line, and only across the staff's width, so the desk is not in it.
 *
 * A PAGE THAT NEEDS NONE OF IT IS NOT TOUCHED: `levelPage` hands back the page it was given where the paper is even
 * (`EVEN`), and `staffDrift` answers null where the staff is level (`LEVEL_SPACES`), so a clean scan reads as it did.
 *
 * Lengths are in staff spaces or shares of the page, never in fixed pixels. Pure.
 */
import { paperTone, type GreyPage } from './grey-page';
import { type Staff, type StaffBoxLike } from './metre-windows';

/** The page is judged in tiles, this many across its width. */
export const TILES = 40;
/** A tile's paper is the grey at this share of its pixels, darkest first: above the ink even in a tile crowded with notes. */
const PAPER_SHARE = 0.85;
/** A tile whose tone is under this share of the music's own paper is not paper (a desk, a shadow, a keyboard). */
const NOT_PAPER = 0.5;
/** What is this share of the paper's own tone, or brighter, is written white: the paper's grain and the camera's noise are not ink. */
const WHITE = 0.88;
/** The page is even where the paper of its middle nine tenths of music tiles spans at most this many greys. */
export const EVEN = 24;
/** A staff whose line drifts less than this many staff spaces from end to end is level. */
export const LEVEL_SPACES = 0.35;
/** The band runs this many staff spaces past each end of the staff. */
export const BESIDE = 2;

const at = (sorted: readonly number[], share: number): number => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(share * (sorted.length - 1))))];

/**
 * The page with its paper brought to one white, or the page itself where it is even already. `staves` are homr's boxes:
 * the tiles inside the rectangle that holds them all say what the paper is.
 */
export function levelPage(page: GreyPage, staves: readonly StaffBoxLike[]): GreyPage {
	const { width, height, data } = page;
	if (staves.length === 0 || width === 0 || height === 0) return page;
	const size = Math.max(8, Math.round(width / TILES));
	const across = Math.ceil(width / size);
	const down = Math.ceil(height / size);
	const tone = new Float32Array(across * down);
	const bins = new Uint32Array(256);
	for (let ty = 0; ty < down; ty++) {
		for (let tx = 0; tx < across; tx++) {
			bins.fill(0);
			const xEnd = Math.min(width, (tx + 1) * size);
			const yEnd = Math.min(height, (ty + 1) * size);
			for (let y = ty * size; y < yEnd; y++) for (let x = tx * size; x < xEnd; x++) bins[data[y * width + x]]++;
			let left = PAPER_SHARE * (xEnd - tx * size) * (yEnd - ty * size);
			let g = 0;
			while (g < 255 && (left -= bins[g]) > 0) g++;
			tone[ty * across + tx] = g;
		}
	}
	const x0 = Math.min(...staves.map((s) => s.cx - s.w / 2)) * width;
	const x1 = Math.max(...staves.map((s) => s.cx + s.w / 2)) * width;
	const y0 = Math.min(...staves.map((s) => s.cy - s.h / 2)) * height;
	const y1 = Math.max(...staves.map((s) => s.cy + s.h / 2)) * height;
	const music: number[] = [];
	for (let ty = 0; ty < down; ty++) {
		for (let tx = 0; tx < across; tx++) {
			const cx = (tx + 0.5) * size;
			const cy = (ty + 0.5) * size;
			if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) music.push(tone[ty * across + tx]);
		}
	}
	if (music.length === 0) return page;
	music.sort((a, b) => a - b);
	const usual = at(music, 0.5);
	if (usual === 0) return page;
	const spread = at(music, 0.95) - at(music, 0.05);
	if (spread <= EVEN && Math.abs(paperTone(data) - usual) <= EVEN) return page;
	// A tile that is not paper takes the music's usual tone, so what is dark there stays dark; a tile crowded with ink takes its brightest neighbour's.
	const paper = new Float32Array(tone.length);
	for (let ty = 0; ty < down; ty++) {
		for (let tx = 0; tx < across; tx++) {
			let best = 0;
			for (let ny = Math.max(0, ty - 1); ny <= Math.min(down - 1, ty + 1); ny++) {
				for (let nx = Math.max(0, tx - 1); nx <= Math.min(across - 1, tx + 1); nx++) best = Math.max(best, tone[ny * across + nx]);
			}
			paper[ty * across + tx] = best < NOT_PAPER * usual ? usual : best;
		}
	}
	const out = new Uint8Array(data.length);
	for (let y = 0; y < height; y++) {
		const fy = Math.min(down - 1, Math.max(0, y / size - 0.5));
		const ty = Math.min(down - 1, Math.floor(fy));
		const ny = Math.min(down - 1, ty + 1);
		const wy = fy - ty;
		for (let x = 0; x < width; x++) {
			const fx = Math.min(across - 1, Math.max(0, x / size - 0.5));
			const tx = Math.floor(fx);
			const nx = Math.min(across - 1, tx + 1);
			const wx = fx - tx;
			const p =
				(paper[ty * across + tx] * (1 - wx) + paper[ty * across + nx] * wx) * (1 - wy) +
				(paper[ny * across + tx] * (1 - wx) + paper[ny * across + nx] * wx) * wy;
			const v = (data[y * width + x] * 255) / (p * WHITE);
			out[y * width + x] = v >= 255 ? 255 : Math.round(v);
		}
	}
	return { width, height, data: out };
}

/** Least squares for a cubic in `u`, by Gaussian elimination on the normal equations; null where they have no single answer. */
function cubic(us: readonly number[], vs: readonly number[]): number[] | null {
	const n = 4;
	const m = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0));
	us.forEach((u, i) => {
		const p = [1, u, u * u, u * u * u];
		for (let r = 0; r < n; r++) {
			for (let c = 0; c < n; c++) m[r][c] += p[r] * p[c];
			m[r][n] += p[r] * vs[i];
		}
	});
	for (let c = 0; c < n; c++) {
		let pivot = c;
		for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
		if (Math.abs(m[pivot][c]) < 1e-9) return null;
		[m[c], m[pivot]] = [m[pivot], m[c]];
		for (let r = 0; r < n; r++) {
			if (r === c) continue;
			const k = m[r][c] / m[c][c];
			for (let j = c; j <= n; j++) m[r][j] -= k * m[c][j];
		}
	}
	return m.map((row, i) => row[n] / row[i]);
}

/**
 * How far the staff's line stands below its height at the staff's centre, at each column: a smooth curve through the
 * staff's samples, held at its ends' values beyond them. Null where the staff is level, or has too few samples to say.
 */
export function staffDrift(staff: Staff): ((x: number) => number) | null {
	const { xs, ls, space } = staff;
	if (xs.length < 8) return null;
	const mid = (staff.x0 + staff.x1) / 2;
	const half = Math.max(1, (xs[xs.length - 1] - xs[0]) / 2);
	const fit = cubic(xs.map((x) => (x - mid) / half), ls.map((l) => (l[0] + l[1] + l[2] + l[3] + l[4]) / 5));
	if (!fit) return null;
	const y = (x: number) => {
		const u = (Math.min(staff.x1, Math.max(staff.x0, x)) - mid) / half;
		return fit[0] + u * (fit[1] + u * (fit[2] + u * fit[3]));
	};
	const drift = (x: number) => y(x) - y(mid);
	let low = 0;
	let high = 0;
	for (const x of xs) {
		low = Math.min(low, drift(x));
		high = Math.max(high, drift(x));
	}
	return high - low < LEVEL_SPACES * space ? null : drift;
}

/** A band cut from the page: its pixels, and the page column its first column is. */
export interface CutBand {
	width: number;
	height: number;
	data: Uint8Array;
	x0: number;
}

/**
 * The band `y0` to `y1` (its rows at the staff's centre) cut along the staff: column x is taken `drift(x)` lower, between
 * two rows where that is not whole, so a word stands on one row from end to end. Only y is moved, so a box read in the band is at its own column on the page.
 */
export function bandAlongStaff(page: GreyPage, drift: ((x: number) => number) | null, x0: number, x1: number, y0: number, y1: number): CutBand {
	const width = x1 - x0;
	const height = y1 - y0;
	const data = new Uint8Array(width * height);
	for (let x = 0; x < width; x++) {
		const d = drift ? drift(x0 + x) : 0;
		const whole = Math.floor(d);
		const part = d - whole;
		for (let y = 0; y < height; y++) {
			const a = Math.min(page.height - 1, Math.max(0, y0 + y + whole));
			const b = Math.min(page.height - 1, a + 1);
			data[y * width + x] = Math.round(page.data[a * page.width + x0 + x] * (1 - part) + page.data[b * page.width + x0 + x] * part);
		}
	}
	return { width, height, data, x0 };
}

/** The columns a photograph's band is read across: the staff's own, and `BESIDE` spaces past each end. */
export function columnsOf(staff: Staff, width: number): [number, number] {
	return [Math.max(0, Math.floor(staff.x0 - BESIDE * staff.space)), Math.min(width, Math.ceil(staff.x1 + BESIDE * staff.space))];
}
