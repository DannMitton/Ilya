/**
 * From a recorded take to a reading, or to the reason there is none:
 * `runCapture()` checks the buffer, finds its steady stretch (`guard.ts`), asks
 * whether it is fry (`detector.ts`), has a picker read it, and grades the result.
 */
import type { CalibratedFormant, Vowel } from './types';
import type { CaptureError } from './errors';
import { detect, type DetectorResult } from './detector';
import { round3 } from './dsp';
import { guard, type GuardResult } from './guard';
import { extractFormants } from './extract';
import type { ExtractResult, ExtractTrace } from './extraction';
import { extractOpen, COMB_MAX } from './open-extract';
import { PROM_DB } from './envelope';
import { extractPath } from './path-extract';

/**
 * Which picker reads the resonances (N.200). `path` is the default since lane 64 (switch-on brief r2, Step 5): it reads each take from the take
 * alone, by a ladder of ceilings (`path-extract.ts`), so no vowel, no voice type, and no other singer's values reach into the measurement
 * (Dann 2026-11-13, `docs/memory/PRODUCT.md`, "ILYA ENCOUNTERS THE VOICE AS IT IS"). `shipped` is the picker the app used until then: it looks for the asked vowel's expected peaks
 * (`extract.ts`, `MITTON`), and `?measure=shipped` selects it. `open` takes no vowel (`open-extract.ts`), and `?measure=open` selects it
 * (`chart/measure-switch.ts`). Every reading carries the picker that took it, `picker: 'shipped' | 'open' | 'path'`.
 */
export type Picker = 'shipped' | 'open' | 'path';

function extractWith(picker: Picker, y: Float64Array, sr: number, vowel: Vowel, trace?: Partial<ExtractTrace>): ExtractResult {
	return picker === 'open' ? extractOpen(y, sr, trace) : picker === 'path' ? extractPath(y, sr, {}, trace) : extractFormants(y, sr, vowel, trace);
}

/**
 * What makes a take Provisional is evidence that its READING is poor, and nothing
 * else: fR1 is read from each half of the stretch, and the halves must agree. A
 * vowel that moved, or a reading that one half cannot reproduce, splits them.
 *
 * The guard chooses the stretch (`segmentS`) and decides `high` (`fullWindow`),
 * but its verdict alone makes no take Provisional. It once did, and stamped seven
 * of Dann's nine good vowels (2026-09-30): real fry's rate wanders, and the
 * guard's coarse per-frame fR1 cannot read a closed vowel.
 *
 * JUDGEMENT: 8%, the number the guard holds its coarse track to (`T_FR1_CV`,
 * `guard.ts`). Dann's nine takes split by 0.5% to 3.9%; a take whose vowel
 * changes half way splits by far more.
 */
const T_HALVES_F1 = 0.08;

/**
 * fR1 and fR2 read from each half of the analysed stretch, with the picker the reading used, and whether the halves agree.
 * `spread2` and `steady2` (N.200 Step 3, item 9) are the same for fR2; `steady2` is null when either half gave no fR2.
 */
interface Steadiness {
	halvesF1: [number | null, number | null];
	/** |a - b| over their mean, three places; null when either half gave no fR1. */
	spread: number | null;
	steady: boolean;
	halvesF2: [number | null, number | null];
	spread2: number | null;
	steady2: boolean | null;
}

/** JUDGEMENT, illustrative: fR2 is read from a weaker peak than fR1, so its halves are held to a wider bar. */
const T_HALVES_F2 = 0.12;

/** The two halves' readings compared. The path picker gives them from the one fit's frame tracks (`PathEvidence.halves`); the other two read each half again. */
function steadiness(halvesF1: Steadiness['halvesF1'], halvesF2: Steadiness['halvesF2']): Steadiness {
	const apart = ([a, b]: [number | null, number | null]) => (a && b ? Math.abs(a - b) / ((a + b) / 2) : null);
	const spread = apart(halvesF1), spread2 = apart(halvesF2);
	return {
		halvesF1, spread: spread === null ? null : round3(spread), steady: spread !== null && spread < T_HALVES_F1,
		halvesF2, spread2: spread2 === null ? null : round3(spread2), steady2: spread2 === null ? null : spread2 < T_HALVES_F2
	};
}

