/**
 * The swipe that sends the Loupe away, and the pointers that must not (row 181 step 6; Fable's memo finding 2).
 *
 * MOVED OUT OF `routes/+page.svelte` (which is at its size ceiling) unchanged in what it does, and given one thing it lacked:
 * it counts the pointers down. The print strip takes a two-finger pinch (`LoupePrintStrip.svelte`); the second finger's
 * `pointerdown` used to overwrite where the gesture began, and the `pointerup` of either finger, 60 px lower, read as the
 * dismiss swipe and closed the Loupe under her hand. While two pointers are down, and for the `pointerup` that ends either, the
 * swipe test is skipped. `onSurface` is the flag the page's tap handlers read ("the gesture began on the loupe"), so a
 * pinch that drifts onto the drawn notes cannot place a syllable by the click that follows it.
 *
 * `.loupe` ALONE: the correction dock this also named is inside the Loupe now, and the only `.dock` left is the key ruler's
 * (`TranspositionDock.svelte`), where a downward drag must not close a Loupe that is open above it.
 *
 * A gesture that begins in the print's aperture or on its stretch handle (`[data-loupe-aperture]`) is never the swipe (lane A step 6).
 *
 * THE SWIPE IS THE PHONE'S GESTURE AND STAYS THERE (Dann, slice 4): a mouse dragged down the loupe would dismiss it, which
 * nobody on a desk does on purpose and everybody does by accident while selecting. The desk's ways out are Escape and Close.
 */
import { isDismissSwipe } from '$lib/score/loupe';

export interface SwipeDeps {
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
	/** Where the last touch was lifted, before the browser's touch adjustment moved it (lane 154, see `tapPoint`). */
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
		/* A drag inside the aperture or on its handle pans or stretches it and is never the dismiss (lane A step 6). `#from` is cleared and
		   `onSurface` left true: the page's tap handlers still read that the gesture began on the loupe. NOT `stopPropagation`, which
		   would starve `onSurface`. Pointer capture is not enough: this listens at the window and tests coordinates only. */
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
	 * WHERE A TAP REALLY LANDED (lane 154). On a touch screen Chromium's touch adjustment moves the `click` a tap synthesizes to the centre of
	 * the clickable element it judges the finger meant. MEASURED at 390 px (phone project): a tap at the centre of a grace note's 4.5 px hit
	 * reached the page as a click at its principal's centre, 7 px right, so the Loupe opened on the principal and a grace note could not be
	 * taken by touch. The page already resolves a tap itself, nearest centre within a band in stave-spaces (`nearestTarget`, `loupe.ts`); it
	 * reads the point the finger was lifted at, which the browser does not move, and falls back to the click's own point for a mouse, a pen,
	 * a keyboard, or a click that is not the tap's.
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
