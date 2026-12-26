/**
 * The squircle on every stop the cursor can take: a note, a rest, and a gap's caret, in one colour and stroke (Dann 2026-09-28).
 *
 * `ringBox` in `selection-ring.ts` makes a note's and a rest's. This holds what the Loupe needs besides: how wide a caret's ring may be, and when a
 * ring may not bound a caret's space.
 */

import { RING_PAD_X, RING_STROKE } from './selection-ring';

/** A span of drawn ink across the stave, in native units. */
export interface InkSpan {
	left: number;
	right: number;
}

/**
 * The room a caret's ring has: from the caret's line at `x` to the nearest ink on either side, in native units, and 0 where ink stands on the line.
 *
 * It reads every entry's ink and not only the gap's two neighbours, because the order along the stave is not certain where a measure opens on a
 * rest. `leftEdge` is the body's own left edge, since the opening barline is not drawn; `rightEdge` is the closing barline, or the body's right
 * edge. A ring may cut a beam (Dann 2026-09-14), so the caller passes no beams.
 */
export function inkRoom(x: number, ink: readonly InkSpan[], leftEdge: number, rightEdge: number): number {
	let left = x - leftEdge;
	let right = rightEdge - x;
	for (const k of ink) {
		if (k.right <= x) left = Math.min(left, x - k.right);
		else if (k.left >= x) right = Math.min(right, k.left - x);
		else return 0;
	}
	return Math.min(left, right);
}

/**
 * A caret ring's least reach from its caret, to the stroke's OUTER edge: the
 * arrowhead's half-base, a stroke of air around it, and the stroke.
 */
export function caretRingFloor(armHalf: number): number {
	return armHalf + RING_STROKE * 1.5;
}

/**
 * The half-width of a caret's ring, to its stroke's centre, in a `room` measured by `inkRoom`, and whether the room is short of the ring's floor.
 *
 * It gets the padding a notehead gets, `RING_PAD_X` past each end of the arrowhead. `RING_MIN_W` does not apply: it widens a bare notehead's ring,
 * and a caret's is meant to be narrow.
 *
 * It never touches a neighbour's ink. Where it would, it narrows to leave half a stroke of air, and never below its floor. The spacing search
 * gives every caret that floor where it can, and the caller reports a room that is still short.
 */
export function caretRingHalf(room: number, armHalf: number): { half: number; short: boolean } {
	const floor = caretRingFloor(armHalf);
	return {
		half: Math.max(floor - RING_STROKE / 2, Math.min(armHalf + RING_PAD_X, room - RING_STROKE)),
		short: room < floor,
	};
}

/**
 * A taken entry's ring as a caret's boundary: its two outer edges, or null where the ring may not stand as one.
 *
 * A measure that opens on a rest draws that rest in the carried panel, left of the body, so its ring stands wholly left of the measure's window,
 * where there are no carets. Read as a boundary, it put two carets on one x with nothing between them.
 */
export function ringBoundary(
	r: { x: number; width: number; stroke: number } | null,
	windowLeft: number,
): InkSpan | null {
	if (!r || r.x + r.width < windowLeft) return null;
	return { left: r.x - r.stroke / 2, right: r.x + r.width + r.stroke / 2 };
}