function steadinessOf(ex: ExtractResult, y: Float64Array, sr: number, vowel: Vowel, picker: Picker): Steadiness {
	if (picker === 'path') return steadiness(ex.path?.halves.f1 ?? [null, null], ex.path?.halves.f2 ?? [null, null]);
	const mid = y.length >> 1;
	const a = extractWith(picker, y.subarray(0, mid), sr, vowel), b = extractWith(picker, y.subarray(mid), sr, vowel);
	return steadiness([a.f1, b.f1], [a.f2, b.f2]);
}

// This catches only a dead input: about -100 dBFS, such as a muted interface that
// delivers zeros. A level cannot tell a quiet voice from an empty room (a genuine
// fry at 30 cm read RMS 0.008, and a closed vowel's reads less), so everything
// louder goes to `detect()`, which judges the pulses and not the level.
const SILENCE_RMS = 1e-5, MIN_BUFFER_S = 0.5;

function f2Quality(f2: number | null, f1: number | null, prom: number, guardPassed: boolean): CalibratedFormant['f2Quality'] {
	if (f2 === null) return 'absent';
	const sep = f2 - (f1 ?? 0);
	if (prom >= 3 && sep >= 200 && guardPassed) return 'clear';
	if (prom >= 1.5 || sep >= 100) return 'marginal';
	return 'absent';
}

/**
 * fR2's quality under the open picker, from evidence alone: `clear` needs both estimators, a split-half steady fR2, a prominence of at
 * least `PROM_DB`, a gap of 200 Hz from fR1, and no unresolved neighbour above it (R2 and R3 merged is `marginal`; resolved is
 * `clear`, N.200 Step 3 item 6). Today no reader tells `clear` from `marginal` (`resolve-values.ts` excludes only `absent`).
 */
function openF2Quality(ex: ExtractResult, st: Steadiness): CalibratedFormant['f2Quality'] {
	if (ex.f2 === null) return 'absent';
	const sep = ex.f2 - (ex.f1 ?? 0), ev = ex.evidence;
	if (ev?.fR2 === 'both' && st.steady2 !== false && ex.f2Prom >= PROM_DB && sep >= 200 && !ev.f2Merged) return 'clear';
	return 'marginal';
}

/** fR2's quality under the path picker: `absent` when fR2 is null (not found, or not kept by the cross-check); `clear` in case (a) when the halves agree; otherwise `marginal`. */
function pathF2Quality(ex: ExtractResult, st: Steadiness): CalibratedFormant['f2Quality'] {
	if (ex.f2 === null) return 'absent';
	return ex.path?.case === 'a' && st.steady2 !== false ? 'clear' : 'marginal';
}

/**
 * The reading of a stretch the detector accepted, and the grade it earns. `det` is the detector's verdict on `y`. `g` is the guard's verdict
 * on the WHOLE capture, of which `y` may be only the steady part: asked again of the part alone, the guard would call it whole, and a take
 * steady for part of its length would be graded as if it had been steady throughout.
 */
