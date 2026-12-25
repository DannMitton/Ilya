/**
 * A poem printed in a score (QUEUE row 112; `docs/memory/OPEN.md`, N.135 STAGE 3, default 13: "the reader's unit is the region, not
 * the page", Dann 2026-10-16). A block of several Russian lines outside every system of a page, or on a page with no music, is the
 * poem, and it goes to POEM while the words under the notes go to LYRICS.
 *
 * This file is the geometry and the test, pure. `poem-finder.ts` reads the pictures.
 *
 * THE BLOCK IS FOUND IN THE INK, AND ONLY A BLOCK SHAPED LIKE A POEM IS READ. Reading a whole page to look for one took 14 to 62
 * seconds on an ornamented title page (2026-12-24, 400 dpi), so nothing is read until its shape says it may be a poem:
 * - The rows of ink in a strip with no system, cut into columns where a gutter runs through them: an edition with a translation
 *   prints the two side by side, the Russian on either side.
 * - A poem's lines begin at one left edge, or at a few (indented lines), and are alike in height. Titles, credits, and tempo
 *   words are centred or stand alone. The poem runs from the first line that shares its left edge with two others to the last.
 *
 * AND THE WORDS DECIDE. The reader answers in Cyrillic letters whatever the print's language, so the letters decide nothing and the
 * dictionary does. A publisher's list of songs is also Russian lines at one edge, so a block with numerals in more than
 * `MAX_NUMBERED` of its lines is not a poem.
 *
 * MEASURED 2026-12-24 on 30 whole pages of 10 editions at 400 dpi: the ten poem pages of one bilingual edition gave 20 blocks, one a column, with
 * the printed number of lines in each. The dictionary did not know 0.15 to 0.27 of the words of the Russian columns, and 0.87 to 0.94 of
 * the German ones; the one page with an English poem (Balakirev) gave 0.88. No cover, catalogue, or page of music gave a poem.
 */
import type { GreyPage } from './grey-page';
import { unknownWordShare } from '$lib/score/ingestion/ocr-guard';
import type { StaffBoxLike } from './staff-geometry';

/** A strip of the page, as fractions of its height, all columns. */
export interface Strip {
	y0: number;
	y1: number;
}

/** A rectangle of the page, in its pixels, `x1` and `y1` exclusive. */
export interface Block {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	/** How many lines stand in it. */
	lines: number;
	/** The lines, 0-based, that a blank line stands before: the stanzas. */
	stanzas: number[];
}

/** A poem has this many lines or more. */
export const MIN_LINES = 4;
/** A strip shorter than this share of the page is not looked at: four lines of a poem need about a tenth. */
export const MIN_STRIP = 0.08;
/** What a system reaches past its staves, in staff spaces: tempo words and high notes over it, two lines of words under it. */
export const REACH_OVER = 4;
export const REACH_UNDER = 7;
/** More than this share of lines with a numeral is a list. */
export const MAX_NUMBERED = 0.3;
/** The most of a block's words the dictionary may not know. Stricter than the photograph's guard (`ocr-guard.ts`): nobody asked for this poem. */
export const MAX_UNKNOWN = 0.4;
/** A poem's lines hold at least this many words of three letters or more, on average. */
export const MIN_WORDS = 1.5;
/** Two lines share a left edge within this much of a line's height. */
const EDGE = 0.75;
/** A gutter is at least this many line heights wide. */
const GUTTER = 1.2;
/** A step from one line to the next longer than this many of the block's own is a blank line. */
const BLANK = 1.45;
/** The most a block may be spread, against its lines set at their own pitch; and a pitch is under twice this many line heights. */
const LOOSE = 2;
/** A line of a poem is between these shares of the page's height. */
const LINE = [0.004, 0.035] as const;
/** The page is looked at with its height brought to about this many rows. */
export const LOOK_ROWS = 1400;
/** Ink is darker than the paper by this much, averaged over a cell of the look: thinner than `INK_BELOW_PAPER`, because a cell mixes stroke and paper. */
const CELL_INK = 32;
/** The page's outer edge, as a share of its width, where a scan's shadow stands. */
const RIM = 0.02;

