/**
 * One staff on the page image: the box homr gives it, and its five lines, found from the ink inside that box (QUEUE row 57).
 *
 * Five evenly spaced rows of ink, in strips 2 spaces wide, are linked across the staff; its left and right ends are where the five lines
 * stop. The page is not deskewed, so the lines are followed along their slope. Shared by the metre reader (`metre-windows.ts`), the lyric
 * bands (`underlay-band.ts`), the natural signs, and the poem finder. It follows round 4's harness (`staff.py`, in `docs/sessions/measure-metre-r57-r6_2026-10-11/`),
 * whose strips were 14 spaces wide on deskewed pages. Pure.
 */
import { paperTone, toneAt, toneOfBins, type GreyPage } from './grey-page';
import { median } from '$lib/median';

/** homr's box for one staff, page-normalised (`third_party/homr-web/src/result.ts`, `StaffBox`). */
export interface StaffBoxLike {
	cx: number;
	cy: number;
	w: number;
	h: number;
	index: number;
}

/** The grey levels a page's ink is judged at: a pixel strictly under the level is ink. */
export interface InkLevels {
	/** The staff's lines, thin and often the palest ink on a scan: read by `lineRows` and `extent`. Taken from the page. */
	rule: number;
	/** Glyph ink, for the bar lines and the noteheads that rule them out: read by `strokes` and `meanInk`. */
	glyph: number;
	/** On a pale page only: the glyphs' dark and the paper, between which its greys are spread for the network that reads the signatures. */
	pale?: { dark: number; paper: number };
}

/**
 * The staff lines' level stands this share of the way from the page's dark anchor, the grey at `ANCHOR_SHARE` of its
 * pixels (darkest first), to its paper tone (`paperTone`). The staff finder lane's step 0b swept both
 * (`docs/sessions/measure-staff-finder-light-scan_2026-11-25/`, `sweep2.mts`).
 */
const ANCHOR_SHARE = 0.01;
const RULE_SHARE = 0.85;

/**
 * The glyph level is taken from the page too (`docs/memory/QUEUE.md` row 218). It stands `GLYPH_SHARE` of the way from the glyphs' own
 * dark, the grey at `GLYPH_ANCHOR` of the pixels in homr's staff boxes (darkest first), to the page's paper. The boxes, and not the whole
 * page: a page with one system on it has too little ink for a share of the page to fall on any. The share is 140 of 255, so black on white
 * is judged at `GLYPH_INK`, and the level never goes below that: a clean scan or a dark photograph is read as it was, and only a pale page
 * is read at a paler level.
 *
 * Set on 26 December 2026, on 14 pale pages of four songs, against the gaps where homr ends one bar and begins the next: at 140, 102 of 225
 * gaps had a bar line, and here 223. Every anchor from 0.03 to 0.08 with a share from 0.55 to 0.6 finds 218 or more.
 */
export const GLYPH_INK = 140;
const GLYPH_SHARE = GLYPH_INK / 255;
const GLYPH_ANCHOR = 0.05;

/** The grey at `GLYPH_ANCHOR` of the pixels inside the boxes, or null where they hold no pixel of the page. */
function glyphTone(g: GreyPage, boxes: readonly StaffBoxLike[]): number | null {
	const bins = new Array<number>(256).fill(0);
	let count = 0;
	for (const b of boxes) {
		const x0 = Math.max(0, Math.floor((b.cx - b.w / 2) * g.width));
		const x1 = Math.min(g.width, Math.ceil((b.cx + b.w / 2) * g.width));
		const y0 = Math.max(0, Math.floor((b.cy - b.h / 2) * g.height));
		const y1 = Math.min(g.height, Math.ceil((b.cy + b.h / 2) * g.height));
		for (let y = y0; y < y1; y++) {
			for (let x = x0; x < x1; x++) {
				bins[g.data[y * g.width + x]]++;
				count++;
			}
		}
	}
	return count === 0 ? null : toneOfBins(bins, count, GLYPH_ANCHOR);
}

/**
 * One page's ink levels, computed once for the page and handed to every reader. The comparison with a level is strict, so
 * a page that is all one grey (a blank page, or one under one per cent ink on white, level 255) still divides. `staves` are homr's boxes,
 * which the glyph level is taken from; a caller that reads no bar lines leaves them out, and its glyph level is `GLYPH_INK`.
 */
export function inkLevels(g: GreyPage, staves: readonly StaffBoxLike[] = []): InkLevels {
	const paper = paperTone(g.data);
	const anchor = toneAt(g.data, ANCHOR_SHARE);
	const dark = glyphTone(g, staves);
	const glyph = dark === null ? GLYPH_INK : Math.max(GLYPH_INK, Math.round(dark + GLYPH_SHARE * (paper - dark)));
	const rule = Math.round(anchor + RULE_SHARE * (paper - anchor));
	return dark !== null && glyph > GLYPH_INK && dark < paper ? { rule, glyph, pale: { dark, paper } } : { rule, glyph };
}

