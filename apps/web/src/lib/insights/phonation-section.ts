/**
 * The phonation-time section (N.123): how long the voice sings, where, and on which
 * vowels.
 */
import { barNumberOf, aggregatePhonation, pitchToMidi, fractionToNumber, type ParsedScore, type TempoResolution, type VoiceProfileSnapshot, type VowelForEvent } from '@ilya/score-parser';
import type { Finding } from './findings';
import { type SecondsFigure, secondsPerQuaver } from './seconds';

/** The three zones of the singer's own passaggi, as shares of phonation time, 0 to 1. */
export interface PassaggioZones {
	below: number;
	between: number;
	above: number;
}

export interface VowelTime {
	/** IPA verbatim from the resolver. */
	vowel: string;
	/** Share of total phonation time, 0 to 1. */
	share: number;
	/** Null when the score states no tempo. */
	seconds: SecondsFigure | null;
	/** True when a finding anywhere in Insights names this vowel. */
	flagged: boolean;
}

/**
 * N.123's first figure, phonation time, as Insights prints it (Dann's option 1,
 * ruled 2026-09-22 23:45).
 */
export interface PhonationSection {
	/**
	 * `point` for an encoded or singer-set tempo, `range` for a tempo inferred
	 * from a word or estimated from the metre (row 48), `none` only where no
	 * price can be made (since row 48 the seam always answers, so a score with
	 * notes never reads `none`).
	 */
	timing: 'point' | 'range' | 'none';
	/** Total sounding time. Null when `timing` is `none`. */
	phonation: SecondsFigure | null;
	/**
	 * Elapsed length, rests included, at the same tempo. A point only: where the
	 * tempo is inferred the headline drops the length (brief §3, DESK DEFAULT).
	 */
	length: number | null;
	tempo: TempoResolution | null;
	/** Null without both typed passaggi, or when nothing is sung. */
	zones: PassaggioZones | null;
	/** Most phonation time first. Null when no resolver was supplied. */
	vowels: VowelTime[] | null;
	/**
	 * The printed numbers of bars `PhonationTrust` cannot vouch for. Their time
	 * is INCLUDED in every figure, as written, and the page names them.
	 */
	untrustedMeasures: string[] | null;
	/** Nothing pitched is sung, so there is no time to divide. */
	nothingSung: boolean;
}

/**
 * The phonation-time section (N.123, the first figure).
 *
 * ZONE BOUNDARIES, DESK DEFAULT (brief 2026-09-23 §1.2): below means a MIDI
 * number under the primo; above means one over the secondo; between is
 * everything else, both passaggi included. A note ON a passaggio is counted
 * between, so a zone asks where the voice sits.
 *
 * TRUST, DESK DEFAULT, and deliberately NOT the tessitura row's. An untrusted
 * bar is counted as written and named, never dropped (`PhonationTrust`). The
 * tessitura withholds because Pacheco's cut can turn on half a quaver; an
 * "about" figure in seconds does not, and withholding it hid the whole section
 * on the engraved Sunless no. 1, whose bar 17 does not close (probe,
 * 2026-09-23).
 */
export function phonationSection(
	score: ParsedScore,
	profile: VoiceProfileSnapshot,
	findings: readonly Finding[],
	vowelForEvent?: VowelForEvent,
): PhonationSection {
	const totals = aggregatePhonation(score, vowelForEvent ? { vowelForEvent } : {});
	const pricing = secondsPerQuaver(score);
	// Row 48: an estimate is a band, as a printed word's tempo is, so it is a 'range' too.
	const timing = !pricing ? 'none' : pricing.tempo.provenance === 'inferred' || pricing.tempo.provenance === 'estimated' ? 'range' : 'point';
	const tempo = pricing?.tempo ?? null;
	const total = fractionToNumber(totals.total);
	const untrustedMeasures =
		totals.trust.untrustedBars > 0 ? [...new Set(totals.trust.untrustedMeasureIndices.map((i) => barNumberOf(score, i)))] : null; // A9 row 7: each printed bar once, however many verses sing it
	if (total <= 0) {
		return { timing, tempo, phonation: null, length: null, zones: null, vowels: null, untrustedMeasures, nothingSung: true };
	}

	const phonation = pricing ? pricing.price(total) : null;
	const lengthFigure = pricing && timing === 'point' ? pricing.price(fractionToNumber(totals.elapsed)) : null;
	const length = lengthFigure?.kind === 'point' ? lengthFigure.seconds : null;

	let zones: PassaggioZones | null = null;
	if (profile.passaggio) {
		const primo = pitchToMidi(profile.passaggio.primo);
		const secondo = pitchToMidi(profile.passaggio.secondo);
		let below = 0;
		let above = 0;
		for (const [midi, q] of totals.byPitch) {
			if (midi < primo) below += fractionToNumber(q);
			else if (midi > secondo) above += fractionToNumber(q);
		}
		zones = { below: below / total, between: (total - below - above) / total, above: above / total };
	}

	let vowels: VowelTime[] | null = null;
	if (totals.byVowel) {
		const flagged = new Set(findings.map((f) => f.vowel));
		// Array.prototype.sort is stable, so equal times keep first-sung order.
		vowels = [...totals.byVowel]
			.map(([vowel, q]) => {
				const n = fractionToNumber(q);
				return { vowel, share: n / total, seconds: pricing ? pricing.price(n) : null, flagged: flagged.has(vowel) };
			})
			.sort((a, b) => b.share - a.share);
	}

	return { timing, tempo, phonation, length, zones, vowels, untrustedMeasures, nothingSung: false };
}
