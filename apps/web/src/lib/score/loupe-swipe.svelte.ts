/**
 * The swipe that closes the Loupe, and the pointers that must not.
 *
 * It counts the pointers that are down. The print takes a pinch, and without the count the second finger moved the gesture's start, so lifting
 * either finger 60 px lower closed the Loupe. While two pointers are down, and for the `pointerup` that ends either, there is no swipe.
 * `onSurface` tells the page's tap handlers that the gesture began on the Loupe, so a pinch that drifts onto the notes places no syllable.
 *
 * Only `.loupe` counts. The key ruler (`TranspositionDock.svelte`) has a dock of its own, where a downward drag must not close a Loupe open above
 * it. Neither does a gesture that begins on the print or its handle (`[data-loupe-aperture]`).
 *
 * The swipe is the phone's alone. A mouse dragged down the Loupe is usually selecting something; the desktop has Escape and Close.
 */
import { isDismissSwipe } from '$lib/score/loupe';

interface SwipeDeps {
	phone(): boolean;
	open(): boolean;
	dismiss(): void;
}

export class LoupeSwipe {
	/** Whether the gesture now in flight started on the loupe. */
	onSurface = $state(false);
	#from: { x: number; y: number } | null = null;
	#down = new Set<number>();
	#pinch = false;
	/** Where the last touch was lifted, before the browser moved it (see `tapPoint`). */
	#lift: { x: number; y: number; at: number } | null = null;
	#deps: SwipeDeps;

	constructor(deps: SwipeDeps) {
		this.#deps = deps;
	}

	down(e: PointerEvent): void {
		this.#down.add(e.pointerId);
		const el = (e.target as Element | null)?.closest?.('.loupe');
		if (this.#down.size > 1) {
			// A second finger: a pinch or a two-finger gesture, never the swipe. It began on the surface if either finger did.
			this.#pinch = true;
			this.#from = null;
			this.onSurface = this.onSurface || !!el;
			return;
		}
		this.onSurface = !!el;
		/* A drag on the print or its handle moves or stretches it, and never closes the Loupe. `onSurface` stays true, because the gesture did
		   begin on the Loupe. `stopPropagation` would lose that. Pointer capture is not enough: this listens at the window. */
		const inAperture = !!(e.target as Element | null)?.closest?.('[data-loupe-aperture]');
		this.#from = el && !inAperture ? { x: e.clientX, y: e.clientY } : null;
	}

	up(e: PointerEvent): void {
		const from = this.#from;
		const pinched = this.#pinch;
		this.#down.delete(e.pointerId);
		if (this.#down.size === 0) this.#pinch = false;
		this.#from = null;
		this.#lift = e.pointerType === 'touch' && !pinched ? { x: e.clientX, y: e.clientY, at: e.timeStamp } : null;
		if (!pinched && this.#deps.phone() && from && this.#deps.open() && isDismissSwipe(e.clientX - from.x, e.clientY - from.y)) this.#deps.dismiss();
		/* Cleared on the NEXT frame, not here. The click that a tap synthesizes arrives after `pointerup`, and the flag has to still be standing when it does. */
		requestAnimationFrame(() => {
			if (this.#down.size === 0) this.onSurface = false;
		});
	}

	/**
	 * Where a tap landed. On a touch screen Chromium moves the click it makes from a tap to the centre of the clickable element it judges the
	 * finger meant. A grace note's target is 4.5 px wide, so a tap on its centre arrived on the main note beside it. The page finds the nearest
	 * note itself (`nearestTarget`), so it reads the point where the finger was lifted. A mouse, a pen, a keyboard, and a click that is not the
	 * tap's use the click's own point.
	 */
	tapPoint(e: MouseEvent): [number, number] {
		const lift = this.#lift;
		this.#lift = null;
		return lift && e.timeStamp - lift.at < 500 ? [lift.x, lift.y] : [e.clientX, e.clientY];
	}

	/** A gesture the browser takes away, most often to scroll something: it ends without a `pointerup`, so the flag would swallow one page tap. */
	cancel(e?: PointerEvent): void {
		if (e) this.#down.delete(e.pointerId);
		else this.#down.clear();
		if (this.#down.size === 0) this.#pinch = false;
		this.#from = null;
		this.onSurface = false;
	}
}
