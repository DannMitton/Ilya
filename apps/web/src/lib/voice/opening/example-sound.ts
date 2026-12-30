/**
 * The example a singer hears before the fry test: [i] sung on G2, a pause, then the same [i] in vocal fry. It is Dann's own voice, cut from the
 * audio files published with the dissertation (Mitton 2020, method on p. 80; source file vvv2019-01-03_04_i_02.wav), with the fry raised and the
 * background noise softened. Dann approved this cut on 2026-12-29 (02:49 UTC).
 */
import exampleUrl from './example-i.mp3';

/** Where the fry begins in the recording, in seconds. */
export const FRY_AT = 3.15;

/**
 * Plays it, from a tap. `onfry` runs once as the fry begins, and `onend` once at its end, or at once where it cannot play, so the singer is never
 * stuck behind it. Returns the way to stop it, after which neither runs. An audio element, so an iPhone's silent switch doesn't mute it.
 */
export function playExample(onfry: () => void, onend: () => void): () => void {
	const audio = new Audio(exampleUrl);
	let done = false;
	let fried = false;
	const finish = () => {
		if (done) return;
		done = true;
		onend();
	};
	audio.ontimeupdate = () => {
		if (done || fried || audio.currentTime < FRY_AT) return;
		fried = true;
		onfry();
	};
	audio.onended = finish;
	audio.onerror = finish;
	audio.play().catch(finish);
	return () => {
		done = true;
		audio.pause();
	};
}
