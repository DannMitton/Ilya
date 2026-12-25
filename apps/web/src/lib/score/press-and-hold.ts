/**
 * The Corrections panel's press-and-hold repeat. Holding a stepper arrow or a pitch verb repeats it, and nothing else takes a
 * hold: on the page and in the Loupe the platform uses a long press for text selection and context menus. Each caller holds
 * its own timers.
 *
 * The first fire is the click's. The hold repeats only after 400 ms, so a tap is never a tap plus a repeat; 110 ms between
 * repeats is about nine a second, which walks a line at reading speed.
 *
 * `pointerup`, `pointercancel`, and `pointerleave` all end it: a repeat that outlived the finger would run to the end of the
 * part.
 */

export const HOLD_DELAY = 400;
export const HOLD_EVERY = 110;

export interface PressAndHold {
	/** Wraps a verb as a `pointerdown` handler that repeats it while held. */
	onhold: (fire: () => void) => (e: PointerEvent) => void;
	/** Ends any hold in flight. `dismissLoupe` calls it. */
	stopHold: () => void;
}

export function createPressAndHold(): PressAndHold {
	let holdTimer: ReturnType<typeof setTimeout> | null = null;
	let holdBeat: ReturnType<typeof setInterval> | null = null;

	function stopHold(): void {
		if (holdTimer !== null) clearTimeout(holdTimer);
		if (holdBeat !== null) clearInterval(holdBeat);
		holdTimer = null;
		holdBeat = null;
	}

	function onhold(fire: () => void) {
		return (e: PointerEvent) => {
			stopHold();
			const target = e.currentTarget as HTMLElement | null;
			if (!target || (target as HTMLButtonElement).disabled) return;
			const end = () => {
				stopHold();
				target.removeEventListener('pointerup', end);
				target.removeEventListener('pointercancel', end);
				target.removeEventListener('pointerleave', end);
			};
			target.addEventListener('pointerup', end);
			target.addEventListener('pointercancel', end);
			target.addEventListener('pointerleave', end);
			holdTimer = setTimeout(() => {
				holdBeat = setInterval(fire, HOLD_EVERY);
			}, HOLD_DELAY);
		};
	}

	return { onhold, stopHold };
}
