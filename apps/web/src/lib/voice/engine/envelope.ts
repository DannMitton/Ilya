/**
 * The take's spectral envelope, which every picker reads (`extract.ts`, `open-extract.ts`, `path-extract.ts`): the averaged magnitude
 * spectrum of the pre-emphasized take, smoothed by its cepstrum. The frequency limits the pickers share are here too.
 */
import { cepstralEnvelopeDb, hann, rfftMag } from './dsp';

/** Pre-emphasis of every spectrum the engine takes with a fixed coefficient (`burg.ts` works its own out from a frequency). */
const PREEMPH = 0.97;
const FRAME_MS = 25, NFFT = 4096;
/** The cepstrum is kept up to this quefrency, which smooths away structure finer than `RESOLUTION_HZ`. */
const LIFTER_MS = 8;
/** Two peaks closer than this are one peak to this instrument: 1 / 0.008 s. */
export const RESOLUTION_HZ = 1000 / LIFTER_MS;
/** How far a peak stands above its surroundings, in dB, before a picker takes it on the envelope's word alone. */
export const PROM_DB = 3;
/** Where the pickers look for fR1, in Hz. */
export const F1R: [number, number] = [150, 1200];
/** The highest fR2 a picker looks for, in Hz. */
export const F2_CEILING = 3000;
/** The highest envelope peak the open and path pickers read, in Hz: above `F2_CEILING`, so that a third resonance near it is seen. */
export const PEAK_CEILING = 3500;

export function preemph(y: Float64Array): Float64Array {
	const o = new Float64Array(y.length); o[0] = y[0];
	for (let i = 1; i < y.length; i++) o[i] = y[i] - PREEMPH * y[i - 1];
	return o;
}

/** The envelope in dB, and the frequency of each of its points in Hz. */
export function spectralEnvelope(y: Float64Array, sr: number) {
	const ye = preemph(y);
	const fl = Math.floor((FRAME_MS / 1000) * sr), hop = fl >> 1, w = hann(fl);
	const half = NFFT / 2 + 1, avg = new Float64Array(half); let nf = 0;
	for (let s = 0; s + fl <= ye.length; s += hop) {
		const fr = new Float64Array(fl);
		for (let i = 0; i < fl; i++) fr[i] = ye[s + i] * w[i];
		const mag = rfftMag(fr, NFFT);
		for (let k = 0; k < half; k++) avg[k] += mag[k];
		nf++;
	}
	for (let k = 0; k < half; k++) avg[k] /= nf;
	const env = cepstralEnvelopeDb(avg, sr, LIFTER_MS, NFFT);
	const freqs = new Float64Array(half);
	for (let k = 0; k < half; k++) freqs[k] = (k * sr) / NFFT;
	return { env, freqs };
}

/** The frequency of the peak at point `k`, read between the points by a parabola through its neighbours. */
export function parabolic(env: Float64Array, freqs: Float64Array, k: number): number {
	if (k > 0 && k < env.length - 1) {
		const a = env[k - 1], b = env[k], c = env[k + 1], d = a - 2 * b + c;
		const delta = d !== 0 ? (0.5 * (a - c)) / d : 0;
		return freqs[k] + delta * (freqs[1] - freqs[0]);
	}
	return freqs[k];
}
