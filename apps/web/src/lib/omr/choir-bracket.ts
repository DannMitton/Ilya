/**
 * Where a chorus takes over from the soloist (row 147; Dann 2026-12-26 07:07 UTC: "leave the chorus out").
 *
 * homr reads every staff, and the join keeps the top one (`first-part.ts`). In a vocal score that is the soloist until the soloist's last
 * system, and then the choir's sopranos, which came through as the singer's own part (Sadko, Song of the Varangian Guest).
 *
 * WHAT TELLS THEM APART is the choral bracket, the heavy vertical stroke an engraver draws beside a choir's staves and never beside a
 * soloist's. Where a soloist sings over a chorus, the bracket begins under the soloist's staff. Clefs, labels, and the count of staves do not tell:
 * the Indian Guest is a treble tenor before a treble chorus, a role's name can be one letter from a choir part's, and a soloist over a
 * chorus of three has as many staves as a chorus of four.
 *
 * THE RULE IS CAUTIOUS, because a wrong cut takes a singer's own music away and a missed one leaves what was there before. The part ends only
 * where the top staff AND the staff under it stand inside one bracket, from there to the end of the score, after the soloist has sung.
 * A chorus the soloist sings over, or comes back after, is left in, and so is a score that is a chorus from its first system.
 *
 * ONE HOUSE BRACKETS MORE: Prokofiev's Gambler (Boosey) puts the bracket round a group of small named roles too, as it would a crowd. That is why the
 * singer can bring the music back (`score/score-arrival.svelte.ts`, `chooseChorus`).
 *
 * Lengths are in staff spaces. Pure.
 */
import type { GreyPage } from './grey-page';
import { inkAt, linesBeyond, type InkLevels } from './staff-geometry';
import { median } from '$lib/median';
import type { PlacedStaff } from './words/underlay-band';

/** What stands at the left end of one system. */
export interface SystemEdge {
	/** The width of the stroke beside the voice's staff, in staff spaces: where a voice stands under it, the least of the two staves and the gap between. */
	stroke: number;
	/** Another single staff stands under the voice's: a second voice, or a choir part. Absent where the piano does, or nothing. */
	pair?: true;
	/** The bracket begins under the voice's staff: a soloist sings over the choir. */
	over?: true;
}

/** homr's box round a piano's two staves is about fifteen spaces tall, and round one staff four to six. */
const GRAND_SPACES = 9;
/** A bracket is looked for this far to the left of the staff's end, and this far inside it. */
const LOOK_LEFT = 4;
const LOOK_RIGHT = 0.6;
/** A stroke wider than this is no bracket: the desk beside a photographed page, or the shadow of its fold. */
const WIDEST = 1.1;
/** This share of a stroke's rows must be ink. */
const SOLID = 0.85;
/** A bracket may lean this much more or less than the page does (a share of its height). */
const LEAN = 0.02;

/** A stroke this wide is a bracket (measured on some 3,500 systems of nine vocal scores: two staves in one bracket mostly 0.40 to 0.70, two that are not at most 0.37), and one this narrow is not. What lies between says nothing. */
const BRACKET = 0.4;
const THIN = 0.3;
/** A voice whose own stroke is under this share of the stroke beside the staff below it stands outside that staff's bracket. */
const OUTSIDE = 0.65;
/** Heavy print and a soft photograph widen every line, so a bracket is also this many times as wide as the song's own thin line. */
const OVER_THIN = 1.4;

/** How far the staff falls for each column to the right, at its left end. */
const slopeOf = ({ staff }: PlacedStaff): number => (linesBeyond(staff, staff.x0 + 8 * staff.space)[2] - linesBeyond(staff, staff.x0)[2]) / (8 * staff.space);
/** The height of homr's box in staff spaces, without what the staff's own tilt adds to it. */
function spacesTall(s: PlacedStaff, page: GreyPage): number {
	const { xs, ls, space } = s.staff;
	const fall = Math.abs((ls[ls.length - 1][2] - ls[0][2]) / Math.max(1, xs[xs.length - 1] - xs[0]));
	return (s.box.h * page.height - fall * s.box.w * page.width) / space;
}
/** homr's box holds a piano's two staves. */
export const isGrand = (s: PlacedStaff, page: GreyPage): boolean => spacesTall(s, page) > GRAND_SPACES;

