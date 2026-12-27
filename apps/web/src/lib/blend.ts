/**
 * How *Ilya* moves between screens: Blend (Dann, 2026-12-26 07:04 UTC, open rulings, row 56). The old screen melts into the new one, once the
 * new one is ready.
 *
 * It is the browser's own view transition. The browser fades pictures of the two screens, so the real page never moves, and the hit areas that
 * `score/layout-watch.ts` measures stay true. The length and the curve are in `app.css`.
 *
 * The change is made at once, with no fade, for a reader who asks for reduced motion and in a browser that has no view transitions.
 *
 * THE CHANGE RUNS A FRAME LATER, after the browser has taken its picture of the old screen. So whatever must follow the change goes inside
 * `change`, never after the call. A `blend` inside a `blend` joins the one that is running.
 */
import { tick } from 'svelte';

/** The longest the old screen stays while a part of the new one is fetched. The new screen then comes without that part. */
export const LONGEST_WAIT = 400;

/** What the change in hand waits for, or null between changes. */
let waits: Promise<unknown>[] | null = null;

const pause = (ms: number): Promise<void> => new Promise((go) => setTimeout(go, ms));

/** A click that the pictures caught goes to what lies under it. */
function passOn(e: MouseEvent): void {
	if (e.target !== document.documentElement) return;
	const aimed = document.elementFromPoint(e.clientX, e.clientY);
	if (!(aimed instanceof Element) || aimed === document.documentElement) return;
	aimed.closest<HTMLElement>('input, textarea')?.focus();
	aimed.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
}

const plain = (): boolean =>
	typeof document === 'undefined' ||
	typeof document.startViewTransition !== 'function' ||
	matchMedia('(prefers-reduced-motion: reduce)').matches;

/** @param arriving Fetches what the new screen is made of, where that may not be here yet. */
export function blend(change: () => void, arriving?: () => Promise<unknown>): void {
	if (waits) {
		if (arriving) waits.push(arriving());
		return change();
	}
	if (plain()) return change();
	const move = document.startViewTransition(async () => {
		const mine: Promise<unknown>[] = (waits = arriving ? [arriving()] : []);
		try {
			change();
		} finally {
			waits = null;
		}
		if (mine.length > 0) {
			await Promise.race([Promise.allSettled(mine), pause(LONGEST_WAIT)]);
			await pause(0); // the page's own `{#await}` hears of it first
		}
		await tick();
	});
	let pressed = false;
	addEventListener('pointerdown', press, true);
	addEventListener('click', release, true);
	void move.finished.catch(() => {}).then(() => {
		removeEventListener('pointerdown', press, true);
		removeEventListener('click', release, true);
	});
	/** While the pictures fade, the browser gives every press to the root element. The fade ends, and the press goes where it was aimed. */
	function press(): void {
		pressed = true;
		move.skipTransition();
		addEventListener('click', passOn, { capture: true, once: true });
	}
	/** A press that was down before the change (Back, or a key, made it) comes up in the fade. It too goes where it was aimed, once the pictures are gone. */
	function release(e: MouseEvent): void {
		if (pressed || e.target !== document.documentElement) return;
		move.skipTransition();
		requestAnimationFrame(() => passOn(e));
	}
	// A second tap, or a hidden window, cuts a fade short. The screen has changed all the same.
	move.ready.catch(() => {});
}
