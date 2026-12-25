/**
 * loupe-carets.ts: where the Loupe's carets stand, and how they are drawn. A caret is the mark of a GAP, a place between two entries where a new one can go.
 *
 * THE POSITION RULE (Dann 2026-09-17, `docs/memory/OPEN.md`, THE CARET, clause 6): a caret stands in the middle of the space it names. That space is bounded
 * by drawn ink, never by a tap rectangle: a note's own marks, the taken note's squircle, or a barline for the first and last gaps. Where a measure has no
 * barline of its own, the body's edge stands in. Where the first or last space is too small for a caret, the BARLINE moves: nothing else is placed from it,
 * while a note also carries its beam, tie, and ledger lines.
 *
 * KNOWN LIMIT: a gap between two notes whose space is too small still puts its caret at the middle, so the caret can touch a beam or a note's ink.
 *
 * A gap whose neighbour has no readable ink falls back to the edge between the two tap rectangles, which the renderer lays side by side.
 */
import { HIT_REACH, IPA_INK } from '@ilya/score-parser';
import type { Cursor } from './entry';
import { drawnSpan, ownMarks, type Staff } from './event-ink';
import { CARET_ROOM_SP, SQUIRCLE_CLEARANCE_SP, type InkSpan, type MeasureWindow, type Vertical } from './loupe';
import { entryGroup, RING_STROKE, ringBox, type RingBox } from './selection-ring';
import { caretRingFloor, inkRoom, ringBoundary } from './stop-ring';

/** One caret: the entry it follows (`null` before the first), and its x in the render's own units. */
interface Caret {
	after: string | null;
	x: number;
}

/** The arrowhead's half-base, in stave spaces, and how far the mark runs past the stave. */
const ARM_HALF_SP = 0.34;
const ARM_LENGTH_SP = 0.6;

/** The air the body keeps past the measure on each side, whatever is taken, so the drawing does not change width as the cursor steps. */
const caretMargin = (gap: number): number => gap * CARET_ROOM_SP + gap * SQUIRCLE_CLEARANCE_SP;

/** A taken note's ring, in the render's units, or null where the event is not in this render. */
export function ringOf(system: Element, id: string): RingBox | null {
	const hit = hitOf(system, id);
	const group = hit ? entryGroup(hit) : null;
	return hit && group ? ringBox(hit, group, id) : null;
}

const hitOf = (system: Element, id: string): Element | null => system.querySelector(`[data-hit="${CSS.escape(id)}"]`);

/** An entry's own ink. A rest stands in an unnamed group with no handle of its own: its glyph follows its tap rectangle. */
function inkOf(system: Element, id: string): InkSpan | null {
	const own = drawnSpan(ownMarks(system, system.querySelector(`[data-event-id="${CSS.escape(id)}"]`), id));
	const beside = own ? null : hitOf(system, id)?.nextElementSibling;
	return own ?? (beside ? drawnSpan([beside]) : null);
}

interface CaretInput {
	/** The render, mounted, so its ink can be measured. */
	system: Element;
	staff: Staff;
	positions: readonly Cursor[];
	/** What the body shows of the measure. */
	view: MeasureWindow;
	opening: Vertical | null;
	closing: { inner: number; right: number } | null;
	/** The taken entry, or null for a drawing that is only measured. */
	takenId: string | null;
}

export interface CaretPlan {
	carets: Caret[];
	/** The carets for no selection, then for each entry taken in turn: the spacing must hold for them all. */
	placements: Caret[][];
	/** Each caret's room for a ring, as a share of the least a ring needs. */
	ringRooms: { after: string | null; room: number }[];
	/** The room at an x, for the taken caret's ring. */
	roomAt: (x: number) => number;
	/** How far each barline moves out to give its caret room. */
	openingNudge: number;
	closingNudge: number;
	/** The body's edges, wide enough for every caret of every placement. */
	left: number;
	right: number;
	armHalf: number;
}

