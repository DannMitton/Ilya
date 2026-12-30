/**
 * THE THREE WAYS INTO A FRY, one for each try (Dann 2026-12-30 01:49 and 01:51 UTC): copy a sound, find a feeling, or let the air through. The door comes first (01:52). A singer
 * who has already met it, in the opening or under a fry that was slow to come, gets the next cue at the first miss; after the third, the door again. The test fry and the vowels
 * share one round, so no cue comes back before the other two have had their turn.
 */
import type { CircleWord } from './words';

export const FRY_CUES = ['door', 'pops', 'bubbles'] as const satisfies readonly CircleWord[];

export function createFryCues() {
	let at = $state(0);
	let met = false;
	return {
		/** The cue of this try: after a miss, and under a fry that is slow to come. */
		get now(): CircleWord {
			return FRY_CUES[at];
		},
		/** The singer has read the present cue. */
		meet: () => void (met = true),
		/** A try gave no fry. */
		miss() {
			if (met) at = (at + 1) % FRY_CUES.length;
			met = true;
		},
		/** A new visit to the opening, or to the test fry without it. */
		start(opening: boolean) {
			at = 0;
			met = opening;
		}
	};
}
export type FryCues = ReturnType<typeof createFryCues>;
