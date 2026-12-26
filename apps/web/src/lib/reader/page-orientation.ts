/**
 * page-orientation: which way up a photographed page of music is, read from its staff lines.
 *
 * Lane 176. A phone held flat over a book cannot tell which way up it is, so it writes whatever
 * orientation it last had. Of the desk's 44 test photographs (HEIC, 2026-10-27), measured in this
 * lane: 22 decode upright; 11 decode sideways, their EXIF saying "upright" (1) and the staves
 * running down the page; and 11 decode upside down, their EXIF saying "turn 90° anticlockwise"
 * (8) when the page needed the other quarter turn. The decoder honours the tag in every case
 * (`heic-decode.ts`; Chromium's `createImageBitmap` does the same for a JPEG), so the tag is not
 * the fault and cannot be the fix. The reader is not trained on a page lying on its side, so a
 * sideways page reads as almost nothing, or as nothing at all.
 *
 * So the page is turned upright here, before the reader sees it, from the one thing every page of
 * music has: staff lines.
 *
 * 1. AXIS. Thin dark strokes are found twice: those with light paper just above and below them
 *    (a horizontal stroke) and those with light paper just left and right of them (a vertical
 *    stroke). Each set is projected along its own lines at small angles, and the concentration of
 *    the best projection is kept: staff lines are long and parallel, so they pile into a few sharp
 *    peaks, where stems, barlines, and letters spread out. On the 44 photographs the upright
 *    pages' horizontal concentration was at least 1.89 times their vertical one, and the sideways
 *    pages' at most 0.51 times; the gate is 1.5 times, the vertical way.
 * 2. TILT. The best angle of that projection is the page's tilt, measured to a quarter degree. It
 *    is used only to follow the staff lines in step 3; the page is not levelled by it, because
 *    levelling lost 9 of the desk's 48 test photos that read with the quarter turns alone (desk,
 *    iMac, 2026-12-21). The reader levels each staff it finds itself (homr's dewarp).
 * 3. DIRECTION. A staff begins with a clef and a key signature and ends at a barline, so the first
 *    stretch inside each staff line holds more ink than the last. Summed over every staff line on
 *    the page, that picks which end is the start: 44 of 44 photographs, the closest at a margin of
 *    0.09 (an upright page) and 0.21 (an upside-down one).
 *
 * The work is done on a copy at about 1000 pixels on its long side, averaged down, so it costs the
 * same whatever the camera; the page itself is turned once, afterwards, by whole quarters, by the
 * caller (`page-image.ts`). Nothing here can fail a read: a page with too few staff lines to judge
 * is left as it came.
 */

/** What to do to a page to set it upright. */
export interface PageOrientation {
	/** Quarter turns CLOCKWISE that set the staves level and their clefs to the left. */
	quarterTurns: 0 | 1 | 2 | 3;
	/** The staff lines that voted on the direction; 0 where the page was left as it came. */
	staffLines: number;
	/** How many staves those lines make: five in a row, evenly spaced (`stavesOf`). An ornamental frame or a title makes none. */
	staves: number;
}

/** A page of music has at least this many whole staves on it, or this many staff lines where a bent page hides which five belong together. */
const MUSIC_STAVES = 3;
const MUSIC_LINES = 35;

/**
 * True where the page is music for certain. A cover or a page of verse is not, though its rules and its ornaments can pass for staff lines.
 * Measured 2026-12-25 on 25 open photographs put into PDFs and on pages of open scans, each turned the four ways: every page of music that
 * would be turned passes, and a cover with an ornamental frame showed 2 staves and 25 lines at most where it would be turned.
 */
export const showsMusic = (page: PageOrientation): boolean => page.staves >= MUSIC_STAVES || page.staffLines >= MUSIC_LINES;

/** The identity: a page left as it came. */
export const AS_IT_CAME: PageOrientation = { quarterTurns: 0, staffLines: 0, staves: 0 };

