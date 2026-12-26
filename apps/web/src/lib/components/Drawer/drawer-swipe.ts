/** The drawer's swipe, measured: reads the touch and the page, and leaves the decision to `gesture.ts`. */
import { readSwipe, type SwipeVerdict } from './gesture';

/**
 * Whether the box a touch began in can still scroll the way the thumb went. Walks from the touched element up to the drawer, because a station
 * body is a scroller inside a scroller and either may be mid-way. `>= 1`, because a fraction of a pixel at the end of a scroll is not room to move.
 */
function canScrollUnder(el: EventTarget | null, downward: boolean): boolean {
	for (let node = el instanceof Element ? el : null; node; node = node.parentElement) {
		if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) {
			const room = downward ? node.scrollTop : node.scrollHeight - node.clientHeight - node.scrollTop;
			if (room >= 1) return true;
		}
		if (node.classList.contains('drawer')) return false;
	}
	return false;
}

/** The two touch handlers of one surface. `blocked` is read when the touch ends. */
export function drawerSwipe(blocked: () => boolean, onswipe: (way: NonNullable<SwipeVerdict>) => void) {
	let start: { x: number; y: number; at: number; el: EventTarget | null } | null = null;
	return {
		begin(e: TouchEvent) {
			const touch = e.changedTouches[0];
			start = touch ? { x: touch.clientX, y: touch.clientY, at: Date.now(), el: e.target } : null;
		},
		end(e: TouchEvent) {
			const from = start;
			start = null;
			const touch = e.changedTouches[0];
			if (!from || !touch) return;
			const dy = touch.clientY - from.y;
			const way = readSwipe(
				{ dx: touch.clientX - from.x, dy, ms: Date.now() - from.at },
				{ blocked: blocked(), canScrollFurther: canScrollUnder(from.el, dy > 0) }
			);
			if (way) onswipe(way);
		},
	};
}
