/**
 * motion-trial.ts: PROTOTYPE ONLY (open rulings, row 56), for `cloud-lane-213`. Not for a release branch.
 *
 * `?motion=blend`, `?motion=slide`, or `?motion=still` chooses one way for screens to change and for CONTROLS to open on a phone.
 * Without the parameter the app moves as it does today, so one build measures all four.
 *
 *   blend   The old screen dissolves into the new one, after the new one is ready. CONTROLS rises a short way and fades in.
 *   slide   The old page leaves and the new page enters from the side its tab is on. CONTROLS travels the whole way, more slowly.
 *   still   Nothing travels and nothing fades.
 *
 * `blend` and `slide` use the browser's own view transitions. The browser moves pictures of the two screens, so the real page never
 * moves and the hit areas that `layout-watch.ts` measures stay true. A browser without view transitions, or a reader who asks for
 * reduced motion, gets the change at once.
 */
import { tick } from 'svelte';

export type MotionTrial = 'blend' | 'slide' | 'still';

export function readTrial(search: string): MotionTrial | null {
	const value = new URLSearchParams(search).get('motion');
	return value === 'blend' || value === 'slide' || value === 'still' ? value : null;
}

export const motionTrial: MotionTrial | null = typeof location === 'undefined' ? null : readTrial(location.search);
if (motionTrial) document.documentElement.dataset.motion = motionTrial;

/** Change the screen the chosen way. Returns false where no trial is on, and the caller keeps today's motion. */
export function changeScreen(change: () => void, forward: boolean): boolean {
	if (!motionTrial) return false;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (motionTrial === 'still' || reduced || !document.startViewTransition) {
		change();
		return true;
	}
	document.documentElement.dataset.motionTo = forward ? 'next' : 'previous';
	document.startViewTransition(async () => {
		change();
		await tick();
	});
	return true;
}
