/**
 * The metronome mark printed after a heading (« Allegro agitato ♩ = 108 »): its note, told by its shape, and where its figures stand (N.178).
 *
 * A wrong number stated as printed is worse than none. So the mark is taken only where each part is plain: a note with a stem, the two bars
 * of « = », and two or three figures after them. What the figures say is the reader's to answer, more than once (`tempo-client.ts`). Whatever
 * is not plain is left, and the heading says only that a number stands there.
 *
 * It works on a strip of the page from the beginning of the heading rightward, drawn so that a staff space is `NUMBER_SPACE` pixels. Every length
 * is in staff spaces. Pure.
 */
import type { GreyPage } from '../grey-page';
import { inkOf, piecesOf } from './tempo-lift';
import type { ReadWord } from './tempo-list';

export const NUMBER_SPACE = 24;
/** The strip: this far past the heading's end, above its letters, and below them. */
export const STRIP = { long: 26, above: 2.6, below: 0.9 };

export interface PrintedNote {
	unit: 'half' | 'quarter' | 'eighth';
	dots: 0 | 1;
}

export interface NumberShape {
	note: PrintedNote;
	/** How many figures stand there. */
	count: number;
	/** Where they stand in the strip, and which pixels are theirs. */
	x: number;
	y: number;
	width: number;
	height: number;
	mine: Uint8Array;
}

interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
	label: number;
}

interface Note extends Omit<Box, 'label'> {
	labels: ReadonlySet<number>;
}

/** The note before « = »: its head, and the pieces a pale print broke off its stem. */
function noteBefore(all: readonly Box[], from: number, middle: number, sp: number): Note | null {
	const head = all.filter((q) => q.w >= 0.7 * sp && q.w <= 3.2 * sp && q.h >= 0.7 * sp && q.h <= 5 * sp && q.x + q.w <= from + 0.3 * sp && from - q.x - q.w < 2.2 * sp && Math.abs(q.y + q.h - middle) < 1.2 * sp).at(-1);
	if (!head) return null;
	const labels = new Set([head.label]);
	let { x, y } = head;
	let x1 = head.x + head.w;
	const y1 = head.y + head.h;
	for (let grown = true; grown; ) {
		grown = false;
		for (const q of all) {
			if (labels.has(q.label) || q.w > 1.2 * sp || q.x < x + 0.5 * sp || q.x > head.x + head.w + 0.15 * sp || q.y >= y || y - q.y - q.h > 0.3 * sp) continue;
			labels.add(q.label);
			y = q.y;
			x1 = Math.max(x1, q.x + q.w);
			grown = true;
		}
	}
	return y1 - y < 2 * sp || y1 - y > 5 * sp ? null : { x, y, w: x1 - x, h: y1 - y, labels };
}

/** What the note is, or null where its shape does not say plainly. */
function noteOf(b: Note, labels: Int32Array, W: number, sp: number): PrintedNote['unit'] | null {
	const at = (x: number, y: number) => b.labels.has(labels[(b.y + y) * W + b.x + x]);
	// The stem: the column with the most ink over the head.
	const over = Math.round(b.h - 1.3 * sp);
	if (over < 0.8 * sp) return null;
	const inColumn = (x: number) => {
		let n = 0;
		for (let y = 0; y < over; y++) if (at(x, y)) n++;
		return n;
	};
	let stem = 0;
	for (let x = 1; x < b.w; x++) if (inColumn(x) > inColumn(stem)) stem = x;
	if (inColumn(stem) < 0.75 * over) return null;
	let right = stem;
	while (right + 1 < b.w && inColumn(right + 1) >= 0.6 * over) right++;
	let left = stem;
	while (left > 0 && inColumn(left - 1) >= 0.6 * over) left--;
	// Its head stands at the stem's foot, to the left of it. A bracket has none.
	if (left < 0.6 * sp || left > 1.8 * sp) return null;
	for (let y = 0; y < over - 0.2 * sp; y++) for (let x = 0; x < left - 0.35 * sp; x++) if (at(x, y)) return null;
	let ink = 0;
	let hole = 0;
	const top = Math.round(b.h - 1.1 * sp);
	for (let x = 0; x < left; x++) {
		let first = -1;
		let last = -1;
		let n = 0;
		for (let y = top; y < b.h; y++) if (at(x, y)) (first < 0 && (first = y), (last = y), n++);
		if (first < 0) continue;
		ink += n;
		hole += last - first + 1 - n;
	}
	if (ink === 0) return null;
	const hollow = hole / (hole + ink);
	// A flag leaves the stem to its right, once for an eighth.
	const beyond = b.w - 1 - right;
	if (beyond > 0.35 * sp) {
		if (hollow > 0.1) return null;
		const x = right + Math.round(Math.min(0.3 * sp, beyond / 2));
		let runs = 0;
		for (let y = 0; y < over; y++) if (at(x, y) && (y === 0 || !at(x, y - 1))) runs++;
		return runs === 1 ? 'eighth' : null;
	}
	return hollow < 0.1 ? 'quarter' : hollow > 0.2 ? 'half' : null;
}

