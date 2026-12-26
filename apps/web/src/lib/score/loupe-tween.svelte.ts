/**
 * The tween between the Loupe's two modes: about 220 ms into Corrections and 150 ms out. The mode pills are locked while it runs; Escape, the
 * swipe, and the chevron stay live. `prefers-reduced-motion` is honoured.
 *
 * The carets fade, to tell the singer that they are controls among the notes (Dann 2026-09-20). They are always in the strip, and a class on
 * the body (`.carets-on`) fades them. The stylesheet states the same two durations.
 *
 * The card's outline moves when the panel under the bar changes height. `animatePanel` animates it from the height before the change to the height
 * after, with the Web Animations API, because a CSS transition cannot start from `auto`.
 *
 * The notes and rests do not move: the spacing is found with the carets in place in both modes.
 */

/** The tween in, toward Corrections, in milliseconds. */
export const TWEEN_IN_MS = 220;
/** The tween out, toward Syllables, in milliseconds. */
export const TWEEN_OUT_MS = 150;
/** The one curve, for the carets and the card alike: the curve `loupe-rise` uses. */
const TWEEN_EASING = 'ease-out';

type TweenDirection = 'in' | 'out';

/** What the loupe shows: whether the carets are drawn, and whether the panel is open. */
interface TweenState {
	carets: boolean;
	panel: boolean;
}

/**
 * Which way a change runs, or null where nothing changed. A change in the
 * carets decides it, since they are what the ruling is about: they appearing
 * is in, and going is out. A change in the panel alone (the chevron in
 * Syllables mode) opens as in and shuts as out.
 */
export function tweenDirection(before: TweenState, next: TweenState): TweenDirection | null {
	if (before.carets !== next.carets) return next.carets ? 'in' : 'out';
	if (before.panel !== next.panel) return next.panel ? 'in' : 'out';
	return null;
}

export function tweenMs(direction: TweenDirection): number {
	return direction === 'in' ? TWEEN_IN_MS : TWEEN_OUT_MS;
}

/** Whether the system asks for no motion. */
export function reducedMotion(): boolean {
	return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

/**
 * The tween's state: which way it runs, and so whether the mode toggle is
 * locked. Under reduced motion `update` starts nothing, so nothing locks.
 * Fields are `$state`, so a template reading `direction` or `locked` re-runs
 * when the tween starts and when its timer ends it.
 */
export class ModeTween {
	direction = $state<TweenDirection | null>(null);
	#seen: TweenState | null = null;
	#timer: ReturnType<typeof setTimeout> | undefined;

	/** The mode toggle is locked while this is true. Escape, the swipe, and the chevron never read it. */
	get locked(): boolean {
		return this.direction !== null;
	}

	/**
	 * Called with the loupe's state each time it may have changed. The first
	 * call only records it, so a loupe raised in Syllables with its panel shut
	 * does not start a tween. Returns the direction a change began, or null.
	 */
	update(next: TweenState, reduced: boolean): TweenDirection | null {
		const before = this.#seen;
		this.#seen = { ...next };
		if (!before || reduced) return null;
		const direction = tweenDirection(before, next);
		if (!direction) return null;
		this.direction = direction;
		clearTimeout(this.#timer);
		this.#timer = setTimeout(() => (this.direction = null), tweenMs(direction));
		return direction;
	}

	/** The loupe is going away. */
	dispose(): void {
		clearTimeout(this.#timer);
		this.direction = null;
	}
}

/**
 * Move the card's perimeter: animate the panel region's height from `before`
 * (read before the DOM changed) to what it is now. Nothing runs where the
 * heights agree, where the browser has no `animate`, or under reduced motion.
 */
export function animatePanel(el: HTMLElement, before: number, direction: TweenDirection | null): void {
	if (!direction || typeof el.animate !== 'function') return;
	const after = el.offsetHeight;
	if (Math.abs(after - before) < 1) return;
	el.animate([{ height: `${before}px` }, { height: `${after}px` }], {
		duration: tweenMs(direction),
		easing: TWEEN_EASING,
	});
}
