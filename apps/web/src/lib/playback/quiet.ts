/**
 * The one way another part of Ilya stops playback: VOICE is about to listen to the
 * room (`CalibrationWizard.svelte`) or to a vowel (`capture-ritual.svelte.ts`), and
 * a sounding song would be recorded with it. Its own file, so VOICE takes none of
 * the player with it. `engine/live.ts` may not call it: that file holds the
 * microphone's audio and imports nothing outside `voice/engine/`.
 */
let stop: (() => void) | null = null;

/** The player registers how it is paused; the returned function takes that back. */
export function onQuiet(fn: () => void): () => void {
	stop = fn;
	return () => {
		if (stop === fn) stop = null;
	};
}

/** Pause whatever is playing. Nothing happens when nothing is. */
export function quietPlayback(): void {
	stop?.();
}
