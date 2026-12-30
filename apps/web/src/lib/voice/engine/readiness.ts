/**
 * The readiness gate's measurements: is the room quiet enough, and did a fry
 * come through (`shane-calibration-wizard-spec_v1_2026-06-30.md` §2 Phase 1, §4)?
 *
 * No microphone here: `live.ts` owns it and hands this module two buffers, so
 * every threshold is reachable by a test.
 *
 *   1. The quiet second: the room with nobody phonating. The noise floor.
 *   2. A throwaway fry: the signal side of the ratio, and the rate check.
 *
 * The ratio is therefore a ROOM ratio, measured across two buffers.
 * `DetectorResult.snrDb` (`detector.ts`) compares two bands inside one take. Do
 * not carry a threshold from one to the other.
 *
 * What cannot be measured is `null`, never a stand-in number. And a rate is
 * only reported when something was heard above the room: a pulse detector asked
 * for the rate of an empty room will find one (`classifyFryPresence`).
 */

import { welchPSD } from './dsp';
import { detect } from './detector';

/**
 * The detector's own accept band (`c3` in `detector.ts`, engine spec §3: a
 * median interval of 0.0125 to 0.05 s), as a rate. Change the two together.
 */
const FRY_RANGE_LO_HZ = 20;
const FRY_RANGE_HI_HZ = 80;

/**
 * Wizard spec §2 Phase 1: "flag, do not block, when marginal (approaching the
 * edges, below ~25 Hz or above ~75 Hz)".
 */
const FRY_MARGINAL_LO_HZ = 25;
const FRY_MARGINAL_HI_HZ = 75;

/** Wizard spec §4, "SNR band: engine's [100, 4000] Hz flatness band". */
const SNR_BAND_LO_HZ = 100;
const SNR_BAND_HI_HZ = 4000;

/** Welch segment length, the same as the detector's (`detector.ts`). */
export const PSD_NPERSEG = 2048;

/**
 * PLACEHOLDER, not a measured number (wizard spec §5: "placeholder SNR below
 * ~25 dB ... tuned against real rooms post-launch"). The spec set it above the
 * detector's 20 dB limit, which has since become 12 dB; that limit is on the
 * other ratio, so nothing now supports 25 but the spec's guess.
 */
export const ROOM_SNR_TOAST_DB = 25;

/**
 * The room ratio, in dB, under which the throwaway sample is taken to hold no
 * fry at all, only the room a second time.
 *
 * PLACEHOLDER, bounded from below only: a silent readiness run on Dann's iMac
 * read 0.7 dB (2026-08-04), and two draws of the same synthetic noise read
 * -0.15 to 0.07 dB (`readiness.test.ts`). 6 dB is well above both. How far a real
 * fry stands above a real room has not been measured through this path.
 */
export const FRY_PRESENCE_MIN_SNR_DB = 6;

/**
 * How long the singer has. These are pacing, not measurement: the engine needs
 * about one gate window (`clock.ts`) of fry, and 3 s is what a person expects to
 * be given (Dann 2026-08-04: "A human being will expect 3-5 seconds to carry out
 * this task."). The wizard and `live.ts` both keep to them.
 *
 * Breathe lasts three soft clicks a second apart (`count-in.ts`, READINESS_CLICKS;
 * Dann 2026-12-19 19:03 UTC), and the fry begins on the fourth, silent beat. The
 * driver empties its buffer then, so no click reaches the measured window.
 */
export const READINESS_PREP_MS = 3000;
export const READINESS_CAPTURE_MS = 3000;

/**
 * Rank a listening window as a candidate for the throwaway fry. Higher wins,
 * and **zero means unusable**.
 *
 * The driver listens for the whole of `READINESS_CAPTURE_MS` and keeps the best
 * window it saw; a tie goes to the later one.
 *
 *   0. No rate recovered, or the room says nothing was there. Unusable.
 *   1. A rate, above the room, but the detector refused it. **Still usable**,
 *      because the range check is guidance and not gatekeeping: a fry at 15 Hz
 *      must yield a verdict rather than a failure (wizard spec §2 Phase 1).
 *   2. A rate, above the room, and the detector accepted. Best.
 */