/** A staff found in the ink: samples of its five lines along it, its space, and its ends. */
export interface Staff {
	xs: number[];
	ls: number[][];
	space: number;
	x0: number;
	x1: number;
}

export function inkAt(g: GreyPage, x: number, y: number, level: number): boolean {
	return g.data[y * g.width + x] < level;
}

/** Rows of ink across a strip: (centre, thickness) of each run of rows at least `frac` ink, at the rule level. */
export function lineRows(g: GreyPage, x0: number, x1: number, y0: number, y1: number, frac: number, ink: InkLevels): [number, number][] {
	const rows: [number, number][] = [];
	const n = y1 - y0;
	const on = new Uint8Array(n);
	for (let y = 0; y < n; y++) {
		let c = 0;
		for (let x = x0; x < x1; x++) if (inkAt(g, x, y0 + y, ink.rule)) c++;
		on[y] = c / (x1 - x0) >= frac ? 1 : 0;
	}
	let y = 0;
	while (y < n) {
		if (on[y]) {
			let e = y;
			while (e < n && on[e]) e++;
			rows.push([y0 + (y + e - 1) / 2, e - y]);
			y = e;
		} else y++;
	}
	return rows;
}

/**
 * Five rows of ink are a staff only where the thickest of them is at most this share of the staff space. A thicker row
 * is a beam, a notehead, or a rest lying along a line, or a light scan's own line at the rule level. Set by the staff
 * finder lane's step 2 sweep (`docs/sessions/measure-staff-finder-light-scan_2026-11-25/step2-sweep.mts`, 2026-11-26),
 * at the rule level above. At 0.45, the number before it, Nightingale page 4 stood on the edge: all 16 staves were
 * found at shares of the level (`RULE_SHARE`) up to 0.85 and no higher. At 0.65 they are found up to 0.93, and at 0.85
 * every voice staff on the swept pages (the two made-up sparse pages aside) is found with the ceiling anywhere from
 * 0.42 to 1.20, the end of the sweep.
 */
const LINE_CEILING = 0.65;

/** Five evenly spaced rows: each found staff as (line heights, space, thickness). */
export function fives(rows: [number, number][]): { c: number[]; s: number; th: number }[] {
	const out: { c: number[]; s: number; th: number }[] = [];
	const used = new Set<number>();
	for (let i = 0; i < rows.length - 4; i++) {
		if (used.has(i)) continue;
		const c = [0, 1, 2, 3, 4].map((k) => rows[i + k][0]);
		const gaps = [1, 2, 3, 4].map((k) => c[k] - c[k - 1]);
		const s = gaps.reduce((t, v) => t + v, 0) / 4;
		if (s < 8 || s > 60) continue;
		if (gaps.every((d) => Math.abs(d - s) <= 0.18 * s)) {
			const th = Math.max(...[0, 1, 2, 3, 4].map((k) => rows[i + k][1]));
			if (th > LINE_CEILING * s) continue;
			out.push({ c, s, th });
			for (let k = 0; k < 5; k++) used.add(i + k);
		}
	}
	return out;
}

function interp(x: number, xs: readonly number[], ys: readonly number[]): number {
	if (x <= xs[0]) return ys[0];
	if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
	let i = 1;
	while (xs[i] < x) i++;
	return ys[i - 1] + ((x - xs[i - 1]) * (ys[i] - ys[i - 1])) / (xs[i] - xs[i - 1]);
}

/** The five line heights at column x, interpolated between samples. */
export function linesAt(st: Staff, x: number): number[] {
	return [0, 1, 2, 3, 4].map((k) => interp(x, st.xs, st.ls.map((l) => l[k])));
}

/**
 * The five line heights beyond the staff's first or last sample, carried on
 * along the lines' slope over the nearest eight samples (least squares): on a
 * page that is not deskewed, holding them flat loses the lines within a few
 * spaces.
 */
export function linesBeyond(st: Staff, x: number): number[] {
	const n = st.xs.length;
	if (n < 2 || (x >= st.xs[0] && x <= st.xs[n - 1])) return linesAt(st, x);
	const idx = x < st.xs[0] ? [...Array(Math.min(8, n)).keys()] : [...Array(Math.min(8, n)).keys()].map((i) => n - 1 - i);
	const mx = idx.reduce((t, i) => t + st.xs[i], 0) / idx.length;
	return [0, 1, 2, 3, 4].map((k) => {
		const my = idx.reduce((t, i) => t + st.ls[i][k], 0) / idx.length;
		let num = 0;
		let den = 0;
		for (const i of idx) {
			num += (st.xs[i] - mx) * (st.ls[i][k] - my);
			den += (st.xs[i] - mx) ** 2;
		}
		return my + (den > 0 ? num / den : 0) * (x - mx);
	});
}