/** The long side of the working copy, in pixels. The thresholds below are in its pixels. */
const WORKING_SIDE = 1000;
/** Half the side of the window the paper's local brightness is averaged over. */
const PAPER_RADIUS = 15;
/** A pixel darker than this share of its paper's brightness is ink. A shadow is dark AND its paper is dark, so it is not ink. */
const INK_SHARE = 0.75;
/** How far (working pixels) a thin stroke's paper is looked for on either side of it. */
const STROKE_REACH = 2;
/** The tilts tried, in degrees either way, and the step between them. */
const MAX_TILT = 8;
const TILT_STEP = 0.25;
/** The vertical concentration must beat the horizontal one by this factor before the page is turned a quarter. */
const AXIS_GATE = 1.5;
/** A projection peak counts as a staff line at this share of the tallest peak. */
const PEAK_SHARE = 0.25;
/** The longest unbroken stretch of a staff line must span this share of the page to vote. */
const LINE_SPAN = 0.25;
/** The stretch at each end of a staff line whose ink is compared, as a share of the line. */
const END_SHARE = 0.05;
/** Rows (working pixels) either side of a staff line counted as its ink. */
const LINE_BAND = 6;
/** Fewer voting staff lines than this (two staves) and the page is left as it came. */
const MIN_STAFF_LINES = 10;
/** An upright-looking page is turned over only when the start's lead is at least this, against it. */
const FLIP_MARGIN = 0.1;
/**
 * ...and only when the end it would turn to the left looks like a staff's start on at least this
 * share of the staff lines: ink filling at least `CLEF_DENSITY` of the stretch beside the line, as a
 * clef and key signature do. The 44 photographs: 0.50 to 0.97; a page of bare staves with notes
 * and no clefs (`fixtures/staff-page.png`): 0.14.
 */
const CLEF_SHARE = 0.4;
const CLEF_DENSITY = 0.05;

/** A greyscale page at working size: one byte a pixel, 0 black, 255 white. */
interface Grey {
	width: number;
	height: number;
	data: Uint8Array;
}

/**
 * Read which way up a page is. `rgba` is the page as `getImageData` gives it, already flattened to
 * grey (`page-image.ts`), so only the red channel is read.
 */
export function detectPageOrientation(rgba: Uint8ClampedArray, width: number, height: number): PageOrientation {
	if (width < 64 || height < 64) return AS_IT_CAME;
	const grey = workingCopy(rgba, width, height);
	const ink = inkOf(grey);
	const across = thinStrokes(ink, grey.width, grey.height, true);
	const down = thinStrokes(ink, grey.width, grey.height, false);
	const level = bestTilt(across, grey.width, grey.height, false);
	const upright = bestTilt(down, grey.width, grey.height, true);
	const sideways = upright.concentration > AXIS_GATE * level.concentration;

	// In the staff lines' own frame: a sideways page is read transposed, so its lines run across.
	const frame = sideways
		? { ink: transpose(ink, grey.width, grey.height), width: grey.height, height: grey.width }
		: { ink, width: grey.width, height: grey.height };
	const tilt = sideways ? upright.degrees : level.degrees;
	const thin = sideways ? transpose(down, grey.width, grey.height) : across;
	const { lead, lines, clefsAtLead, staves } = startLead(frame.ink, thin, frame.width, frame.height, tilt);
	if (lines < MIN_STAFF_LINES) return AS_IT_CAME;

	let quarterTurns: PageOrientation['quarterTurns'];
	if (sideways) {
		// In the transposed frame the line runs down the original page; a negative lead puts the
		// clefs at its bottom, which a clockwise quarter turn brings to the left. A sideways page is
		// always turned: on its side it cannot be read, so even a guess at the direction is no loss.
		quarterTurns = lead < 0 ? 1 : 3;
	} else {
		// Turned over only on the evidence of clefs at the far end, so a page with no clear start stays as it came.
		quarterTurns = lead < -FLIP_MARGIN && clefsAtLead >= CLEF_SHARE ? 2 : 0;
	}
	return { quarterTurns, staffLines: lines, staves };
}

/** The page averaged down to about `WORKING_SIDE` on its long side, by whole blocks. */
function workingCopy(rgba: Uint8ClampedArray, width: number, height: number): Grey {
	const f = Math.max(1, Math.round(Math.max(width, height) / WORKING_SIDE));
	const w = Math.floor(width / f);
	const h = Math.floor(height / f);
	const sums = new Uint32Array(w * h);
	for (let y = 0; y < h * f; y++) {
		const row = (y / f) | 0;
		const base = y * width * 4;
		for (let x = 0; x < w * f; x++) sums[row * w + ((x / f) | 0)] += rgba[base + x * 4];
	}
	const data = new Uint8Array(w * h);
	const n = f * f;
	for (let i = 0; i < data.length; i++) data[i] = Math.round(sums[i] / n);
	return { width: w, height: h, data };
}

