/**
 * The Pulse-Register Detector (engine spec §3): is this buffer vocal fry? Six
 * conditions, c3 to c8, on the pulses' spacing, decay, and count, and on the
 * spectrum. It answers yes or no, never how good the fry is.
 */
import { mean, median, std, welchPSD } from './dsp';
import { pulseEnvelope, pulsePeaks } from './pulses';

function spectralFlatness(y: Float64Array, sr: number, lo = 100, hi = 4000): number {
	const { freqs, psd } = welchPSD(y, sr, 2048);
	let logsum = 0, sum = 0, n = 0;
	for (let k = 0; k < freqs.length; k++) if (freqs[k] >= lo && freqs[k] <= hi) { const p = psd[k] + 1e-20; logsum += Math.log(p); sum += p; n++; }
	return Math.exp(logsum / n) / (sum / n);
}

/**
 * The in-buffer proxy SNR: the [100, 4000] Hz signal band against a 5-10 kHz
 * noise band inside the same sample. Not a room SNR; that is measured across
 * two buffers in `readiness.ts` and the two thresholds are not transferable.
 *
 * Returns `null` when the question cannot be asked (item 1.4b).
 */
function snrDb(y: Float64Array, sr: number): number | null {
	const { freqs, psd } = welchPSD(y, sr, 2048);
	let sigSum = 0, sigN = 0; const noise: number[] = [];
	const hiNoise = Math.min(sr / 2 - 200, 10000);
	for (let k = 0; k < freqs.length; k++) {
		if (freqs[k] >= 100 && freqs[k] <= 4000) { sigSum += psd[k]; sigN++; }
		if (freqs[k] >= 5000 && freqs[k] <= hiNoise) noise.push(psd[k]);
	}
	// No band to measure noise in (any sample rate under 10.4 kHz), so there is no
	// answer. A stand-in number would pass c8 without a word.
	if (!noise.length) return null;
	// No bins in the signal band would make a NaN, which compares false.
	if (!sigN) return null;
	return 10 * Math.log10((sigSum / sigN + 1e-20) / (median(noise) + 1e-20));
}

export interface DetectorResult {
	/**
	 * Nothing that could be checked failed. A condition that could not be
	 * evaluated does not block: a device with a low sample rate would refuse every
	 * take. It is named in `undecided` instead.
	 */
	accept: boolean; nPulses: number; rateHz: number | null;
	/**
	 * Standard deviation over the mean of the inter-pulse intervals. For the log
	 * and the scoring tools: no condition reads it.
	 */
	cv: number | null;
	/** The median inter-pulse interval, in seconds. What `c3` judges. */
	medianIpi: number | null;
	/** Median absolute deviation of the intervals over their median. What `c5` judges. */
	dispersion: number | null;
	decay: number | null; flatness: number;
	/** `null` when the noise band could not be formed at this sample rate. */
	snrDb: number | null;
	/** Conditions evaluated and failed. Disjoint from `undecided`. */
	failed: string[];
	/**
	 * Conditions that could not be evaluated at all on this sample. A name in
	 * here must NEVER be reported to a singer as a fault: it says the
	 * instrument could not answer, not that the singer did something wrong.
	 */
	undecided: string[];
}

export function detect(y: Float64Array, sr: number): DetectorResult {
	const env = pulseEnvelope(y, sr), peaks = pulsePeaks(env, sr);
	let meanIpi = NaN, medIpi = NaN, cv = NaN, disp = NaN, rate = NaN, decay = NaN;
	if (peaks.length >= 2) {
		const ipi: number[] = [];
		for (let i = 1; i < peaks.length; i++) ipi.push((peaks[i] - peaks[i - 1]) / sr);
		meanIpi = mean(ipi); cv = std(ipi) / meanIpi;
		// The rate is the median's, as c3 judges it: on the mean, a missed pulse or two read a normal fry as slow or out of range (N.204 unit i, D1).
		medIpi = median(ipi); rate = 1 / medIpi; disp = median(ipi.map((x) => Math.abs(x - medIpi))) / medIpi;
		const ratios: number[] = [];
		for (let i = 0; i < peaks.length - 1; i++) {
			let lo = Infinity;
			for (let j = peaks[i]; j < peaks[i + 1]; j++) lo = Math.min(lo, env[j]);
			ratios.push(lo / (env[peaks[i]] + 1e-20));
		}
		decay = median(ratios);
	}
	const sf = spectralFlatness(y, sr), snr = snrDb(y, sr);
	// c3 and c5 read the median, and must change together. On the mean, one or two
	// long gaps where the picker missed a weak pulse refused five of Dann's
	// fourteen takes (2026-09-30). c3 on the median also refuses speech (6 to
	// 9 ms), which c5 cannot: speech is as regular as fry by its measure.
	const c3 = !isNaN(medIpi) && medIpi >= 0.0125 && medIpi <= 0.05;
	const c4 = !isNaN(decay) && decay < 0.4;
	// JUDGEMENT (2026-09-30): 0.75. Dann's fourteen takes read 0.06 to 0.57. What
	// refuses a modal voice is c4, the decay.
	const c5 = !isNaN(disp) && disp <= 0.75;
	const c6 = peaks.length >= 8;
	const c7 = sf <= 0.3;
	// 12 dB: an excellent fry at 30 cm from an iMac in a normal room reads 12.4 to
	// 16.5 by this ratio (Dann accepted it 2026-07-01; the spec's 20 dB was set on
	// ideal material). `null` means undecided, and is not `false`.
	const c8 = snr === null ? null : snr >= 12;
	const conds: Record<string, boolean | null> = { c3_ipi: c3, c4_decay: c4, c5_cv: c5, c6_count: c6, c7_flat: c7, c8_snr: c8 };
	const entries = Object.entries(conds);
	return {
		accept: entries.every(([, v]) => v !== false),
		nPulses: peaks.length, rateHz: isNaN(rate) ? null : rate, cv: isNaN(cv) ? null : cv,
		medianIpi: isNaN(medIpi) ? null : medIpi, dispersion: isNaN(disp) ? null : disp,
		decay: isNaN(decay) ? null : decay, flatness: sf, snrDb: snr,
		failed: entries.filter(([, v]) => v === false).map(([k]) => k),
		undecided: entries.filter(([, v]) => v === null).map(([k]) => k),
	};
}