/** The staff's left and right ends: where all five lines stop being ink, at the rule level. */
function extent(g: GreyPage, st: Staff, ink: InkLevels): void {
	const ok = (x: number) => {
		let hit = 0;
		for (const y of linesBeyond(st, x)) {
			const yi = Math.round(y);
			if (yi < 0 || yi >= g.height) continue;
			let any = false;
			for (let yy = Math.max(0, yi - 1); yy < Math.min(g.height, yi + 2); yy++) if (inkAt(g, x, yy, ink.rule)) any = true;
			if (any) hit++;
		}
		return hit >= 5;
	};
	const walk = (start: number, step: number) => {
		let x = start;
		let end = start;
		let miss = 0;
		while (step < 0 ? x > 0 : x < g.width - 1) {
			x += step;
			if (ok(x)) {
				end = x;
				miss = 0;
			} else if (++miss > 0.6 * st.space) break;
		}
		return end;
	};
	st.x0 = walk(Math.trunc(st.xs[0]), -1);
	st.x1 = walk(Math.trunc(st.xs[st.xs.length - 1]), 1);
}

/**
 * Strips are this many spaces wide. Round 4 used 14 on deskewed pages; the
 * page homr reads is not deskewed, and a strip that wide holds a tilted line
 * across several rows, so the line is lost (Kabalevsky no. 10, page 1, tilts
 * 2 degrees: 4 pixels across a strip of 4 spaces). Two spaces keep a line
 * within its rows at the tilts seen in run 2 of round 6.
 */
const STRIP_SPACES = 2;

/**
 * The staff inside homr's box: the five lines found in strips across it, as
 * staff.find_staves does a page, kept to the rows of the box and a quarter of
 * its height either side; or null.
 */
export function staffIn(g: GreyPage, box: StaffBoxLike, ink: InkLevels): Staff | null {
	const bx0 = Math.max(0, Math.floor((box.cx - box.w / 2) * g.width));
	const bx1 = Math.min(g.width, Math.ceil((box.cx + box.w / 2) * g.width));
	const pad = (box.h * g.height) / 4;
	const y0 = Math.max(0, Math.floor((box.cy - box.h / 2) * g.height - pad));
	const y1 = Math.min(g.height, Math.ceil((box.cy + box.h / 2) * g.height + pad));
	const W = bx1 - bx0;
	const sp: number[] = [];
	for (let x = bx0 + Math.trunc(W / 4); x < bx0 + Math.trunc((3 * W) / 4); x += Math.max(1, Math.trunc(W / 20))) {
		for (const f of fives(lineRows(g, x, Math.min(bx1, x + Math.max(8, Math.trunc(W / 40))), y0, y1, 0.5, ink))) sp.push(f.s);
	}
	if (sp.length === 0) return null;
	const space = median(sp);
	const strip = Math.max(8, Math.trunc(STRIP_SPACES * space));
	const per: { xc: number; c: number[]; s: number }[] = [];
	for (let x = bx0; x < bx1 - Math.trunc(strip / 2); x += Math.trunc(strip / 2)) {
		const xe = Math.min(bx1, x + strip);
		for (const f of fives(lineRows(g, x, xe, y0, y1, 0.5, ink))) per.push({ xc: (x + xe) / 2, c: f.c, s: f.s });
	}
	// homr's box holds one staff, so its staff is the line most candidates
	// fall on: a Theil-Sen line through their middle lines, and the candidates
	// within half a space of it. In strips this narrow, rows of a word above
	// the staff can pass for lines; their candidates stand a space or more off
	// the line and are left out (Kabalevsky no. 10, page 1, "semplice").
	const ok = per.filter((p) => Math.abs(p.s - space) < 0.2 * space);
	if (ok.length < 4) return null;
	const slopes: number[] = [];
	for (let i = 0; i < ok.length; i++) {
		for (let j = i + 1; j < ok.length; j++) if (ok[j].xc !== ok[i].xc) slopes.push((ok[j].c[2] - ok[i].c[2]) / (ok[j].xc - ok[i].xc));
	}
	if (slopes.length === 0) return null;
	const slope = median(slopes);
	const at = median(ok.map((p) => p.c[2] - slope * p.xc));
	const keep = new Map<number, { xc: number; c: number[]; s: number }>();
	for (const p of ok) {
		const off = Math.abs(p.c[2] - (at + slope * p.xc));
		if (off >= 0.5 * space) continue;
		const prev = keep.get(p.xc);
		if (!prev || off < Math.abs(prev.c[2] - (at + slope * prev.xc))) keep.set(p.xc, p);
	}
	const sm = [...keep.values()].sort((a, b) => a.xc - b.xc);
	if (sm.length < 4) return null;
	const best: Staff = { xs: sm.map((p) => p.xc), ls: sm.map((p) => p.c), space: median(sm.map((p) => p.s)), x0: 0, x1: 0 };
	extent(g, best, ink);
	return best;
}
