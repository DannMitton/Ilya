/**
 * The first picker (`?measure=shipped`), which the app used until the path picker replaced it as the default (`path-extract.ts`). It looks
 * for the asked vowel's expected peaks (`MITTON`): fR1 from the closed phase where that agrees with the envelope, otherwise from the
 * envelope's nearest peak, and fR2 from the envelope. Where the envelope has no peak for one of them, a linear-prediction fit answers.
 */
import { findPeaks, autocorr, levinson, polyRoots, resampleTo, hann } from './dsp';
import { closedPhaseF1, closedPhaseResonances } from './closed-phase';
import { F1R, F2_CEILING, PROM_DB, parabolic, preemph, spectralEnvelope } from './envelope';
import type { ExtractResult, ExtractTrace } from './extraction';
import type { Vowel } from './types';

/** The expected fR1 and fR2 of each vowel, a bass's: Mitton (2020), Table 5.3, p. 81. */
const MITTON: Record<Vowel, [number, number]> = {
	i: [296, 1705], e: [381, 1532], ɪ: [393, 1600], ɨ: [404, 1100], ɛ: [577, 1311],
	a: [711, 1113], ɑ: [617, 1013], ʌ: [616, 1167], o: [489, 826], u: [346, 804],
};
/** Where this picker looks for fR2, in Hz. */
export const F2R: [number, number] = [500, F2_CEILING];
/** JUDGEMENT, 2026-09-30: on the synthetic set in `i-extractor.test.ts` every value from 0.15 to 0.30
 *  kept all the brief's cases; 0.30 drops the fewest good closed-phase readings. */
const CLOSED_PHASE_AGREE = 0.3;

export function lpcFormants(y: Float64Array, sr: number, vowel: Vowel): { f1: number | null; f2: number | null } {
	const target = 8000;
	const yr = resampleTo(preemph(y), sr, target);
	const w = hann(yr.length), yw = new Float64Array(yr.length);
	for (let i = 0; i < yr.length; i++) yw[i] = yr[i] * w[i];
	const order = 18;
	const r = autocorr(yw, order); if (r[0] <= 0) return { f1: null, f2: null }; r[0] *= 1.0001;
	const a = levinson(r, order);
	const cand: number[] = [];
	for (const rt of polyRoots(a)) {
		if (rt.im <= 0) continue;
		const f = (Math.atan2(rt.im, rt.re) * target) / (2 * Math.PI);
		const bw = -0.5 * (target / (2 * Math.PI)) * Math.log(Math.hypot(rt.re, rt.im) + 1e-12);
		if (f > 150 && f < 3000 && bw < 400) cand.push(f);
	}
	cand.sort((x, y) => x - y);
	if (!cand.length) return { f1: null, f2: null };
	const [pe1, pe2] = MITTON[vowel];
	const inF1 = cand.filter((f) => f > 150 && f < 1200);
	const f1 = inF1.length ? inF1.reduce((b, f) => (Math.abs(f - pe1) < Math.abs(b - pe1) ? f : b)) : null;
	const inF2 = cand.filter((f) => f > 500 && f < 3000 && (f1 === null || f > f1 + 80));
	const f2 = inF2.length ? inF2.reduce((b, f) => (Math.abs(f - pe2) < Math.abs(b - pe2) ? f : b)) : null;
	return { f1, f2 };
}

export function extractFormants(y: Float64Array, sr: number, vowel: Vowel, trace?: Partial<ExtractTrace>): ExtractResult {
	const r = extractCore(y, sr, vowel, trace);
	if (trace) trace.chosen = r;
	return r;
}

function extractCore(y: Float64Array, sr: number, vowel: Vowel, trace?: Partial<ExtractTrace>): ExtractResult {
	const { env, freqs } = spectralEnvelope(y, sr);
	const [pe1, pe2] = MITTON[vowel];
	const peaks = findPeaks(env, PROM_DB).filter((p) => freqs[p.idx] >= F1R[0] && freqs[p.idx] <= F2R[1]);
	const c1 = peaks.filter((p) => freqs[p.idx] >= F1R[0] && freqs[p.idx] <= F1R[1]);
	let envF1: number | null = null, lf2: number | null = null, f2Prom = 0;
	if (c1.length) {
		const p1 = c1.reduce((b, p) => (Math.abs(freqs[p.idx] - pe1) < Math.abs(freqs[b.idx] - pe1) ? p : b));
		envF1 = parabolic(env, freqs, p1.idx);
	}
	// fR1 comes from the closed phase when there is one (`closed-phase.ts`, which says why), unless it
	// disagrees with the envelope's peak by more than CLOSED_PHASE_AGREE: then a pulse the closed phase
	// did not see has spoiled it, and the envelope's reading stands, as before 2026-09-30.
	// fR2 stays on the envelope.
	const cp = closedPhaseResonances(y, sr);
	let cf1 = closedPhaseF1(cp, pe1, F1R);
	const setAside = cf1 !== null && envF1 !== null && Math.abs(cf1 - envF1) / envF1 > CLOSED_PHASE_AGREE;
	if (trace) Object.assign(trace, {
		prior: [pe1, pe2], envelopePeaks: peaks.map((p) => ({ f: freqs[p.idx], promDb: p.prom })),
		envelopeF1: envF1, closedPhase: cp, closedPhaseF1: cf1, closedPhaseSetAside: setAside,
	});
	if (setAside) cf1 = null;
	const lf1 = cf1 ?? envF1;
	if (lf1 !== null) {
		const c2 = peaks.filter((p) => freqs[p.idx] >= F2R[0] && freqs[p.idx] <= F2R[1] && freqs[p.idx] > lf1! + 80);
		if (c2.length) {
			const p2 = c2.reduce((b, p) => (Math.abs(freqs[p.idx] - pe2) < Math.abs(freqs[b.idx] - pe2) ? p : b));
			lf2 = parabolic(env, freqs, p2.idx); f2Prom = p2.prom;
		}
	}
	if (lf1 === null || lf2 === null) {
		const p = lpcFormants(y, sr, vowel);
		if (trace) trace.lpc = p;
		if (cf1 !== null) return { f1: cf1, f2: p.f2 !== null && p.f2 > cf1 + 80 ? p.f2 : null, f2Prom: 0, method: 'closed-phase' };
		return { f1: p.f1, f2: p.f2, f2Prom: 0, method: 'lpc-fallback' };
	}
	return { f1: lf1, f2: lf2, f2Prom, method: cf1 !== null ? 'closed-phase' : 'ltas' };
}
