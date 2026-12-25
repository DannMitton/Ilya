/**
 * The phone's three places for the card. It opens at `seat`, centred on the part of the page that shows, which keeps the singer's bar
 * clear. `top` pins it at the gutter; `bottom` pins its foot `foot` above the screen's. A tap on the header goes first to the edge farther from
 * the seat, then flips between the two. A swipe down closes the card.
 *
 * At the bottom the panel opens above the header and the music, which stay by the thumb (Dann 2026-11-01). Elsewhere it hangs below.
 */

export type LoupeEdge = 'seat' | 'top' | 'bottom';

/** Where a tap on the header sends the card. */
export function nextEdge(edge: LoupeEdge, seatCentreY: number, viewportHeight: number): 'top' | 'bottom' {
	if (edge === 'top') return 'bottom';
	if (edge === 'bottom') return 'top';
	return seatCentreY < viewportHeight / 2 ? 'bottom' : 'top';
}

/**
 * How far a finger may wander and still be a tap. A swipe that closes the
 * Loupe (`isDismissSwipe`, 56 px) is far past this, so one gesture is never
 * both; a browser that sends the click after a swipe is answered here.
 */
export const TAP_SLOP_PX = 10;

export function isTap(dx: number, dy: number): boolean {
	return Math.hypot(dx, dy) <= TAP_SLOP_PX;
}

/** The card's top in CSS pixels, for the places that hang from the top. */
export function cardTop(edge: LoupeEdge, seatTop: number, shiftY: number, gutter: number): number {
	return edge === 'top' ? gutter : seatTop + shiftY;
}

/**
 * The panel's room: what is left of the screen after the fixed part. From the
 * top or the seat that is below the card's bottom edge, less `foot`; from the
 * bottom it is above the fixed part, less the gutter and `foot`.
 */
export function panelRoom(
	edge: LoupeEdge,
	viewportHeight: number,
	foot: number,
	gutter: number,
	fixedHeight: number,
	seatTop: number,
	shiftY: number,
): number {
	if (edge === 'bottom') return Math.max(0, viewportHeight - foot - gutter - fixedHeight);
	return Math.max(0, viewportHeight - foot - (cardTop(edge, seatTop, shiftY, gutter) + fixedHeight));
}
