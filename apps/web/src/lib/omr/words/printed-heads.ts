/**
 * Where each notehead is printed, found in the page's ink.
 *
 * homr's place for a note can be a staff space and a half to the left of the head (`natural-signs.ts` met the same thing). A syllable is
 * laid on the note it stands nearest, so a place that far off gives it to the wrong one: Grechaninov op. 20 no. 4 prints «ритъ» under the
 * first note of a beamed pair, and homr's places put it nearer the second.
 *
 * HOW. The note's pitch, the clef, and the staff's lines give the height its head stands at. Along that height, either side of homr's
 * place, a filled head or an open one is looked for by its shape. The notes of a system are then given their heads together, so that they
 * keep their order and no two take one head: the least total cost, where a head costs its distance from where homr's places usually stand
 * from the heads on this system, and what its shape lacks. A note for which nothing is found keeps homr's place, moved by the system's usual distance.
 *
 * Pure.
 */
import type { GreyPage } from '../grey-page';
import { linesBeyond, type Staff } from '../staff-geometry';
import { median } from '$lib/median';

/** The measures, in staff spaces, but for the shares and costs. JUDGEMENT, tried on 38 scanned and typeset songs (2026-12-28). */
const HEAD = {
	/** How far left and right of homr's place a head is looked for. */
	left: 2,
	right: 6.5,
	/** The least shape that is a head at all, 0 to 1. */
	least: 0.62,
	/** homr's heights stand within 1.7 of the staff's own on the notes' staff, and 4 or more away on another. */
	otherStaff: 3,
	/** Two heads of one voice stand at least this far apart. */
	apart: 1.15,
	/** What a shape that is no head at all costs, what a staff space of distance costs, and what a note left at homr's place costs. */
	unlike: 2.5,
	far: 0.22,
	none: 1.4,
	/** A head narrower than this is a cue note's. The voice's own heads measured 1.0 to 1.3, and cue notes 0.55 to 0.7. */
	small: 0.75,
	/** What a staff space costs a note that is looked for between two heads. */
	farBetween: 0.03,
};

/** One note to look for: where homr put it, and its height in steps above the staff's bottom line. */
export interface HeadSought {
	x: number;
	y: number;
	step: number;
}

/** The row a head of this height stands on, at column `x`. */
function heightOf(staff: Staff, x: number, step: number): number {
	const lines = linesBeyond(staff, x);
	return lines[4] - (step * (lines[4] - lines[0])) / 8;
}

/** The share of ink in a box about (x, y), whose half sides are `w` and `h`. */
function share(page: GreyPage, ink: number, x: number, y: number, w: number, h: number): number {
	const [x0, x1, y0, y1] = [x - w, x + w, y - h, y + h].map(Math.round);
	if (x0 < 0 || y0 < 0 || x1 >= page.width || y1 >= page.height) return 0;
	let dark = 0;
	for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) if (page.data[r * page.width + c] < ink) dark++;
	return dark / ((x1 - x0 + 1) * (y1 - y0 + 1));
}

/**
 * How much the ink about (x, y) is like a head, filled or open: 1 is a head, 0 is paper. An open head is heavy at the upper left and the
 * lower right, closed at its sides, and has paper in its other two corners. A beam or a rest runs on past the head's sides, or past one of them where it ends.
 */
