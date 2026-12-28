/**
 * The words of a page that stand off its staves, each lifted out as an object of its own (N.178; Dann 2026-12-28: small print is not to be
 * redrawn and softened with the page, but known for what it is and seated on the score).
 *
 * A whole page read at once loses a small « rit. » between the staves of the piano: the staff lines, the slurs, and the notes round it are
 * read with it. So the ink is taken apart into its connected pieces, every piece on a staff or too large for a letter is left, and what
 * remains is gathered into rows of letters along a line of print. Each row is one small picture with nothing else in it, whatever crosses
 * it on the page. What a row says is the reader's to answer and the closed list's to judge (`tempo-list.ts`): here a sung word is lifted
 * like any other.
 *
 * Every length is in staff spaces. The page is the reader's small one (`TEMPO_PAGE`). A tilted page is not turned: heights are compared
 * along the staves' own slope. Pure.
 */
import { median } from '$lib/median';
import type { GreyPage } from '../grey-page';

/** The long side of the page this folder works on, in pixels. The rules were measured at it, and a photograph is capped at it already (`stamp.ts`, `ink@1`). */
export const TEMPO_PAGE = 2400;

/** White round a row in the picture the reader is given, in that picture's pixels. Here, not in the Worker's file, because the page thread takes it off again. */
export const BORDER = { x: 24, y: 20 };

/** Where a staff stands: its top and bottom lines at the page's left edge, along the slope. */
export interface StaffBand {
	top: number;
	bottom: number;
}

/** What the lift needs to know of the page's staves. */
export interface PageStaves {
	staves: readonly StaffBand[];
	/** The staff space, in pixels. */
	space: number;
	/** How far a staff falls for each pixel to the right. */
	slope: number;
}

/** One row of letters: where it stands on the page, and which of the pixels there are its own. The picture is cut from the page at its full size (`tempo.worker.ts`), so no letter is drawn from a smaller one. */
export interface LiftedRow {
	x: number;
	y: number;
	width: number;
	height: number;
	/** 1 where the pixel is the row's, 0 where it is anything else, row by row. */
	mine: Uint8Array;
}

interface Piece {
	x: number;
	y: number;
	w: number;
	h: number;
	label: number;
	/** The height of its foot along the staves' slope. */
	foot: number;
}

/** Ink is darker than this share of the grey round it, and than `INK_MOST`. */
const INK_SHARE = 0.8;
const INK_MOST = 200;
/** The grey round a pixel is taken over a square of this many pixels a side. */
const ROUND = 101;

/** The page's ink: a pixel darker than the paper about it, so that a shadow across a photograph is paper too. */
export function inkOf(page: GreyPage): Uint8Array {
	const { width: W, height: H, data } = page;
	const half = (ROUND - 1) / 2;
	const out = new Uint8Array(W * H);
	const column = new Uint32Array(W);
	let rows = 0;
	const add = (y: number, sign: 1 | -1) => {
		for (let x = 0, at = y * W; x < W; x++, at++) column[x] += sign * data[at];
		rows += sign;
	};
	for (let y = 0; y < Math.min(H, half); y++) add(y, 1);
	for (let y = 0; y < H; y++) {
		if (y + half < H) add(y + half, 1);
		if (y - half - 1 >= 0) add(y - half - 1, -1);
		let sum = 0;
		let cols = 0;
		for (let x = 0; x < Math.min(W, half); x++) (sum += column[x]), cols++;
		for (let x = 0; x < W; x++) {
			if (x + half < W) (sum += column[x + half]), cols++;
			if (x - half - 1 >= 0) (sum -= column[x - half - 1]), cols--;
			if (data[y * W + x] < Math.min((sum / (rows * cols)) * INK_SHARE, INK_MOST)) out[y * W + x] = 1;
		}
	}
	return out;
}

/** The connected pieces of the ink, touching at a side or a corner: each pixel's piece, and each piece's box. */
export function piecesOf(ink: Uint8Array, W: number, H: number): { labels: Int32Array; boxes: { x: number; y: number; w: number; h: number; ink: number }[] } {
	const labels = new Int32Array(W * H);
	const parent = [0];
	const root = (a: number): number => {
		while (parent[a] !== a) a = parent[a] = parent[parent[a]];
		return a;
	};
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const at = y * W + x;
			if (!ink[at]) continue;
			let mine = x > 0 ? labels[at - 1] : 0;
			if (y > 0) {
				for (let xx = Math.max(0, x - 1); xx <= Math.min(W - 1, x + 1); xx++) {
					const over = labels[at - W + xx - x];
					if (!over) continue;
					if (!mine) mine = over;
					else if (over !== mine) parent[Math.max(root(over), root(mine))] = Math.min(root(over), root(mine));
				}
			}
			if (!mine) parent.push((mine = parent.length));
			labels[at] = mine;
		}
	}
	const number = new Int32Array(parent.length);
	const ends: { x0: number; x1: number; y0: number; y1: number; ink: number }[] = [];
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			const at = y * W + x;
			if (!labels[at]) continue;
			const r = root(labels[at]);
			const n = number[r] || (number[r] = ends.push({ x0: x, x1: x, y0: y, y1: y, ink: 0 }));
			labels[at] = n;
			const e = ends[n - 1];
			if (x < e.x0) e.x0 = x;
			if (x > e.x1) e.x1 = x;
			e.y1 = y;
			e.ink++;
		}
	}
	return { labels, boxes: ends.map((e) => ({ x: e.x0, y: e.y0, w: e.x1 - e.x0 + 1, h: e.y1 - e.y0 + 1, ink: e.ink })) };
}