/** The mark in a heading's strip; `'unplain'` where one seems to stand there and its parts are not plain; null where there is none. */
export function numberShape(strip: GreyPage): NumberShape | 'unplain' | null {
	const sp = NUMBER_SPACE;
	const W = strip.width;
	const { labels, boxes } = piecesOf(inkOf(strip), W, strip.height);
	const all: Box[] = boxes.flatMap((b, i) => (b.ink < 6 ? [] : [{ x: b.x, y: b.y, w: b.w, h: b.h, label: i + 1 }])).sort((a, b) => a.x - b.x);
	const bars = all.filter((b) => b.w >= 0.45 * sp && b.w <= 1.8 * sp && b.h <= 0.5 * sp);
	let seen = false;
	for (const a of bars) {
		const b = bars.find((q) => q !== a && q.y - a.y >= 0.2 * sp && q.y - a.y <= 0.9 * sp && Math.min(a.x + a.w, q.x + q.w) - Math.max(a.x, q.x) >= 0.6 * Math.max(a.w, q.w));
		if (!b) continue;
		const from = Math.min(a.x, b.x);
		const to = Math.max(a.x + a.w, b.x + b.w);
		const note = noteBefore(all, from, (a.y + b.y + b.h) / 2, sp);
		if (!note) continue;
		seen = true;
		const unit = noteOf(note, labels, W, sp);
		if (!unit) continue;
		const dotted = all.some((q) => q.w <= 0.6 * sp && q.h <= 0.6 * sp && q.w >= 0.15 * sp && q.h >= 0.15 * sp && q.x >= note.x + note.w - (unit === 'eighth' ? sp : 0) && q.x + q.w <= from + 0.1 * sp && q.y >= note.y + note.h - 1.3 * sp);
		const figures = figuresAfter(all, to, (a.y + b.y + b.h) / 2, sp);
		if (!figures) continue;
		const x = Math.min(...figures.pieces.map((p) => p.x));
		const y = Math.min(...figures.pieces.map((p) => p.y));
		const width = Math.max(...figures.pieces.map((p) => p.x + p.w)) - x;
		const height = Math.max(...figures.pieces.map((p) => p.y + p.h)) - y;
		const own = new Set(figures.pieces.map((p) => p.label));
		const mine = new Uint8Array(width * height);
		for (let yy = 0; yy < height; yy++) for (let xx = 0; xx < width; xx++) if (own.has(labels[(y + yy) * W + x + xx])) mine[yy * width + xx] = 1;
		return { note: { unit, dots: dotted ? 1 : 0 }, count: figures.count, x, y, width, height, mine };
	}
	return seen ? 'unplain' : null;
}

/** A metronome goes no slower and no faster than this. */
const SLOWEST = 30;
const FASTEST = 240;
/** So many looks must give one number, and none another as long. */
export const LOOKS_AGREE = 3;

/** The number that the looks at `count` figures agree on, or null. */
export function agreedNumber(looks: readonly string[], count: number): number | null {
	const whole = looks.map((l) => l.trim()).filter((l) => l.length === count && /^[1-9]\d+$/.test(l));
	if (whole.length < LOOKS_AGREE || whole.some((l) => l !== whole[0])) return null;
	const n = Number(whole[0]);
	return n >= SLOWEST && n <= FASTEST ? n : null;
}

/** Whether the reader's words beside a heading show a number that is not among what was read plainly: figures, or « M.M. ». */
export function numberBeside(line: readonly ReadWord[], mark: Pick<ReadWord, 'x0' | 'x1' | 'y0' | 'y1'>, space: number): boolean {
	return line.some((w) => w.x1 > mark.x0 && w.x0 < mark.x1 + 14 * space && Math.abs(w.y1 - mark.y1) < space && (/(?<!\d)\d{2,3}[.)]*$/.test(w.text) || /M\.? ?M\.?/.test(w.text)) && w.conf >= 40 && (w.x0 >= mark.x1 - space || /[\p{L}(].*\d/u.test(w.text)));
}

/** The figures after « = »: two or three, of one height, and nothing that makes them a span (« 66–72 »). */
function figuresAfter(all: readonly Box[], from: number, middle: number, sp: number): { pieces: Box[]; count: number } | null {
	// A slur over them and a speck are neither.
	const right = all.filter((q) => q.x >= from - 1 && q.w <= 2 * sp && (q.w >= 0.2 * sp || q.h >= 0.6 * sp) && q.y < middle + 0.9 * sp && q.y + q.h > middle - 0.9 * sp);
	const groups: { x0: number; x1: number; y0: number; y1: number; pieces: Box[] }[] = [];
	let end = from + 3 * sp;
	for (const q of right) {
		const last = groups.at(-1);
		// Pieces over each other are one figure, and so are the two sides of a pale 0.
		if (last && (q.x < last.x1 - 0.1 * sp || (q.x <= last.x1 + 1 && q.x + q.w - last.x0 < 1.2 * sp))) {
			last.x1 = Math.max(last.x1, q.x + q.w);
			last.y0 = Math.min(last.y0, q.y);
			last.y1 = Math.max(last.y1, q.y + q.h);
			last.pieces.push(q);
		} else {
			if (q.x > end) break;
			groups.push({ x0: q.x, x1: q.x + q.w, y0: q.y, y1: q.y + q.h, pieces: [q] });
		}
		end = groups.at(-1)!.x1 + 1.3 * sp;
	}
	const figure = (g: (typeof groups)[0]) => g.y1 - g.y0 >= 0.75 * sp && g.y1 - g.y0 <= 2.1 * sp && g.x1 - g.x0 <= 1.6 * sp;
	let n = 0;
	while (n < groups.length && figure(groups[n]) && Math.abs(groups[n].y1 - groups[0].y1) < 0.4 * sp && Math.abs(groups[n].y1 - groups[n].y0 - (groups[0].y1 - groups[0].y0)) < 0.22 * sp) n++;
	if (n < 2 || n > 3) return null;
	const next = groups[n];
	// A stroke after the figures and more of them: a span, which no single number says.
	if (next && next.y1 - next.y0 < 0.45 * sp && next.x1 - next.x0 >= 0.4 * sp && (next.y0 + next.y1) / 2 < groups[0].y1 - 0.25 * sp) return null;
	return { pieces: groups.slice(0, n).flatMap((g) => g.pieces), count: n };
}