/** The widest upright stroke of ink that runs from `y0` to `y1` near column `x`, in pixels. `slope` is how far the stroke moves right for each row down. */
function strokeWidth(page: GreyPage, x: number, space: number, y0: number, y1: number, slope: number, level: number): number {
	const top = Math.max(0, Math.round(y0));
	const rows = Math.min(page.height, Math.round(y1)) - top;
	if (rows < space) return 0;
	const from = Math.max(0, Math.floor(x - LOOK_LEFT * space));
	const to = Math.ceil(x + LOOK_RIGHT * space);
	let widest = 0;
	/** A stroke has paper on both sides, so one that begins at the edge of the look is not measured. */
	const keep = (first: number, end: number) => {
		if (first > from && end - first <= WIDEST * space) widest = Math.max(widest, end - first);
	};
	for (let k = -4; k <= 4; k++) {
		const lean = slope + (k * LEAN) / 4;
		let first = -1;
		for (let c = from; c <= to; c++) {
			let hit = 0;
			for (let r = 0; r < rows; r++) {
				const at = Math.round(c + lean * (r - rows / 2));
				if (at >= 0 && at < page.width && inkAt(page, at, top + r, level)) hit++;
			}
			const solid = hit >= SOLID * rows;
			if (solid && first < 0) first = c;
			if (!solid && first >= 0) {
				keep(first, c);
				first = -1;
			}
		}
		if (first >= 0) keep(first, to + 1);
	}
	return widest;
}

/** The left edge of the system whose voice is staff `a`; `below` is the next staff down the page, or null. Null for a piano's staff: such a system has no voice. */
export function systemEdge(page: GreyPage, a: PlacedStaff, below: PlacedStaff | null, ink: InkLevels): SystemEdge | null {
	if (isGrand(a, page)) return null;
	const { space, x0 } = a.staff;
	const mine = linesBeyond(a.staff, x0);
	// A page that turns its staves by an angle turns its upright strokes by the same one.
	const slope = -slopeOf(a);
	const measure = (x: number, y0: number, y1: number) => strokeWidth(page, x, space, y0, y1, slope, ink.glyph) / space;
	const own = measure(x0, mine[0], mine[4]);
	if (!below || isGrand(below, page)) return { stroke: own };
	const next = linesBeyond(below.staff, below.staff.x0);
	const gap = measure((x0 + below.staff.x0) / 2, mine[4], next[0]);
	// No line joins the two staves: the one below begins another system.
	if (gap === 0) return { stroke: own };
	const under = measure(below.staff.x0, next[0], next[4]);
	return { stroke: Math.min(own, gap, under), pair: true, ...(under >= BRACKET && own < OUTSIDE * under ? { over: true as const } : {}) };
}

/**
 * The first system of the chorus that takes over from the soloist, as an index into the song's systems in order, or null where the score
 * shows none. Null or absent among `edges`: nothing is known of that system, or it has no voice.
 */
export function chorusStart(edges: readonly (SystemEdge | null | undefined)[]): number | null {
	const thin = median(edges.flatMap((e) => (e && !e.pair && e.stroke > 0 ? [e.stroke] : [])));
	const bracket = Math.max(BRACKET, OVER_THIN * (Number.isFinite(thin) ? thin : 0));
	const soloist = (e: SystemEdge): boolean => !e.pair || !!e.over || e.stroke < THIN;
	const last = edges.reduce((at, e, i) => (e && soloist(e) ? i : at), -1);
	if (last < 0) return null;
	const start = edges.findIndex((e, i) => i > last && !!e?.pair && e.stroke >= bracket);
	return start < 0 ? null : start;
}
