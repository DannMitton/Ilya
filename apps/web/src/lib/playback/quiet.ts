/**
 * The one way another part of Ilya stops playback: the microphone is about to
 * open, and a sounding song would be recorded with the singer's vowel
 * (`voice/engine/live.ts`). Its own file, so VOICE takes none of the player with it.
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
