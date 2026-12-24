/**
 * What a span of quavers costs in seconds at the song's tempo, and how the page
 * prints seconds, shares, and the tempo itself.
 */
import { secondsFor, type ParsedScore, type TempoResolution } from '@ilya/score-parser';

/**
 * A span of time in seconds. A RANGE wherever the tempo is inferred from a
 * word, because `secondsFor` then gives a band and a point would be a guess
 * printed as a measurement.
 */
export type SecondsFigure = { kind: 'point'; seconds: number } | { kind: 'range'; low: number; high: number };

/**
 * Seconds for a span of quavers. Seconds are linear in quavers at one tempo,
 * so one call to `secondsFor` for a single quaver prices every figure on the
 * page, and the section and the findings cannot disagree about the tempo.
 */
export function secondsPerQuaver(score: ParsedScore): { tempo: TempoResolution; price: (q: number) => SecondsFigure } | null {
	const one = secondsFor({ numerator: 1, denominator: 1 }, score);
	if (!one) return null;
	const range = one.secondsRange;
	return {
		tempo: one.tempo,
		price: range
			? (q) => ({ kind: 'range', low: q * range[0], high: q * range[1] })
			: (q) => ({ kind: 'point', seconds: q * one.seconds }),
	};
}

/**
 * Seconds for the vowel chart, which can hold a vowel sung for less than a
 * second: under one second it keeps one decimal in the language's own form
 * ("0.4 s", « 0,4 s »), where `formatSeconds` would round it to nothing.
 * DESK DEFAULT (r2 §3).
 */
export function formatSecondsFine(seconds: number, language: 'en' | 'fr'): string {
	if (Math.round(seconds * 10) / 10 >= 1) return formatSeconds(seconds);
	const n = new Intl.NumberFormat(language === 'fr' ? 'fr-CA' : 'en-CA', {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	}).format(seconds);
	return `${n}\u00a0s`;
}

/**
 * Whole percentages that sum to 100, by largest remainder, so a bar of three
 * zones never reads 33, 33, 33. Shares that sum to zero give zeros.
 */
export function wholePercents(shares: readonly number[]): number[] {
	const sum = shares.reduce((a, b) => a + b, 0);
	if (sum <= 0) return shares.map(() => 0);
	const raw = shares.map((x) => (x / sum) * 100);
	const out = raw.map(Math.floor);
	let left = 100 - out.reduce((a, b) => a + b, 0);
	// Remainders are compared at 1e-9 so float noise cannot break a true tie;
	// a tie then goes to the earlier share, which keeps the result deterministic.
	const order = raw
		.map((r, i) => ({ i, rem: Math.round((r - Math.floor(r)) * 1e9) }))
		.sort((a, b) => b.rem - a.rem);
	for (const { i } of order) {
		if (left <= 0) break;
		out[i] += 1;
		left -= 1;
	}
	return out;
}

/**
 * Seconds as the page prints them: `2 min 40 s`, or `40 s` under a minute,
 * rounded to the whole second because every figure is "about". The spaces
 * are no-break so a figure never splits across a line.
 */
export function formatSeconds(seconds: number): string {
	const whole = Math.round(seconds);
	const m = Math.floor(whole / 60);
	const s = whole % 60;
	if (m === 0) return `${s}\u00a0s`;
	return s === 0 ? `${m}\u00a0min` : `${m}\u00a0min\u00a0${s}\u00a0s`;
}

const BEAT_GLYPH: Record<string, string> = {
	whole: '\u{1D15D}',
	half: '\u{1D15E}',
	quarter: '\u2669',
	eighth: '\u266A',
	'16th': '\u{1D161}',
};

/** The tempo as a metronome mark, `♩ = 72`, from the resolution's own beat. */
export function formatTempo(tempo: TempoResolution, language: 'en' | 'fr'): string {
	const glyph = (BEAT_GLYPH[tempo.beatUnit] ?? tempo.beatUnit) + (tempo.beatUnitDots > 0 ? '.'.repeat(tempo.beatUnitDots) : '');
	const bpm = new Intl.NumberFormat(language === 'fr' ? 'fr-CA' : 'en-CA', { maximumFractionDigits: 1 }).format(tempo.bpm);
	return `${glyph}\u00a0=\u00a0${bpm}`;
}
