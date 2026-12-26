/**
 * The sounds of playback (N.152): the piano that plays the voice line, and the click.
 *
 * THE PIANO IS A RECORDED ONE (`piano.ts`). The click, and the piano that stands in
 * when the recordings cannot be had (a first visit on a failing connection), are
 * SYNTHESIZED from oscillators, noise, and filters. Every number here is JUDGEMENT;
 * `LEVEL` was set from measured loudness (`tools/playback-sounds`).
 *
 * ONE SOUND FOR NOW. Dann took out the flute, saxophone, choir, and synthesizer,
 * and the menu that chose among them, on 2026-12-26 "until we can access a free
 * library of better samples". To bring a sound back: add its name to `SOUND_IDS`
 * and its maker to `VOICES`, or its recordings beside the piano's; the player already takes the name of the sound. The
 * four, the menu, and its strings are in the commit 9caf7e4c.
 */

import { strikePiano, type Piano } from './piano';

export const SOUND_IDS = ['piano'] as const;
export type SoundId = (typeof SOUND_IDS)[number];
/** The piano, because the singer is listening here instead of going to one. */
export const DEFAULT_SOUND: SoundId = 'piano';

export interface Strike {
	midi: number;
	/** On the context's clock. */
	at: number;
	seconds: number;
	/** 1 for a plain note. */
	gain: number;
}

/** Each sound's level, so that all are about equally loud across the voice's range. */
const LEVEL: Record<SoundId, number> = { piano: 0.54 };

export const hzOfMidi = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

const noiseOf = new WeakMap<BaseAudioContext, AudioBuffer>();
/** Two seconds of white noise, made once for each context. */
function noise(ctx: BaseAudioContext): AudioBuffer {
	let buffer = noiseOf.get(ctx);
	if (!buffer) {
		buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		noiseOf.set(ctx, buffer);
	}
	return buffer;
}

/** One note's own gain, shaped: up in `attack`, down in `release` once the note is over. Returns when it is silent. */
function envelope(ctx: BaseAudioContext, out: AudioNode, s: Strike, peak: number, attack: number, release: number): { node: GainNode; end: number } {
	const node = ctx.createGain();
	const up = Math.min(attack, s.seconds / 2);
	const off = s.at + s.seconds;
	node.gain.setValueAtTime(0, s.at);
	node.gain.linearRampToValueAtTime(peak * s.gain, s.at + up);
	node.gain.setValueAtTime(peak * s.gain, off);
	node.gain.linearRampToValueAtTime(0, off + release);
	node.connect(out);
	return { node, end: off + release };
}

function run<T extends AudioScheduledSourceNode>(node: T, from: number, to: number): T {
	node.start(from);
	node.stop(to);
	return node;
}

type Voice = (ctx: BaseAudioContext, out: AudioNode, s: Strike, hz: number, level: number) => void;

const VOICES: Record<SoundId, Voice> = {
	/* Eight partials, a little sharp as a real string's are, each fading by itself: the high ones first, and
	   every one sooner on a high note than on a low one. */
	piano(ctx, out, s, hz, level) {
		const { node, end } = envelope(ctx, out, s, level, 0.004, 0.18);
		const life = 5 * 2 ** (-(s.midi - 48) / 18);
		for (let n = 1; n <= 8; n++) {
			const f = n * hz * Math.sqrt(1 + 0.0004 * n * n);
			if (f > ctx.sampleRate / 2.2) break;
			const osc = ctx.createOscillator();
			const fade = ctx.createGain();
			osc.frequency.value = f;
			fade.gain.setValueAtTime(0.5 / n ** 1.15, s.at);
			fade.gain.setTargetAtTime(0, s.at, life / (1 + 0.45 * (n - 1)) / 2);
			osc.connect(fade).connect(node);
			run(osc, s.at, end);
		}
		const hammer = ctx.createBufferSource();
		const felt = ctx.createBiquadFilter();
		const knock = ctx.createGain();
		hammer.buffer = noise(ctx);
		felt.type = 'lowpass';
		felt.frequency.value = Math.min(3000, hz * 4);
		knock.gain.setValueAtTime(0.18, s.at);
		knock.gain.setTargetAtTime(0, s.at, 0.012);
		hammer.connect(felt).connect(knock).connect(node);
		run(hammer, s.at, s.at + 0.1);
	},
};

/** Sound one note into `out`, on the recorded `piano` where there is one. Everything it makes stops by itself. */
export function strike(ctx: BaseAudioContext, out: AudioNode, sound: SoundId, s: Strike, piano: Piano | null = null): void {
	if (!(s.seconds > 0)) return;
	if (piano) return strikePiano(ctx, out, piano, s);
	VOICES[sound](ctx, out, s, hzOfMidi(s.midi), LEVEL[sound]);
}

/** One click, dry and short like a woodblock. The first beat of a bar is higher and louder. */
export function click(ctx: BaseAudioContext, out: AudioNode, at: number, first: boolean): void {
	const osc = ctx.createOscillator();
	const fade = ctx.createGain();
	osc.type = 'triangle';
	osc.frequency.value = first ? 2100 : 1400;
	fade.gain.setValueAtTime(0, at);
	fade.gain.linearRampToValueAtTime(first ? 0.5 : 0.3, at + 0.001);
	fade.gain.setTargetAtTime(0, at + 0.001, 0.014);
	osc.connect(fade).connect(out);
	run(osc, at, at + 0.12);
}
