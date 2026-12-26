/**
 * The recorded piano: a Steinway B, chosen by ear by Dann on 2026-12-26. Thirteen notes, about 1 MB in all, from the public
 * domain Versilian Community Sample Library (`static/sounds/piano/SOURCE.txt`), served from Ilya's own site. The service
 * worker fetches them in the background (`static/sw.js`), so they sound offline too.
 *
 * Each note of the song uses the nearest recording, at most two semitones away within the voice's range, played a little
 * faster or slower to reach its pitch. A note's length is the song's; the string's own fading is the recording's.
 */
import type { Strike } from './sounds';

/** The MIDI notes recorded: every fourth semitone, D2 to D6. */
export const RECORDED: readonly number[] = Array.from({ length: 13 }, (_, i) => 38 + 4 * i);
export const fileOf = (midi: number): string => `/sounds/piano/${midi}.mp3`;

export interface RecordedNote {
	midi: number;
	buffer: AudioBuffer;
	/** Seconds into the buffer at which the hammer strikes: browsers differ in how much of an MP3's lead-in they keep. */
	from: number;
}
export type Piano = readonly RecordedNote[];

/** Sets the recordings as loud as the computed piano they replaced, which the click was balanced against (`tools/playback-sounds`). */
const LEVEL = 1.5;

export function hammerAt(samples: Float32Array, rate: number): number {
	let top = 0;
	for (const v of samples) top = Math.max(top, Math.abs(v));
	const i = samples.findIndex((v) => Math.abs(v) > 0.03 * top);
	return Math.max(0, i / rate - 0.002);
}

export const nearest = (piano: Piano, midi: number): RecordedNote =>
	piano.reduce((best, n) => (Math.abs(n.midi - midi) < Math.abs(best.midi - midi) ? n : best));

let kept: Promise<Piano | null> | null = null;

/** The recordings, fetched and opened once a visit. Null where one could not be: the next call tries again. */
export function loadPiano(ctx: BaseAudioContext): Promise<Piano | null> {
	kept ??= Promise.all(
		RECORDED.map(async (midi) => {
			const reply = await fetch(fileOf(midi));
			if (!reply.ok) throw new Error(`${fileOf(midi)}: ${reply.status}`);
			const buffer = await ctx.decodeAudioData(await reply.arrayBuffer());
			return { midi, buffer, from: hammerAt(buffer.getChannelData(0), buffer.sampleRate) };
		})
	).catch(() => (kept = null));
	return kept;
}

export function strikePiano(ctx: BaseAudioContext, out: AudioNode, piano: Piano, s: Strike): void {
	const note = nearest(piano, s.midi);
	const source = ctx.createBufferSource();
	const gain = ctx.createGain();
	const off = s.at + s.seconds;
	/** The damper falls. */
	const damped = off + 0.18;
	source.buffer = note.buffer;
	source.playbackRate.value = 2 ** ((s.midi - note.midi) / 12);
	gain.gain.setValueAtTime(LEVEL * s.gain, s.at);
	gain.gain.setValueAtTime(LEVEL * s.gain, off);
	gain.gain.linearRampToValueAtTime(0, damped);
	source.connect(gain).connect(out);
	source.start(s.at, note.from);
	source.stop(damped);
}
