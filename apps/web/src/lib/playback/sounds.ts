/**
 * The sounds a singer can choose for playback (N.152): piano, flute, saxophone,
 * choir, synthesizer, the five Dann named on 2026-09-17.
 *
 * EVERY SOUND IS SYNTHESIZED in the browser, from oscillators, noise, and filters.
 * Nothing is downloaded, so playback works offline and starts at once, and no
 * sample library's licence enters the project. The cost is realism: these stand in
 * for the instruments. A recorded set can replace `strike` without touching the
 * player. Every number here is JUDGEMENT; `LEVEL` was set from measured loudness
 * (`tools/playback-sounds`), so changing the sound does not change the volume.
 */

export const SOUND_IDS = ['piano', 'flute', 'saxophone', 'choir', 'synthesizer'] as const;
export type SoundId = (typeof SOUND_IDS)[number];
/** The piano, because the singer is listening here instead of going to one. */
export const DEFAULT_SOUND: SoundId = 'piano';
export const isSoundId = (x: unknown): x is SoundId => (SOUND_IDS as readonly unknown[]).includes(x);

export interface Strike {
	midi: number;
	/** On the context's clock. */
	at: number;
	seconds: number;
	/** 1 for a plain note. */
	gain: number;
}

/** Each sound's level, so all five are about equally loud across the voice's range. */
const LEVEL: Record<SoundId, number> = { piano: 0.54, flute: 0.25, saxophone: 0.35, choir: 0.86, synthesizer: 0.48 };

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

const waves = new WeakMap<BaseAudioContext, Map<string, PeriodicWave>>();
/** A wave whose harmonics have these strengths, the fundamental first. */
function wave(ctx: BaseAudioContext, name: string, harmonics: readonly number[]): PeriodicWave {
	let made = waves.get(ctx);
	if (!made) waves.set(ctx, (made = new Map()));
	let w = made.get(name);
	if (!w) made.set(name, (w = ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]))));
	return w;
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

/** Vibrato that arrives after the note has settled, on every given pitch. */
function vibrato(ctx: BaseAudioContext, targets: readonly AudioParam[], s: Strike, end: number, hz: number, cents: number): void {
	if (s.seconds < 0.4) return;
	const lfo = ctx.createOscillator();
	const depth = ctx.createGain();
	lfo.frequency.value = hz;
	depth.gain.setValueAtTime(0, s.at + 0.2);
	depth.gain.linearRampToValueAtTime(cents, s.at + 0.6);
	lfo.connect(depth);
	for (const t of targets) depth.connect(t);
	run(lfo, s.at, end);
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

	flute(ctx, out, s, hz, level) {
		const { node, end } = envelope(ctx, out, s, level, 0.06, 0.09);
		const osc = ctx.createOscillator();
		osc.setPeriodicWave(wave(ctx, 'flute', [1, 0.42, 0.16, 0.05, 0.02]));
		osc.frequency.value = hz;
		osc.connect(node);
		run(osc, s.at, end);
		vibrato(ctx, [osc.detune], s, end, 5, 9);
		const air = ctx.createBufferSource();
		const band = ctx.createBiquadFilter();
		const breath = ctx.createGain();
		air.buffer = noise(ctx);
		air.loop = true;
		band.type = 'bandpass';
		band.frequency.value = hz * 2;
		band.Q.value = 1.2;
		breath.gain.setValueAtTime(0.12, s.at);
		breath.gain.setTargetAtTime(0.035, s.at, 0.08);
		air.connect(band).connect(breath).connect(node);
		run(air, s.at, end);
	},

	/* A bright reed behind a filter that opens as the note speaks. */
	saxophone(ctx, out, s, hz, level) {
		const { node, end } = envelope(ctx, out, s, level, 0.04, 0.08);
		const osc = ctx.createOscillator();
		const bell = ctx.createBiquadFilter();
		osc.setPeriodicWave(wave(ctx, 'saxophone', [0.8, 1, 0.75, 0.62, 0.4, 0.32, 0.22, 0.16, 0.12, 0.08, 0.06, 0.04]));
		osc.frequency.value = hz;
		osc.detune.setValueAtTime(-25, s.at);
		osc.detune.linearRampToValueAtTime(0, s.at + 0.05);
		bell.type = 'lowpass';
		bell.Q.value = 0.8;
		bell.frequency.setValueAtTime(hz * 2, s.at);
		bell.frequency.linearRampToValueAtTime(Math.min(6000, hz * 7), s.at + 0.09);
		osc.connect(bell).connect(node);
		run(osc, s.at, end);
		vibrato(ctx, [osc.detune], s, end, 5.2, 12);
	},

	/* Five voices, none quite in tune with another, through the resonances of an [ɑ]. The direct path keeps the
	   sung pitch present where it rises past the first resonance. */
	choir(ctx, out, s, hz, level) {
		// Its resonances swell as the pitch climbs toward them, so the level comes down as they do.
		const even = 10 ** ((-0.45 * Math.max(0, s.midi - 57)) / 20);
		const { node, end } = envelope(ctx, out, s, level * even, 0.12, 0.25);
		const throat = ctx.createGain();
		const pitches: AudioParam[] = [];
		for (const cents of [-11, -5, 0, 6, 12]) {
			const osc = ctx.createOscillator();
			osc.type = 'sawtooth';
			osc.frequency.value = hz;
			osc.detune.value = cents;
			osc.connect(throat);
			run(osc, s.at, end);
			pitches.push(osc.detune);
		}
		for (const [f, q, g] of [[700, 6, 0.55], [1100, 8, 0.4], [2700, 12, 0.12]] as const) {
			const resonance = ctx.createBiquadFilter();
			const share = ctx.createGain();
			resonance.type = 'bandpass';
			resonance.frequency.value = f;
			resonance.Q.value = q;
			share.gain.value = g;
			throat.connect(resonance).connect(share).connect(node);
		}
		const direct = ctx.createBiquadFilter();
		const share = ctx.createGain();
		direct.type = 'lowpass';
		direct.frequency.value = hz * 1.5;
		share.gain.value = 0.16;
		throat.connect(direct).connect(share).connect(node);
		vibrato(ctx, pitches, s, end, 5.4, 14);
	},

	synthesizer(ctx, out, s, hz, level) {
		const { node, end } = envelope(ctx, out, s, level, 0.015, 0.12);
		const filter = ctx.createBiquadFilter();
		filter.type = 'lowpass';
		filter.Q.value = 2;
		filter.frequency.setValueAtTime(Math.min(9000, hz * 8), s.at);
		filter.frequency.setTargetAtTime(Math.min(4000, hz * 3), s.at, 0.15);
		filter.connect(node);
		for (const [type, cents, g] of [['sawtooth', -6, 0.4], ['sawtooth', 6, 0.4], ['square', 0, 0.2]] as const) {
			const osc = ctx.createOscillator();
			const share = ctx.createGain();
			osc.type = type;
			osc.frequency.value = hz;
			osc.detune.value = cents;
			share.gain.value = g;
			osc.connect(share).connect(filter);
			run(osc, s.at, end);
		}
	},
};

/** Sound one note into `out`. Everything it makes stops by itself. */
export function strike(ctx: BaseAudioContext, out: AudioNode, sound: SoundId, s: Strike): void {
	if (!(s.seconds > 0)) return;
	VOICES[sound](ctx, out, s, hzOfMidi(s.midi), LEVEL[sound]);
}
