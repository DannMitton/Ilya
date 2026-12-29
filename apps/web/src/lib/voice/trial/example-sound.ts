/**
 * The example a singer hears before the fry test: [i] sung on G2, a pause, then the same [i] in vocal fry. It is Dann's own voice, cut from the
 * audio files published with the dissertation (Mitton 2020, method on p. 80; source file vvv2019-01-03_04_i_02.wav), with the fry raised and the
 * background noise softened. Dann approved this cut on 2026-12-29 (02:49 UTC).
 */
import exampleUrl from './example-i.mp3';

/** Plays it, from a tap. Returns the way to stop it; `ended` runs once, however it ends. An audio element, so an iPhone's silent switch doesn't mute it. */
export function playExample(ended: () => void): () => void {
	const audio = new Audio(exampleUrl);
	let done = false;
	const stop = () => {
		if (done) return;
		done = true;
		audio.pause();
		ended();
	};
	audio.onended = stop;
	audio.onerror = stop; // the description says what the example holds
	audio.play().catch(stop);
	return stop;
}