export function fryCandidateRank(
	heard: boolean | null,
	rateHz: number | null,
	accepted: boolean
): 0 | 1 | 2 {
	if (rateHz === null || !Number.isFinite(rateHz)) return 0;
	if (heard === false) return 0;
	return accepted ? 2 : 1;
}

/** What the quiet second and the throwaway fry say about the room. */
interface RoomMeasurement {
	/** Mean PSD over the SNR band of the quiet second. `null` = not measurable. */
	noiseFloor: number | null;
	/** Mean PSD over the same band of the throwaway fry. `null` = not measurable. */
	signal: number | null;
	/** 10·log10(signal / noiseFloor), dB. `null` when either side abstained. */
	snrDb: number | null;
	/**
	 * True only when `snrDb` was measured AND falls below the placeholder
	 * threshold. An abstention is never "lively": the toast asserts something
	 * about the singer's room, and we do not assert what we did not measure.
	 */
	lively: boolean;
}

/**
 * The range check's verdict. `out-of-range` is guidance, never a block (wizard
 * spec §2 Phase 1); `not-measured` means no inter-pulse rate was recovered.
 */
export type FryRangeVerdict = 'clear' | 'marginal' | 'out-of-range' | 'not-measured';

export interface ReadinessResult {
	room: RoomMeasurement;
	/**
	 * Whether the throwaway sample carried anything above the ambient second
	 * (`FRY_PRESENCE_MIN_SNR_DB`). `null` when the room ratio itself could not
	 * be measured, which is not the same as `false` and must never be shown as
	 * one: `false` says we listened and heard nothing; `null` says we could not
	 * tell.
	 */
	fryHeard: boolean | null;
	/**
	 * The throwaway fry's inter-pulse rate, Hz. `null` = not recovered, OR
	 * recovered from a sample that carried no fry, which is the same answer to
	 * the singer and for the same reason.
	 */
	fryRateHz: number | null;
	fryRange: FryRangeVerdict;
	/**
	 * The Pulse-Register Detector's own eight-condition verdict on the
	 * throwaway sample, carried for the record. The readiness gate does not act
	 * on it: a refused sample still yields range guidance, which is the whole
	 * point of a flag-don't-block gate.
	 */
	fryAccepted: boolean;
	/** The detector conditions the throwaway sample failed, for diagnostics. */
	fryFailed: string[];
	/**
	 * The detector conditions that could not be evaluated on the throwaway
	 * sample. Not faults, and never shown to a singer as faults (`detector.ts`,
	 * `undecided`).
	 */
	fryUndecided: string[];
}

/**
 * Mean power spectral density across a frequency band.
 *
 * Returns `null` rather than a stand-in in the two cases where the question has
 * no answer: a buffer shorter than one Welch segment (`welchPSD` would average
 * zero segments and return an all-zero spectrum, which reads as silence rather
 * than as "unmeasured"), and a band that contains no bins at this sample rate.
 */
export function bandPower(
	y: Float64Array,
	sr: number,
	lo = SNR_BAND_LO_HZ,
	hi = SNR_BAND_HI_HZ,
	nperseg = PSD_NPERSEG
): number | null {
	if (!Number.isFinite(sr) || sr <= 0) return null;
	if (y.length < nperseg) return null;
	const { freqs, psd } = welchPSD(y, sr, nperseg);
	let sum = 0;
	let n = 0;
	for (let k = 0; k < freqs.length; k++) {
		if (freqs[k] >= lo && freqs[k] <= hi) {
			sum += psd[k];
			n++;
		}
	}
	if (!n) return null;
	return sum / n;
}

/**
 * The room ratio: the throwaway fry's band power over the quiet second's, in
 * dB. These are power quantities, so the conversion is 10·log10, not 20.
 */
export function measureRoom(quiet: Float64Array, fry: Float64Array, sr: number): RoomMeasurement {
	const noiseFloor = bandPower(quiet, sr);
	const signal = bandPower(fry, sr);
	const snrDb = roomSnrDb(noiseFloor, signal);
	return { noiseFloor, signal, snrDb, lively: snrDb !== null && snrDb < ROOM_SNR_TOAST_DB };
}

/**
 * A low rumble passes the detector too, so its word alone would make every singer in such a room wait. The pulses' evenness tells the two apart: of 98 seconds of
 * recorded fry (one singer), nine in ten read 0.27 or less; 180 seconds of made-up rumble read 0.31 or more (2026-12-30). It only decides whether to listen again.
 */