/** The pieces that may be letters: no larger than a letter, no smaller than a full stop, off every staff, and no beam or slur. */
function letterPieces(boxes: ReturnType<typeof piecesOf>['boxes'], { staves, space: sp, slope }: PageStaves): Piece[] {
	return boxes
		.flatMap((b, i) => {
			if (b.h > 3.6 * sp || b.w > 5 * sp || b.ink < 4 || (b.w < 0.12 * sp && b.h < 0.12 * sp)) return [];
			const at = b.y + b.h / 2 - slope * (b.x + b.w / 2);
			if (staves.some((s) => at > s.top - 0.35 * sp && at < s.bottom + 0.35 * sp)) return [];
			if (b.w > 2.2 * sp && b.h < 0.5 * sp) return [];
			return [{ x: b.x, y: b.y, w: b.w, h: b.h, label: i + 1, foot: b.y + b.h - slope * b.x }];
		})
		.sort((a, b) => a.x - b.x || a.y - b.y);
}

/** Letters gathered into rows: each goes to the row whose last letters stand on its line, a little to its left. */
function rowsOf(pieces: readonly Piece[], sp: number): Piece[][] {
	const rows: Piece[][] = [];
	for (const p of pieces) {
		let best: { gap: number; row: Piece[] } | null = null;
		for (const row of rows) {
			const gap = p.x - Math.max(...row.slice(-3).map((q) => q.x + q.w));
			if (gap <= -sp || gap >= 2 * sp || Math.abs(p.foot - median(row.slice(-4).map((q) => q.foot))) >= 0.75 * sp) continue;
			if (!best || gap < best.gap) best = { gap, row };
		}
		if (best) best.row.push(p);
		else rows.push([p]);
	}
	return rows;
}

/** Lifts every row of letters off the page. */
export function liftWords(page: GreyPage, on: PageStaves): LiftedRow[] {
	const { width: W, height: H } = page;
	const sp = on.space;
	const { labels, boxes } = piecesOf(inkOf(page), W, H);
	const pieces = letterPieces(boxes, on);
	const out: LiftedRow[] = [];
	for (const row of rowsOf(pieces.filter((p) => p.h >= 0.55 * sp), sp)) {
		const x0 = Math.min(...row.map((p) => p.x));
		const x1 = Math.max(...row.map((p) => p.x + p.w));
		const y0 = Math.min(...row.map((p) => p.y));
		const y1 = Math.max(...row.map((p) => p.y + p.h));
		if (row.length < 2 || x1 - x0 < 1.6 * sp || y1 - y0 > 6 * sp) continue;
		const mine = new Set(row.map((p) => p.label));
		// The dots and accents that stand on the row belong to it, and the full stop after it.
		for (const p of pieces) if (p.h < 0.6 * sp && p.x >= x0 - 0.3 * sp && p.x + p.w <= x1 + 1.2 * sp && p.y >= y0 - 0.6 * sp && p.y + p.h <= y1 + 0.4 * sp) mine.add(p.label);
		const left = Math.max(0, x0 - 2);
		const top = Math.max(0, Math.trunc(y0 - 0.6 * sp));
		const width = Math.min(W, Math.trunc(x1 + 1.3 * sp)) - left;
		const height = Math.min(H, Math.trunc(y1 + 0.4 * sp)) - top;
		const own = new Uint8Array(width * height);
		for (let y = 0; y < height; y++) {
			for (let x = 0; x < width; x++) {
				if (!mine.has(labels[(top + y) * W + left + x])) continue;
				// A pixel round the ink comes with it: the grey edge of a letter is what makes it smooth.
				for (let yy = Math.max(0, y - 1); yy <= Math.min(height - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(width - 1, x + 1); xx++) own[yy * width + xx] = 1;
			}
		}
		out.push({ x: left, y: top, width, height, mine: own });
	}
	return out;
}
