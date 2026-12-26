/**
 * Where a time signature can stand on the voice staff (QUEUE row 57), on the
 * page image homr read.
 *
 * Dann's placement rule (row 57, "Dann's design"): a metre sits right of
 * the clef and key signature at a system's start, or right of a bar line mid
 * piece; look only there. homr gives each staff's box on the page
 * (`StaffBox`) but no staff lines and no bar lines. The lines are found in
 * `staff-geometry.ts` and the rest here, from the ink, as round 4's harness
 * found them (`windows.py`, in `docs/sessions/measure-metre-r57-r6_2026-10-11/`):
 *
 * - a bar line: a thin stroke from the top line to the bottom line that does
 *   not go past the staff and has no notehead at an end;
 * - the windows: the system start, 15 spaces from the staff's left end, and
 *   after each bar line, 4.5 spaces or to the staff's end.
 *
 * Which staves are the voice's is homr's to say: a staff whose box holds a
 * note or rest of the first part (the part Ilya sings from).
 */
import type { GreyPage } from '../grey-page';
import { SP } from './metre-reader';
import { GLYPH_INK, inkAt, linesAt, linesBeyond, type InkLevels, type Staff } from '../staff-geometry';

/** A place to look. `x0` and `x1` are page pixels; `kind` is the system start or after a bar line. */
export interface MetreWindow {
	staff: Staff;
	box: number;
	kind: 'start' | 'bar';
	x0: number;
	x1: number;
	/** After the staff's last bar line, and how many spaces of staff follow it: a courtesy signature's place. */
	lastBar?: boolean;
	tail?: number;
}

interface BarStroke {
	x0: number;
	x1: number;
	w: number;
	above: number;
	below: number;
	headTop: number;
	headBot: number;
}

function meanInk(g: GreyPage, ya: number, yb: number, xa: number, xb: number, ink: InkLevels): number {
	ya = Math.max(0, ya);
	yb = Math.min(g.height, yb);
	xa = Math.max(0, xa);
	xb = Math.min(g.width, xb);
	if (yb <= ya || xb <= xa) return NaN;
	let n = 0;
	for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) if (inkAt(g, x, y, ink.glyph)) n++;
	return n / ((yb - ya) * (xb - xa));
}

/** The staff's slope at column x: rows per column, from its middle line four spaces either side. */
function slopeAt(st: Staff, x: number): number {
	return (linesBeyond(st, x + 4 * st.space)[2] - linesBeyond(st, x - 4 * st.space)[2]) / (8 * st.space);
}

/**
 * Strokes from the top line to the bottom line, square to the staff
 * (staff.barlines). On a tilted page a bar line tilts with the staff, so the
 * stroke through column x at the middle line is followed to column
 * x - (y - middle) * slope at row y, and a row counts where the stroke has
 * ink within a pixel of that column (scanned bar lines here are 1 to 2
 * pixels wide, and the slope is known to about a pixel over a staff's
 * height). On a level page a stroke is still the column, a pixel either side.
 */
export function strokes(g: GreyPage, st: Staff, ink: InkLevels, minFrac = 0.97): BarStroke[] {
	const sp = st.space;
	const cols: number[] = [];
	for (let x = st.x0; x <= st.x1; x++) {
		const L = linesBeyond(st, x);
		const t = Math.round(L[0]);
		const b = Math.round(L[4]);
		const s = slopeAt(st, x);
		let n = 0;
		for (let y = t; y <= b; y++) {
			const xx = Math.round(x - (y - L[2]) * s);
			if (y < 0 || y >= g.height) continue;
			for (let d = -1; d <= 1; d++) {
				if (xx + d >= 0 && xx + d < g.width && inkAt(g, xx + d, y, ink.glyph)) {
					n++;
					break;
				}
			}
		}
		if (n / (b - t + 1) >= minFrac) cols.push(x);
	}
	const runs: [number, number][] = [];
	for (const x of cols) {
		const last = runs[runs.length - 1];
		if (last && x - last[1] <= 1) last[1] = x;
		else runs.push([x, x]);
	}
	const out: BarStroke[] = [];
	for (const run of runs) {
		// the pixel's tolerance widened the run a column each side
		const [a, b] = run[1] - run[0] >= 2 ? [run[0] + 1, run[1] - 1] : run;
		const w = b - a + 1;
		if (w > 1.2 * sp) continue;
		const L = linesBeyond(st, Math.trunc((a + b) / 2));
		const t = L[0];
		const bo = L[4];
		const s = slopeAt(st, Math.trunc((a + b) / 2));
		// columns at row y, carried along the tilt
		const at = (y: number) => Math.round(-(y - L[2]) * s);
		const ya = t - 0.575 * sp;
		const yb = bo + 0.575 * sp;
		const above = t - sp > 0 ? meanInk(g, Math.trunc(t - 0.9 * sp), Math.trunc(t - 0.25 * sp), a + at(ya), b + 1 + at(ya), ink) : 0;
		const below = bo + sp < g.height ? meanInk(g, Math.trunc(bo + 0.25 * sp), Math.trunc(bo + 0.9 * sp), a + at(yb), b + 1 + at(yb), ink) : 0;
		const head = (y: number) => {
			const ya = Math.trunc(y - 0.5 * sp);
			const yb = Math.trunc(y + 0.5 * sp);
			const d = at(y);
			const l = meanInk(g, ya, yb, Math.max(0, a + d - Math.trunc(1.2 * sp)), a + d - 1, ink);
			const r = meanInk(g, ya, yb, b + d + 2, b + d + Math.trunc(1.2 * sp), ink);
			// Python's max(l, r): r only when r > l, so an empty side (NaN) on the left wins, as in staff.py
			return r > l ? r : l;
		};
		out.push({ x0: a, x1: b, w, above, below, headTop: head(t), headBot: head(bo) });
	}
	return out;
}