export function grade(y: Float64Array, sr: number, vowel: Vowel, det: DetectorResult, g: GuardResult, trace?: Partial<ExtractTrace>, picker: Picker = 'path'): { formant: CalibratedFormant; steadiness: Steadiness } {
	const ex = extractWith(picker, y, sr, vowel, trace);
	const st = steadinessOf(ex, y, sr, vowel, picker);
	// Low under 12 dB, high above 18, on the same evidence as the detector's c8.
	// An SNR that could not be measured is neither: nothing poor was heard, and
	// nothing good. `noiseFloor` says that it went unmeasured.
	const snrLow = det.snrDb !== null && det.snrDb < 12;
	const snrHigh = det.snrDb !== null && det.snrDb > 18;
	// The open picker's status comes from the measurement's own evidence, never from an expected value (N.200 Step 3): besides the
	// evidence above, both estimators must have seen fR1, the envelope must not show the source (comb), and no rival for "lowest" may
	// be as strong as the chosen peak.
	const ev = ex.evidence;
	const evidencePoor = picker === 'open' && !!ev && (ev.fR1 !== 'both' || ev.comb > COMB_MAX || ev.runnerUp);
	// The path picker's status comes from its cross-check: case (b) or (d) is unsteady (`path-extract.ts`, `crossCheck`).
	const pathPoor = picker === 'path' && (ex.path?.case === 'b' || ex.path?.case === 'd');
	const confidence: CalibratedFormant['confidence'] =
		!st.steady || !det.accept || snrLow || evidencePoor || pathPoor ? 'low'
		: snrHigh && g.fullWindow ? 'high'
		: 'medium';
	const reading: CalibratedFormant['reading'] = confidence === 'low' ? 'provisional' : 'captured';
	const out: CalibratedFormant = {
		f1: ex.f1 ?? 0,
		confidence, reading, source: 'measured-user',
		f2Quality: picker === 'open' ? openF2Quality(ex, st) : picker === 'path' ? pathF2Quality(ex, st) : f2Quality(ex.f2, ex.f1, ex.f2Prom, g.reading === 'Captured'),
		noiseFloor: det.snrDb === null ? 'unmeasured' : 'measured',
	};
	if (ex.f2 !== null) out.f2 = ex.f2;
	out.picker = picker;
	return { formant: out, steadiness: st };
}

export type CaptureOutcome =
	// `guard` is the stationarity verdict on the whole capture. It rides on the
	// outcome so that `live.ts` can print it. `steadiness` is the split-half
	// check that decides Provisional.
	| { outcome: 'reading'; formant: CalibratedFormant; guard: GuardResult; steadiness: Steadiness }
	| { outcome: 'reprompt'; reason: 'not-fry'; failed: string[]; guard: GuardResult }
	| { outcome: 'error'; error: CaptureError; guard?: GuardResult };

/** The capture pipeline: the buffer's own checks, the detector, then `grade()`. `trace`, when passed, is filled with what the extractor saw and chose (the dev-only capture file). */
export function runCapture(y: Float64Array, sr: number, vowel: Vowel, trace?: Partial<ExtractTrace>, picker: Picker = 'path'): CaptureOutcome {
	const durMs = (y.length / sr) * 1000;
	if (durMs < MIN_BUFFER_S * 1000)
		return { outcome: 'error', error: { code: 'SAMPLE_TOO_SHORT', message: 'buffer too short', actualMs: durMs, minimumMs: MIN_BUFFER_S * 1000 } };
	let sum = 0; for (let i = 0; i < y.length; i++) sum += y[i] * y[i];
	if (Math.sqrt(sum / y.length) < SILENCE_RMS)
		return { outcome: 'error', error: { code: 'NO_AUDIO_INPUT', message: 'no audio input' } };
	// A fry that holds for only part of the take is read from that part: the
	// guard's longest passing stretch of at least `MIN_STABLE_S`. With none, the
	// whole buffer is judged.
	const g = guard(y, sr);
	const yw = g.segmentS ? y.subarray(Math.round(g.segmentS[0] * sr), Math.round(g.segmentS[1] * sr)) : y;
	const det = detect(yw, sr);
	if (!det.accept) return { outcome: 'reprompt', reason: 'not-fry', failed: det.failed, guard: g };
	const { formant: cf, steadiness } = grade(yw, sr, vowel, det, g, trace, picker);
	if (!cf.f1) return { outcome: 'error', error: { code: 'EXTRACTION_FAILED', message: 'no formants recovered' }, guard: g };
	return { outcome: 'reading', formant: cf, guard: g, steadiness };
}