/** Ink: darker than `INK_SHARE` of the paper around it (a box mean by summed-area table). */
function inkOf({ width, height, data }: Grey): Uint8Array {
	const W = width + 1;
	const table = new Float64Array(W * (height + 1));
	for (let y = 0; y < height; y++) {
		let run = 0;
		for (let x = 0; x < width; x++) {
			run += data[y * width + x];
			table[(y + 1) * W + x + 1] = table[y * W + x + 1] + run;
		}
	}
	const ink = new Uint8Array(width * height);
	for (let y = 0; y < height; y++) {
		const y0 = Math.max(0, y - PAPER_RADIUS);
		const y1 = Math.min(height, y + PAPER_RADIUS + 1);
		for (let x = 0; x < width; x++) {
			const x0 = Math.max(0, x - PAPER_RADIUS);
			const x1 = Math.min(width, x + PAPER_RADIUS + 1);
			const sum = table[y1 * W + x1] - table[y0 * W + x1] - table[y1 * W + x0] + table[y0 * W + x0];
			const paper = sum / ((y1 - y0) * (x1 - x0));
			ink[y * width + x] = data[y * width + x] < INK_SHARE * paper ? 1 : 0;
		}
	}
	return ink;
}

/** Ink with paper `STROKE_REACH` away on both sides: above and below (`across`), or left and right. */
function thinStrokes(ink: Uint8Array, width: number, height: number, across: boolean): Uint8Array {
	const out = new Uint8Array(width * height);
	const k = STROKE_REACH;
	const step = across ? k * width : k;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = y * width + x;
			if (!ink[i]) continue;
			const before = across ? y >= k && ink[i - step] : x >= k && ink[i - step];
			const after = across ? y + k < height && ink[i + step] : x + k < width && ink[i + step];
			if (!before && !after) out[i] = 1;
		}
	}
	return out;
}

/**
 * The tilt at which the strokes pile up most sharply when projected along their lines, and how
 * sharply: the sum of the squared counts over the strokes. `down` projects the vertical strokes
 * onto the page's width instead of its height.
 */
function bestTilt(
	strokes: Uint8Array,
	width: number,
	height: number,
	down: boolean
): { degrees: number; concentration: number } {
	const along: number[] = [];
	const across: number[] = [];
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!strokes[y * width + x]) continue;
			along.push(down ? y : x);
			across.push(down ? x : y);
		}
	}
	const n = along.length;
	if (n === 0) return { degrees: 0, concentration: 0 };
	const span = down ? height : width;
	const offset = Math.ceil(span * Math.tan((MAX_TILT * Math.PI) / 180)) + 1;
	const size = (down ? width : height) + 2 * offset;
	const counts = new Uint32Array(size);
	let best = { degrees: 0, score: -1 };
	for (let deg = -MAX_TILT; deg <= MAX_TILT + 1e-9; deg += TILT_STEP) {
		const t = Math.tan((deg * Math.PI) / 180);
		counts.fill(0);
		for (let i = 0; i < n; i++) counts[Math.round(across[i] - along[i] * t) + offset]++;
		let score = 0;
		for (let i = 0; i < size; i++) score += counts[i] * counts[i];
		if (score > best.score) best = { degrees: Math.round(deg / TILT_STEP) * TILT_STEP, score };
	}
	return { degrees: best.degrees, concentration: best.score / n };
}

/**
 * How much more ink the first stretch of the staff lines holds than the last, from -1 (all at the
 * end) to 1 (all at the start), and how many staff lines voted. Lines run across this frame, at
 * `tilt` degrees.
 */
