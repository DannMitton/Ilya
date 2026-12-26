/** Where the glottal pulses of a fry are, as the detector and the guard find them. */
import { butterLowpassFiltfilt, findPeaksHeight, hilbertEnvelope, mean, std } from './dsp';

/** The Hilbert magnitude smoothed at 250 Hz: above the 20 to 80 Hz pulse band, because a lower cutoff smears the pulses. */
export const pulseEnvelope = (x: Float64Array, sr: number): Float64Array => butterLowpassFiltfilt(hilbertEnvelope(x), 250, sr);

/** The pulses of an envelope: peaks 1.5 standard deviations above its mean, 5 ms apart or more. */
export const pulsePeaks = (env: Float64Array, sr: number): number[] => findPeaksHeight(env, mean(env) + 1.5 * std(env), Math.floor(sr * 0.005));