/** The strips of a page of music that hold no system, top to bottom, at least `MIN_STRIP` tall. The whole page where `staves` is null (no music on it). */
export function freeStrips(staves: readonly StaffBoxLike[] | null): Strip[] {
	if (staves === null || staves.length === 0) return [{ y0: 0, y1: 1 }];
	// The shortest box is one staff, four spaces and a little over (`voiceBoxes`, `metre-model.ts`).
	const space = Math.min(...staves.map((b) => b.h)) / 4;
	const taken = staves.map((b) => [b.cy - b.h / 2 - REACH_OVER * space, b.cy + b.h / 2 + REACH_UNDER * space]).sort((a, b) => a[0] - b[0]);
	const out: Strip[] = [];
	let at = 0;
	for (const [y0, y1] of [...taken, [1, 1]]) {
		if (y0 - at >= MIN_STRIP) out.push({ y0: at, y1: Math.min(1, y0) });
		at = Math.max(at, y1);
	}
	return out;
}

const median = (values: readonly number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** The page's ink in square cells: `at(x, y)` is true where the cell is darker than the paper. */
function inkCells(page: GreyPage, strip: Strip): { width: number; height: number; cell: number; top: number; ink: Uint8Array } {
	const cell = Math.max(1, Math.round(page.height / LOOK_ROWS));
	const top = Math.floor((strip.y0 * page.height) / cell) * cell;
	const width = Math.floor(page.width / cell);
	const height = Math.floor((strip.y1 * page.height - top) / cell);
	const tone = new Uint8Array(width * height);
	const bins = new Array<number>(256).fill(0);
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			let sum = 0;
			for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) sum += page.data[(top + y * cell + j) * page.width + x * cell + i];
			const t = Math.round(sum / (cell * cell));
			tone[y * width + x] = t;
			bins[t]++;
		}
	}
	const paper = bins.indexOf(Math.max(...bins));
	return { width, height, cell, top, ink: tone.map((t) => (t < paper - CELL_INK ? 1 : 0)) };
}

interface Row {
	y0: number;
	y1: number;
	x0: number;
	x1: number;
}

/** The rows of ink between columns `a` and `b` of the cells: runs of lines that hold ink, each with its own left and right end. */
function rowsBetween(c: ReturnType<typeof inkCells>, a: number, b: number): Row[] {
	const rows: Row[] = [];
	let open: Row | null = null;
	for (let y = 0; y <= c.height; y++) {
		let x0 = -1;
		let x1 = -1;
		let n = 0;
		if (y < c.height) {
			for (let x = a; x < b; x++) {
				if (!c.ink[y * c.width + x]) continue;
				if (x0 < 0) x0 = x;
				x1 = x;
				n++;
			}
		}
		if (n >= 2) {
			if (open) open = { y0: open.y0, y1: y + 1, x0: Math.min(open.x0, x0), x1: Math.max(open.x1, x1 + 1) };
			else open = { y0: y, y1: y + 1, x0, x1: x1 + 1 };
		} else if (open) {
			rows.push(open);
			open = null;
		}
	}
	return rows;
}