function startLead(
	ink: Uint8Array,
	thin: Uint8Array,
	width: number,
	height: number,
	tilt: number
): { lead: number; lines: number; clefsAtLead: number; staves: number } {
	const t = Math.tan((tilt * Math.PI) / 180);
	const xs: number[] = [];
	const rs: number[] = [];
	let low = Infinity;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!thin[y * width + x]) continue;
			const r = Math.round(y - x * t);
			xs.push(x);
			rs.push(r);
			if (r < low) low = r;
		}
	}
	if (xs.length === 0) return { lead: 0, lines: 0, clefsAtLead: 0, staves: 0 };
	let high = 0;
	for (let i = 0; i < rs.length; i++) {
		rs[i] -= low;
		if (rs[i] > high) high = rs[i];
	}
	const hist = new Uint32Array(high + 1);
	for (const r of rs) hist[r]++;
	let tallest = 0;
	for (const c of hist) if (c > tallest) tallest = c;

	// Each staff line's points, by its peak row.
	const peaks: number[] = [];
	for (let r = 1; r < high; r++) {
		const peak = hist[r] >= hist[r - 1] && hist[r] >= hist[r + 1] && hist[r] > PEAK_SHARE * tallest;
		// A flat-topped peak is one line, not two.
		if (peak && (peaks.length === 0 || r - peaks[peaks.length - 1] > 2)) peaks.push(r);
	}
	const members = new Map<number, number[]>();
	for (const p of peaks) members.set(p, []);
	for (let i = 0; i < rs.length; i++) {
		for (let d = -1; d <= 1; d++) {
			const p = rs[i] + d;
			if (p >= 0 && p <= high && members.has(p)) members.get(p)!.push(xs[i]);
		}
	}

	const gapAllowed = Math.max(3, Math.floor(width / 40));
	let start = 0;
	let end = 0;
	const rows: number[] = [];
	let clefAtStart = 0;
	let clefAtEnd = 0;
	const present = new Uint8Array(width);
	for (const p of peaks) {
		const points = members.get(p)!;
		if (points.length < 50) continue;
		present.fill(0);
		for (const x of points) present[x] = 1;
		// The longest stretch with no gap wider than `gapAllowed`: the staff, not the wood grain beside the page.
		let best = { length: 0, from: 0, to: 0 };
		let from = -1;
		let last = -1;
		for (let x = 0; x < width; x++) {
			if (!present[x]) continue;
			if (from < 0 || x - last > gapAllowed) from = x;
			last = x;
			if (last - from > best.length) best = { length: last - from, from, to: last };
		}
		if (best.length < width * LINE_SPAN) continue;
		rows.push(p);
		const w = Math.max(4, Math.floor(END_SHARE * best.length));
		const a = inkNear(ink, thin, width, height, p + low, t, best.from + 1, best.from + w);
		const b = inkNear(ink, thin, width, height, p + low, t, best.to - w, best.to - 1);
		start += a;
		end += b;
		const area = (w - 1) * (2 * LINE_BAND + 1);
		if (a >= CLEF_DENSITY * area) clefAtStart++;
		if (b >= CLEF_DENSITY * area) clefAtEnd++;
	}
	const total = start + end;
	const lead = total === 0 ? 0 : (start - end) / total;
	const clefs = lead < 0 ? clefAtEnd : clefAtStart;
	const lines = rows.length;
	return { lead, lines, clefsAtLead: lines === 0 ? 0 : clefs / lines, staves: stavesOf(rows) };
}

/** Staff lines stand this many working pixels apart at least and at most, and a staff's four spaces differ by no more than `UNEVEN`. */
const LEAST_SPACE = 3;
const MOST_SPACE = 16;
const UNEVEN = 2;

/** The staves among the voting lines, given by their rows from the top down: five in a row with four even spaces between them. */
export function stavesOf(rows: readonly number[]): number {
	let staves = 0;
	for (let i = 0; i + 4 < rows.length; ) {
		const spaces = [1, 2, 3, 4].map((k) => rows[i + k] - rows[i + k - 1]);
		const [least, most] = [Math.min(...spaces), Math.max(...spaces)];
		const staff = least >= LEAST_SPACE && most <= MOST_SPACE && most - least <= UNEVEN;
		if (staff) staves++;
		i += staff ? 5 : 1;
	}
	return staves;
}

/** The ink that is not staff line within `LINE_BAND` rows of the line, over columns [from, to). */
function inkNear(
	ink: Uint8Array,
	thin: Uint8Array,
	width: number,
	height: number,
	row: number,
	t: number,
	from: number,
	to: number
): number {
	let count = 0;
	for (let x = Math.max(0, from); x < Math.min(width, to); x++) {
		const centre = Math.round(row + x * t);
		const y0 = Math.max(0, centre - LINE_BAND);
		const y1 = Math.min(height, centre + LINE_BAND + 1);
		for (let y = y0; y < y1; y++) {
			const i = y * width + x;
			count += ink[i] - thin[i];
		}
	}
	return count;
}

function transpose(a: Uint8Array, width: number, height: number): Uint8Array {
	const out = new Uint8Array(a.length);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) out[x * height + y] = a[y * width + x];
	return out;
}
