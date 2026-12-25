/**
 * How many beams the page prints between one note and the next (lane 195).
 *
 * homr reads a note's value from its stem and beams together, and in a group whose beams change from note to note it can
 * settle on one value for them all: Mussorgsky, «Где ты, звёздочка?», bar 6, prints two sixty-fourths, a thirty-second,
 * and a sixteenth under one beam group, and homr read four sixty-fourths. The bar then comes out short. The beams are
 * thick straight bars between the stems, far thicker than a staff line and far thinner than a notehead, so they can be
 * counted off the page: four, then three, then two.
 *
 * How: a stem is a column of ink at least two and a third staff spaces tall and no wider than two fifths of one, beside
 * its notehead. Between two stems next to each other, in every column, the runs of ink of a beam's thickness on the
 * stems' far side from the heads are counted, and the count most columns give stands, for the half nearer each stem on
 * its own, because a beam can stop short of one of them. A note's value is the greater of the counts on its two sides.
 * Where a stem is not found, or the columns disagree, there is no answer.
 */
import type { GreyPage } from './tuplet-number';

const INK = 140;

/** The beams counted on each side of a note; null where they cannot be. */
export interface BeamCount {
	left: number | null;
	right: number | null;
}

interface Stem {
	x0: number;
	x1: number;
	top: number;
	bottom: number;
}

/** The runs of ink down one column between two heights: where each starts and how long it is. */
function runsDown(page: GreyPage, x: number, top: number, bottom: number): { y: number; h: number }[] {
	const out: { y: number; h: number }[] = [];
	if (x < 0 || x >= page.width) return out;
	let from = -1;
	for (let y = Math.max(0, top); y <= Math.min(page.height, bottom + 1); y++) {
		const ink = y <= bottom && y < page.height && page.data[y * page.width + x] < INK;
		if (ink && from < 0) from = y;
		if (!ink && from >= 0) {
			out.push({ y: from, h: y - from });
			from = -1;
		}
	}
	return out;
}

/** The stem beside a notehead, or null. */
function stemOf(page: GreyPage, at: { x: number; y: number }, space: number): Stem | null {
	const found: Stem[] = [];
	let open: Stem | null = null;
	for (let x = Math.round(at.x - 1.2 * space); x <= Math.round(at.x + 1.2 * space); x++) {
		// The run may begin at the head and run down, or end at it and run up.
		const run = runsDown(page, x, Math.round(at.y - 6 * space), Math.round(at.y + 6 * space)).find((r) => r.h >= 2.33 * space && r.y <= at.y + 1.2 * space && r.y + r.h >= at.y - 1.2 * space);
		if (run && open) {
			open.x1 = x;
			open.top = Math.min(open.top, run.y);
			open.bottom = Math.max(open.bottom, run.y + run.h);
		} else if (run) open = { x0: x, x1: x, top: run.y, bottom: run.y + run.h };
		else if (open) {
			found.push(open);
			open = null;
		}
	}
	if (open) found.push(open);
	const stems = found.filter((s) => s.x1 - s.x0 + 1 <= 0.4 * space);
	const off = (s: Stem) => Math.abs((s.x0 + s.x1) / 2 - at.x);
	return stems.sort((a, b) => off(a) - off(b))[0] ?? null;
}

/** The count at least seven columns in ten give, or null. */
function agreed(counts: readonly number[]): number | null {
	if (counts.length === 0) return null;
	for (const n of new Set(counts)) if (counts.filter((c) => c === n).length >= 0.7 * counts.length) return n;
	return null;
}

/**
 * For each note, the beams on its left and on its right, null where they cannot be counted; `places` are the notes' places
 * on the page in order, null for a rest, which carries none.
 */
export function countBeams(page: GreyPage, places: readonly ({ x: number; y: number } | null)[], space: number): BeamCount[] {
	const stems = places.map((p) => (p ? stemOf(page, p, space) : null));
	const out: BeamCount[] = places.map(() => ({ left: null, right: null }));
	for (let i = 0; i + 1 < places.length; i++) {
		const [p, q, a, b] = [places[i], places[i + 1], stems[i], stems[i + 1]];
		if (!p || !q || !a || !b || b.x0 - a.x1 < 0.4 * space || b.x0 - a.x1 > 9 * space) continue;
		const down = (s: Stem, at: { y: number }) => s.bottom - at.y > at.y - s.top;
		if (down(a, p) !== down(b, q)) continue;
		// Past the heads, on the side the stems run to.
		const top = down(a, p) ? Math.round(Math.max(p.y, q.y) + 0.8 * space) : Math.round(Math.min(a.top, b.top) - 0.5 * space);
		const bottom = down(a, p) ? Math.round(Math.max(a.bottom, b.bottom) + 0.5 * space) : Math.round(Math.min(p.y, q.y) - 0.8 * space);
		const counts: number[] = [];
		for (let x = a.x1 + 3; x <= b.x0 - 3; x++) counts.push(runsDown(page, x, top, bottom).filter((r) => r.h >= 0.38 * space && r.h <= 0.85 * space).length);
		const half = counts.length >> 1;
		out[i].right = agreed(counts.slice(0, half));
		out[i + 1].left = agreed(counts.slice(half));
	}
	return out;
}