function isBar(b: BarStroke, sp: number): boolean {
	const heavy = b.w >= 0.35 * sp;
	return b.above < 0.25 && b.below < 0.25 && (heavy || (b.headTop < 0.3 && b.headBot < 0.3));
}

/**
 * The bar lines of a staff, past the system's opening line, a double bar line's strokes as one (its right edge).
 *
 * A bar line that runs past the staff, or stands on thick staff lines, looks like a stem to `isBar`, and the signature after it was never
 * looked for (Rachmaninoff op. 14 no. 2, bar 6, 2026-12-24). `gaps` are the stretches where homr ends one bar and begins the
 * next (`metre-model.ts`, `barGaps`). In a gap with no bar line of its own, the first stroke that stands a space or more clear of the
 * notes on both sides is one: a stem stands at its notehead. A wrong one adds a place to look, and what is read there still has to
 * pass the reader's checks and the sums.
 *
 * On a pale page the strokes are found at its paler level, where every line is also a little thicker, and thick staff lines at a bar line's
 * end can pass for a notehead. A stroke that is a bar line at `GLYPH_INK` is therefore one here too (a faded copy of Rimsky-Korsakov
 * op. 8 no. 2, page 1, 2026-12-26).
 */
export function barLines(g: GreyPage, st: Staff, ink: InkLevels, gaps: readonly (readonly [number, number])[] = []): { x0: number; x1: number }[] {
	const sp = st.space;
	const merged: { x0: number; x1: number }[] = [];
	const all = strokes(g, st, ink);
	const taken = new Set(all.filter((b) => isBar(b, sp)));
	if (ink.glyph > GLYPH_INK) {
		for (const dark of strokes(g, st, { ...ink, glyph: GLYPH_INK })) {
			const same = isBar(dark, sp) && all.find((b) => b.x0 <= dark.x1 && b.x1 >= dark.x0);
			if (same) taken.add(same);
		}
	}
	for (const [from, to] of gaps) {
		const inside = all.filter((b) => b.x0 >= from + sp && b.x1 <= to - sp);
		if (inside.length > 0 && !inside.some((b) => taken.has(b))) taken.add(inside[0]);
	}
	for (const b of all) {
		if (!taken.has(b) || b.x0 <= st.x0 + 1.5 * sp) continue;
		const last = merged[merged.length - 1];
		if (last && b.x0 - last.x1 <= 1.2 * sp) merged[merged.length - 1] = { x0: last.x0, x1: b.x1 };
		else merged.push({ x0: b.x0, x1: b.x1 });
	}
	return merged;
}

/** The windows of one voice staff: its start, and after each bar line. */
export function windowsOf(g: GreyPage, st: Staff, box: number, ink: InkLevels, gaps: readonly (readonly [number, number])[] = []): MetreWindow[] {
	const sp = st.space;
	const out: MetreWindow[] = [{ staff: st, box, kind: 'start', x0: Math.trunc(st.x0), x1: Math.trunc(st.x0 + 15 * sp) }];
	const bars = barLines(g, st, ink, gaps);
	bars.forEach((b, j) => {
		out.push({
			staff: st,
			box,
			kind: 'bar',
			x0: Math.trunc(b.x1 + 1),
			x1: Math.trunc(Math.min(st.x1 + 0.5 * sp, b.x1 + 4.5 * sp)),
			lastBar: j === bars.length - 1,
			tail: (st.x1 - b.x1) / sp,
		});
	});
	return out;
}