/** The blocks of a strip that are shaped like a poem, each a rectangle of the page. */
export function poemBlocks(page: GreyPage, strip: Strip): Block[] {
	const c = inkCells(page, strip);
	const rim = Math.round(c.width * RIM);
	const total = page.height / c.cell;
	const isLine = (r: Row): boolean => r.y1 - r.y0 >= LINE[0] * total && r.y1 - r.y0 <= LINE[1] * total;
	const all = rowsBetween(c, rim, c.width - rim).filter(isLine);
	if (all.length < MIN_LINES) return [];
	const tall = median(all.map((r) => r.y1 - r.y0));
	// The gutters: runs of columns that at most one row in eight has ink in, with half the rows or more on each side.
	const crossed = new Array<number>(c.width).fill(0);
	const spans = all.map((r) => {
		const has = new Uint8Array(c.width);
		for (let y = r.y0; y < r.y1; y++) for (let x = rim; x < c.width - rim; x++) if (c.ink[y * c.width + x]) has[x] = 1;
		has.forEach((h, x) => (crossed[x] += h));
		return has;
	});
	const edges = [rim];
	for (let x = rim; x < c.width - rim; ) {
		if (crossed[x] > all.length / 8) {
			x++;
			continue;
		}
		const from = x;
		while (x < c.width - rim && crossed[x] <= all.length / 8) x++;
		const both = Math.min(spans.filter((h) => h.indexOf(1) >= 0 && h.indexOf(1) < from).length, spans.filter((h) => h.lastIndexOf(1) >= x).length);
		if (x - from >= GUTTER * tall && both >= all.length / 2) edges.push(Math.round((from + x) / 2));
	}
	edges.push(c.width - rim);
	return edges.slice(1).flatMap((b, i) => {
		const rows = rowsBetween(c, edges[i], b).filter((r) => isLine(r) && r.x1 - r.x0 >= 3 * tall);
		const near = rows.map((r) => rows.filter((o) => Math.abs(o.x0 - r.x0) <= EDGE * tall).length >= 3);
		const first = near.indexOf(true);
		let body = first < 0 ? [] : rows.slice(first, near.lastIndexOf(true) + 1);
		if (body.length < MIN_LINES) return [];
		const pitch = median(body.slice(1).map((r, k) => r.y0 - body[k].y0));
		const apart = (k: number): boolean => body[k].y0 - body[k - 1].y0 > BLANK * pitch;
		// A line alone at the head or the foot is a title or a signature that happens to stand at the poem's edge.
		while (body.length > MIN_LINES && apart(1)) body = body.slice(1);
		while (body.length > MIN_LINES && apart(body.length - 1)) body = body.slice(0, -1);
		// Lines far apart are not a poem's: letters of an ornament, a signature here and there.
		if (body[body.length - 1].y1 - body[0].y0 > LOOSE * pitch * body.length || pitch > LOOSE * tall * 2) return [];
		const x0 = Math.min(...body.map((r) => r.x0));
		const x1 = Math.max(...body.map((r) => r.x1));
		const pad = Math.max(1, Math.round(tall / 2));
		return [
			{
				x0: Math.max(0, x0 - pad) * c.cell,
				x1: Math.min(c.width, x1 + pad) * c.cell,
				y0: c.top + Math.max(0, body[0].y0 - pad) * c.cell,
				y1: c.top + Math.min(c.height, body[body.length - 1].y1 + pad) * c.cell,
				lines: body.length,
				stanzas: body.flatMap((_, k) => (k > 0 && apart(k) ? [k] : [])),
			},
		];
	});
}

/** «бъющемся» is «бьющемся»: the two signs differ by a serif, so a word nobody knows with ъ and the dictionary knows with ь takes the ь. */
const softSigned = (line: string, isKnownWord: (word: string) => boolean): string =>
	line.replace(/\p{L}*ъ\p{L}+/gu, (w) => (!isKnownWord(w) && isKnownWord(w.replace('ъ', 'ь')) ? w.replace('ъ', 'ь') : w));

/** The block's words as a poem, or null where they are not one: a list, or not Russian. A blank line stands between stanzas where the reader gave the block's own number of lines. */
export function poemText(read: string, block: Pick<Block, 'lines' | 'stanzas'>, isKnownWord: (word: string) => boolean): string | null {
	const lines = read.split('\n').map((l) => l.trim()).filter((l) => /\p{L}/u.test(l));
	if (lines.length < MIN_LINES) return null;
	if (lines.filter((l) => /\p{N}|№/u.test(l)).length > MAX_NUMBERED * lines.length) return null;
	if ((lines.join('\n').match(/\p{L}{3,}/gu) ?? []).length < MIN_WORDS * lines.length) return null;
	if ((unknownWordShare(lines.join('\n'), isKnownWord) ?? 1) > MAX_UNKNOWN) return null;
	return lines.map((l) => softSigned(l, isKnownWord)).map((l, i) => (lines.length === block.lines && block.stanzas.includes(i) ? `\n${l}` : l)).join('\n');
}