function shape(page: GreyPage, ink: number, x: number, y: number, s: number): number {
	const at = (dx: number, dy: number, w: number, h: number): number => share(page, ink, x + dx * s, y + dy * s, w * s, h * s);
	const filled = at(0, 0, 0.42, 0.26);
	let open = 0;
	if (filled < 0.75) {
		const heavy = Math.min(at(-0.2, -0.28, 0.12, 0.08), at(0.22, 0.3, 0.12, 0.08));
		const closed = Math.min(at(-0.54, 0.04, 0.08, 0.1), at(0.56, -0.04, 0.08, 0.1));
		const paper = 1 - Math.max(at(0.3, -0.22, 0.06, 0.06), at(-0.32, 0.24, 0.06, 0.06));
		open = 0.95 * (0.5 * heavy + 0.2 * closed + 0.3 * paper) - (heavy < 0.5 ? 0.3 : 0);
	}
	const beside = Math.max(0, Math.min(at(-1.05, 0, 0.15, 0.3), at(1.05, 0, 0.15, 0.3)) - 0.4);
	const runsOn = Math.max(at(-1.6, 0, 0.5, 0.26), at(1.6, 0, 0.5, 0.26)) > Math.max(0.55, 0.85 * filled) ? 1 : 0;
	return Math.max(filled, open) - Math.max(beside, runsOn);
}

/**
 * Whether the head at `x` is printed small, as a cue note's is beside the voice's own, for a translation with another count of syllables
 * (Borodin, «Спящая княжна»): the ink from one side to the other, a little over and a little under the middle, where no staff line runs.
 */
function isSmall(page: GreyPage, ink: number, staff: Staff, x: number, step: number): boolean {
	const s = staff.space;
	const y = heightOf(staff, x, step);
	const reach = Math.round(0.8 * s);
	const across = (dy: number): number => {
		const row = Math.round(y + dy * s) * page.width;
		let [a, b] = [Infinity, -Infinity];
		for (let c = Math.max(0, Math.round(x) - reach); c <= Math.min(page.width - 1, Math.round(x) + reach); c++) if (page.data[row + c] < ink) [a, b] = [Math.min(a, c), c];
		return b < a ? 0 : (b - a + 1) / s;
	};
	return Math.max(across(-0.22), across(0.22)) < HEAD.small;
}

/** Whether the ink at (x, y) is the near half of a head one step up or down: paper on the one side of the middle, and on the other ink that goes on past where a head here would end. */
function ofNextStep(page: GreyPage, ink: number, x: number, y: number, s: number): boolean {
	const at = (dy: number): number => share(page, ink, x, y + dy * s, 0.25 * s, 0.06 * s);
	return [-1, 1].some((side) => at(-0.36 * side) < 0.5 && Math.min(at(0.55 * side), at(0.7 * side)) > 0.8);
}

/** Whether the ink at (x, y) is a flat's bowl: a stroke rises from its left side. A head's stem rises from the right, and one on the left goes down. */
function isFlat(page: GreyPage, ink: number, x: number, y: number, s: number): boolean {
	const rises = (side: -1 | 1, from: number): boolean => {
		for (let d = from * s; d <= 0.8 * s; d++) if (share(page, ink, x + side * d, y - 1.2 * s, 0, 0.7 * s) > 0.9) return true;
		return false;
	};
	return rises(-1, 0) && !rises(1, 0.25);
}

/** The heads near one note, or between two columns: the best column of each run of columns that look like one. */
function headsNear(page: GreyPage, ink: number, staff: Staff, note: HeadSought, from = note.x - HEAD.left * staff.space, to = note.x + HEAD.right * staff.space): { x: number; look: number }[] {
	const s = staff.space;
	const out: { x: number; look: number }[] = [];
	for (let x = Math.round(from); x <= to; x++) {
		const y = heightOf(staff, x, note.step);
		const look = Math.max(...[-0.15, 0, 0.15].map((d) => shape(page, ink, x, y + d * s, s)));
		if (look < HEAD.least) continue;
		if (ofNextStep(page, ink, x, y, s) || isFlat(page, ink, x, y, s)) continue;
		const last = out.at(-1);
		if (last && x - last.x < 0.7 * s) {
			if (look > last.look) [last.x, last.look] = [x, look];
		} else out.push({ x, look });
	}
	return out;
}