/** A courtesy signature's place: after the staff's last bar line, with under six spaces of staff left. */
export function isCourtesyPlace(w: MetreWindow): boolean {
	return w.kind === 'bar' && w.lastBar === true && (w.tail ?? Infinity) < 6;
}

/**
 * OpenCV's INTER_AREA shrink, one axis: for each output pixel, the source
 * pixels it covers and their weights (cv2's computeResizeAreaTab).
 */
function areaTab(src: number, dst: number): { idx: number[]; w: number[] }[] {
	const scale = src / dst;
	const tab: { idx: number[]; w: number[] }[] = [];
	for (let d = 0; d < dst; d++) {
		const f1 = d * scale;
		const f2 = f1 + scale;
		const cell = Math.min(scale, src - f1);
		const s1 = Math.ceil(f1);
		const s2 = Math.floor(f2);
		const idx: number[] = [];
		const w: number[] = [];
		if (s1 - f1 > 1e-3) {
			idx.push(s1 - 1);
			w.push((s1 - f1) / cell);
		}
		for (let s = s1; s < s2; s++) {
			idx.push(s);
			w.push(1 / cell);
		}
		if (f2 - s2 > 1e-3 && s2 < src) {
			idx.push(s2);
			w.push(Math.min(Math.min(f2 - s2, 1), cell) / cell);
		}
		tab.push({ idx, w });
	}
	return tab;
}

/** Rounds as cv2 does when it writes a byte: to nearest, halves to even. */
function toByte(v: number): number {
	const r = Math.round(v);
	const even = Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
	return Math.max(0, Math.min(255, even));
}

/**
 * The staff's band at SP pixels a space: rows from five spaces above its top
 * line to five below its bottom line, at the window's middle, shrunk as
 * cv2.resize(INTER_AREA) shrinks (pages5.band). Returns the band, the page
 * row it starts at, and the scale. On a pale page (`InkLevels.pale`) the greys are spread to black and white first: the network learnt its signs
 * from black print, and states nothing of a grey one (2026-12-26).
 */
export function bandOf(g: GreyPage, st: Staff, pale?: InkLevels['pale']): { band: GreyPage; y0: number; k: number } {
	const Lm = linesAt(st, (st.x0 + st.x1) / 2);
	const y0 = Math.max(0, Math.trunc(Lm[0] - 5 * st.space));
	const y1 = Math.min(g.height, Math.trunc(Lm[4] + 5 * st.space));
	const k = SP / st.space;
	const W = Math.trunc(g.width * k);
	const H = Math.trunc((y1 - y0) * k);
	const tx = areaTab(g.width, W);
	const ty = areaTab(y1 - y0, H);
	const tmp = new Float64Array((y1 - y0) * W);
	for (let y = 0; y < y1 - y0; y++) {
		const row = (y0 + y) * g.width;
		for (let x = 0; x < W; x++) {
			const t = tx[x];
			let v = 0;
			for (let n = 0; n < t.idx.length; n++) v += g.data[row + t.idx[n]] * t.w[n];
			tmp[y * W + x] = v;
		}
	}
	const data = new Uint8Array(W * H);
	for (let y = 0; y < H; y++) {
		const t = ty[y];
		for (let x = 0; x < W; x++) {
			let v = 0;
			for (let n = 0; n < t.idx.length; n++) v += tmp[t.idx[n] * W + x] * t.w[n];
			data[y * W + x] = toByte(pale ? ((v - pale.dark) * 255) / (pale.paper - pale.dark) : v);
		}
	}
	return { band: { width: W, height: H, data }, y0, k };
}

/** A window's places, in spaces of the band, and its seat heights and staff lines in band pixels. */
export function placesOf(w: MetreWindow, y0: number, k: number): { xs: number[]; seats: (x: number) => number[]; lines: (x: number) => number[] } {
	const sp = w.staff.space;
	const xs: number[] = [];
	// np.arange(x0, x1, STEP * space) / space * space * k / SP
	const n = Math.max(0, Math.ceil((w.x1 - w.x0) / (0.2 * sp)));
	for (let i = 0; i < n; i++) xs.push(((w.x0 + i * 0.2 * sp) * k) / SP);
	const lines = (x: number) => linesBeyond(w.staff, (x * SP) / k).map((l) => (l - y0) * k);
	return { xs, seats: (x: number) => lines(x).slice(1, 4), lines };
}