const SOUNDING_FRY_DISPERSION = 0.3;

/**
 * Can this quiet second stand for the room? `fry`: the singer is already frying, so a fry would have to be 6 dB louder than itself (nine of ten recorded
 * frys were refused so, 2026-12-30). `nothing`: every sample is zero, from a microphone that is still waking, or that sends nothing until it hears a voice.
 */
export function readQuiet(quiet: Float64Array, sr: number): 'room' | 'fry' | 'nothing' {
	if (quiet.every((x) => x === 0)) return 'nothing';
	const heard = detect(quiet, sr);
	return heard.accept && heard.dispersion !== null && heard.dispersion <= SOUNDING_FRY_DISPERSION ? 'fry' : 'room';
}

/** Five pulses at the slowest fry, so a sounding fry fills it, and a breath between two frys doesn't. */
const LULL_S = 0.25;

/**
 * The room's floor when Silence gave none, twice: the quietest quarter second among what was heard, the breath included. A sound that never
 * stopped, a humming room above all, leaves no lull, so it is still compared with itself and refused.
 */
export function quietestLull(heard: readonly Float64Array[], sr: number): Float64Array | null {
	const n = Math.floor(LULL_S * sr);
	let best: Float64Array | null = null;
	let least = Infinity;
	for (const y of heard)
		for (let at = 0; at + n <= y.length; at += Math.floor(n / 4)) {
			const part = y.subarray(at, at + n);
			const power = bandPower(part, sr);
			if (power !== null && power < least) [least, best] = [power, part];
		}
	return best;
}

/**
 * The ratio itself, split out from `measureRoom` so the live driver can hold
 * the quiet second's band power once and re-ask the question every hop without
 * recomputing a Welch PSD over an unchanging buffer (`live.ts`, the readiness
 * tick). Same abstention rule: `null` when either side has no answer, and a
 * non-positive power is no answer rather than a very small one.
 */
export function roomSnrDb(noiseFloor: number | null, signal: number | null): number | null {
	if (noiseFloor === null || signal === null || noiseFloor <= 0 || signal <= 0) return null;
	return 10 * Math.log10(signal / noiseFloor);
}

/**
 * Did the throwaway sample carry a fry at all?
 *
 * `null` is an abstention, not a "no". See `ReadinessResult.fryHeard`.
 */
export function classifyFryPresence(snrDb: number | null): boolean | null {
	if (snrDb === null) return null;
	return snrDb >= FRY_PRESENCE_MIN_SNR_DB;
}

/**
 * The fry-range check. Boundaries follow the spec's wording literally: "below
 * ~25 Hz or above ~75 Hz" is marginal, so 25 and 75 themselves read clear, and
 * the 20 and 80 endpoints of the detector's own band read marginal rather than
 * out of range.
 */
export function classifyFryRate(rateHz: number | null): FryRangeVerdict {
	if (rateHz === null || !Number.isFinite(rateHz)) return 'not-measured';
	if (rateHz < FRY_RANGE_LO_HZ || rateHz > FRY_RANGE_HI_HZ) return 'out-of-range';
	if (rateHz < FRY_MARGINAL_LO_HZ || rateHz > FRY_MARGINAL_HI_HZ) return 'marginal';
	return 'clear';
}

/**
 * The whole gate, given the two buffers. `quiet` is the ambient second, `fry`
 * the throwaway sample; both at `sr`.
 */
export function assessReadiness(
	quiet: Float64Array,
	fry: Float64Array,
	sr: number
): ReadinessResult {
	const det = detect(fry, sr);
	const room = measureRoom(quiet, fry, sr);
	const heard = classifyFryPresence(room.snrDb);
	/*
	 * The presence veto. The detector finds a rate in anything: two draws of the
	 * same noise read 26 to 37 Hz (`readiness.test.ts`), which `classifyFryRate`
	 * would call clear. `null` does not veto: a ratio that could not be measured
	 * is not evidence of silence.
	 */
	const rateHz = heard === false ? null : det.rateHz;
	return {
		room,
		fryHeard: heard,
		fryRateHz: rateHz,
		fryRange: classifyFryRate(rateHz),
		fryAccepted: det.accept,
		fryFailed: det.failed,
		fryUndecided: det.undecided
	};
}