/** One pass: each note's head, or null, with homr's places taken to stand `usual` left of the heads. */
function assign(notes: readonly HeadSought[], heads: readonly { x: number; look: number }[][], s: number, usual: number, far = HEAD.far): (number | null)[] {
	interface Way {
		cost: number;
		x: number;
		head: number | null;
		from: Way | null;
	}
	let ways: Way[] = [{ cost: 0, x: -Infinity, head: null, from: null }];
	notes.forEach((n, i) => {
		const next: Way[] = [];
		const choices = [...heads[i].map((h) => ({ x: h.x, head: h.x as number | null, cost: HEAD.unlike * (1 - h.look) + far * Math.abs((h.x - n.x) / s - usual) })), { x: n.x + usual * s, head: null, cost: HEAD.none }];
		for (const c of choices) {
			// A note left where homr put it bounds nothing: its place is not known.
			const best = ways.filter((w) => c.head === null || w.x + HEAD.apart * s <= c.x).sort((a, b) => a.cost - b.cost)[0];
			if (best) next.push({ cost: best.cost + c.cost, x: c.head === null ? best.x : c.x, head: c.head, from: best });
		}
		ways = next;
	});
	const out: (number | null)[] = [];
	for (let w: Way | null = ways.sort((a, b) => a.cost - b.cost)[0]; w?.from; w = w.from) out.unshift(w.head);
	return out;
}

/** Each note's place across the page, for the notes of one system in the order the voice sings them, whether its head was `seen`, and whether it is `small`. `ink` is the grey a glyph is darker than. */
export function printedHeads(page: GreyPage, ink: number, staff: Staff, notes: readonly HeadSought[]): { x: number; seen: boolean; small: boolean }[] {
	const unknown = (): { x: number; seen: boolean; small: boolean }[] => notes.map((n) => ({ x: n.x, seen: false, small: false }));
	// Notes whose heights say that they were read from another staff: on a photograph the voice's notes can be laid on the piano's.
	if (notes.length > 0 && median(notes.map((n) => Math.abs(n.y - heightOf(staff, n.x, n.step)))) > HEAD.otherStaff * staff.space) return unknown();
	const heads = notes.map((n) => headsNear(page, ink, staff, n));
	const offsets = (at: readonly (number | null)[]): number[] => at.flatMap((x, i) => (x === null ? [] : [(x - notes[i].x) / staff.space]));
	const first = offsets(assign(notes, heads, staff.space, 0.5));
	const usual = first.length > 0 ? median(first) : 0;
	const found = assign(notes, heads, staff.space, usual);
	// Where most heads can't be found, the ones that were are not to be trusted either (a page homr read as one long line of notes).
	if (found.filter((x) => x === null).length > notes.length / 2) return unknown();
	// homr can put two notes on one place, and the wrong one of them may have taken the one head near it. A note still without a head is looked
	// for all the way between the heads on its two sides, then once more with the note on either side set free.
	const between = (first: number, end: number): boolean => {
		if (first < 0 || end > notes.length) return false;
		// Before the first note and after the last there is no head to stop at: a signature stands on one side, and the staff ends on the other.
		const from = first > 0 ? found[first - 1] : notes[0].x - (HEAD.left + HEAD.apart) * staff.space;
		const to = end < notes.length ? found[end] : staff.x1;
		if (from === null || to === null) return false;
		const run = notes.slice(first, end);
		const near = run.map((n) => headsNear(page, ink, staff, n, from + HEAD.apart * staff.space, to - HEAD.apart * staff.space));
		const at = assign(run, near, staff.space, usual, HEAD.farBetween);
		if (at.includes(null)) return false;
		at.forEach((x, k) => (found[first + k] = x));
		return true;
	};
	for (let i = 0; i < notes.length; i++) {
		if (found[i] !== null) continue;
		let end = i;
		while (end < notes.length && found[end] === null) end++;
		if (!between(i, end) && !between(i - 1, end + 1) && !between(i - 1, end)) between(i, end + 1);
		i = end;
	}
	return notes.map((n, i) => ({ x: found[i] ?? n.x + usual * staff.space, seen: found[i] !== null, small: found[i] !== null && isSmall(page, ink, staff, found[i]!, n.step) }));
}
