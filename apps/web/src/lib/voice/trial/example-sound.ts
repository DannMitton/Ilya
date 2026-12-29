/**
 * THE STAND-IN for the example recording: [i] sung, a silence, [i] in fry, made from pulses through three resonances. It is NOT a singer and not a
 * model to imitate; the screen says so beside the button. Dann's recording replaces this file.
 */
const SUNG_S = 2;
const REST_S = 0.7;
const FRY_S = 2.5;
export const EXAMPLE_SECONDS = SUNG_S + REST_S + FRY_S;

const RESONANCES: readonly (readonly [number, number, number])[] = [[290, 60, 1], [2200, 110, 0.35], [2900, 150, 0.2]];

/** The samples, at rate `sr`, peak 0.6. Pure, so a test can read them. */
export function exampleSamples(sr: number): Float32Array {
	const n = Math.floor(EXAMPLE_SECONDS * sr);
	const source = new Float32Array(n);
	const pulses = (from: number, to: number, hz: (t: number) => number, gain: number) => {
		for (let t = from; t < to; t += 1 / hz(t)) {
			const fade = Math.min(1, (t - from) / 0.08, (to - t) / 0.15);
			source[Math.floor(t * sr)] = gain * Math.max(0, fade);
		}
	};
	pulses(0, SUNG_S, (t) => 147 * (1 + 0.012 * Math.sin(2 * Math.PI * 5.5 * t)), 0.5);
	const fryAt = SUNG_S + REST_S;
	pulses(fryAt, fryAt + FRY_S, (t) => 38 + 1.5 * Math.sin(2 * Math.PI * 1.3 * t), 1);
	const out = new Float32Array(n);
	for (const [hz, width, level] of RESONANCES) {
		const r = Math.exp((-Math.PI * width) / sr);
		const a = 2 * r * Math.cos((2 * Math.PI * hz) / sr);
		let y1 = 0;
		let y2 = 0;
		for (let i = 0; i < n; i++) {
			const y = source[i] + a * y1 - r * r * y2;
			y2 = y1;
			y1 = y;
			out[i] += level * (1 - r) * y;
		}
	}
	let peak = 0;
	for (const x of out) peak = Math.max(peak, Math.abs(x));
	return peak > 0 ? out.map((x) => (0.6 * x) / peak) : out;
}

/** Plays it, from a tap. Returns the way to stop it; `ended` runs once, however it ends. */
export function playExample(ended: () => void): () => void {
	let ctx: AudioContext | undefined;
	let done = false;
	const stop = () => {
		if (done) return;
		done = true;
		void ctx?.close();
		ended();
	};
	try {
		ctx = new AudioContext();
		void ctx.resume();
		const samples = exampleSamples(ctx.sampleRate);
		const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
		buffer.getChannelData(0).set(samples);
		const node = ctx.createBufferSource();
		node.buffer = buffer;
		node.connect(ctx.destination);
		node.onended = stop;
		node.start();
	} catch {
		stop(); // no audio on this device: the description says what the example holds
	}
	return stop;
}