export function placeCarets({ system, staff, positions, view, opening, closing, takenId }: CaretInput): CaretPlan {
	const { gap } = staff;
	const armHalf = gap * ARM_HALF_SP;
	const clearance = gap * SQUIRCLE_CLEARANCE_SP;
	const least = armHalf * 2 + gap * 0.3;
	const last = positions.length - 1;
	const plan: CaretPlan = {
		carets: [],
		placements: [],
		ringRooms: [],
		roomAt: () => 0,
		openingNudge: 0,
		closingNudge: 0,
		left: view.left - caretMargin(gap),
		right: view.right + caretMargin(gap),
		armHalf,
	};
	if (positions.length <= 1) return plan;

	const inks = new Map<string, InkSpan | null>();
	for (const p of positions) if (p.kind === 'entry') inks.set(p.id, inkOf(system, p.id));

	/** The carets while `taken` wears the ring whose edges are `ring`. */
	const place = (taken: string | null, ring: InkSpan | null): Caret[] => {
		const entryAt = (i: number): string | null => {
			const p = positions[i];
			return p?.kind === 'entry' ? p.id : null;
		};
		const leftEdge = (i: number, air: number): number | null => {
			if (i === 0) return opening ? opening.x : null;
			const id = entryAt(i - 1);
			if (id === null) return null;
			return id === taken && ring ? ring.right + air : (inks.get(id)?.right ?? null);
		};
		const rightEdge = (i: number, air: number): number | null => {
			if (i === last) return closing ? closing.inner : null;
			const id = entryAt(i + 1);
			if (id === null) return null;
			return id === taken && ring ? ring.left - air : (inks.get(id)?.left ?? null);
		};
		return positions.flatMap((p, i): Caret[] => {
			if (p.kind !== 'gap') return [];
			let left = leftEdge(i, clearance);
			let right = rightEdge(i, clearance);
			/* The air beside a squircle is given up where it would leave no room for the caret itself. */
			if (left !== null && right !== null && right - left < least) {
				left = leftEdge(i, 0);
				right = rightEdge(i, 0);
			}
			if (i === 0) left ??= view.left - caretMargin(gap);
			if (i === last) right ??= view.right + caretMargin(gap);
			if (left !== null && right !== null) {
				const short = least - (right - left);
				if (i === 0 && opening && short > 0) {
					plan.openingNudge = Math.max(plan.openingNudge, short);
					left -= short;
				} else if (i === last && closing && short > 0) {
					plan.closingNudge = Math.max(plan.closingNudge, short);
					right += short;
				}
				return [{ after: p.after, x: (left + right) / 2 }];
			}
			const before = entryAt(i - 1);
			const after = entryAt(i + 1);
			const beforeHit = before === null ? null : hitOf(system, before);
			const afterHit = after === null ? null : hitOf(system, after);
			if (i === 0) return [{ after: p.after, x: plan.left }];
			if (i === last) return [{ after: p.after, x: plan.right }];
			if (beforeHit) return [{ after: p.after, x: Number(beforeHit.getAttribute('x')) + Number(beforeHit.getAttribute('width')) }];
			if (afterHit) return [{ after: p.after, x: Number(afterHit.getAttribute('x')) }];
			return [];
		});
	};

	plan.placements.push(place(null, null));
	plan.carets = plan.placements[0];
	for (const id of inks.keys()) {
		const box = ringOf(system, id);
		if (!box) continue;
		const carets = place(id, ringBoundary({ ...box, stroke: RING_STROKE }, view.left));
		plan.placements.push(carets);
		if (id === takenId) plan.carets = carets;
	}

	/* The body widens to hold every caret whole, arrowheads included. */
	const xs = plan.placements.flat().map((m) => m.x);
	if (xs.length > 0) {
		const reach = armHalf + gap * 0.15;
		plan.left = Math.min(plan.left, Math.min(...xs) - reach);
		plan.right = Math.max(plan.right, Math.max(...xs) + reach);
	}

	const entryInk = [...inks.values()].flatMap((ink) => ink ?? []);
	const end = closing ? closing.inner + plan.closingNudge : plan.right;
	plan.roomAt = (x) => inkRoom(x, entryInk, plan.left, end);
	plan.ringRooms = plan.placements[0].map((m) => ({ after: m.after, room: plan.roomAt(m.x) / caretRingFloor(armHalf) }));
	return plan;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function svg(name: string, attributes: Record<string, string | number>): Element {
	const el = document.createElementNS(SVG_NS, name);
	for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, String(value));
	return el;
}

/**
 * The carets' markup: a fine line past the stave at both ends, each end an arrowhead pointing in, in a quiet grey (Dann 2026-09-17: the squircle is the one
 * coloured mark). Each has a clear tap rectangle at least 44 px wide on screen at `scale`.
 */
export function caretsMarkup(carets: readonly Caret[], { staffTop, gap }: Staff, lineWidth: number, scale: number): string {
	if (carets.length === 0) return '';
	const armHalf = gap * ARM_HALF_SP;
	const staffBottom = staffTop + 4 * gap;
	const top = staffTop - gap * ARM_LENGTH_SP;
	const bottom = staffBottom + gap * ARM_LENGTH_SP;
	const hitHalf = Math.max(gap, 22 / scale);
	const hitTop = staffTop - HIT_REACH * gap;
	const all = svg('g', { 'data-loupe-carets': '', class: 'loupe-carets' });
	const ink = svg('g', { opacity: '0.32' });
	all.appendChild(ink);
	for (const { after, x } of carets) {
		all.appendChild(
			svg('rect', {
				'data-loupe-gap': after ?? '',
				x: x - hitHalf,
				y: hitTop,
				width: hitHalf * 2,
				height: staffBottom + HIT_REACH * gap - hitTop,
				fill: 'transparent',
				'pointer-events': 'all',
				cursor: 'pointer',
			}),
		);
		ink.appendChild(svg('line', { x1: x, y1: top, x2: x, y2: bottom, stroke: IPA_INK, 'stroke-width': lineWidth > 0 ? lineWidth : 1, 'pointer-events': 'none' }));
		for (const [base, tip] of [[top, staffTop], [bottom, staffBottom]]) {
			ink.appendChild(svg('path', { d: `M ${x - armHalf},${base} L ${x + armHalf},${base} L ${x},${tip} Z`, fill: IPA_INK, 'pointer-events': 'none' }));
		}
	}
	return all.outerHTML;
}
