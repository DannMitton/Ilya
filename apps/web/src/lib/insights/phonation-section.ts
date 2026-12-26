/**
 * The phonation-time section (N.123): how long the voice sings, and where. How long on
 * each vowel is `vowelTurns` (`singer-page.ts`).
 */
import { barNumberOf, pitchToMidi, fractionToNumber, type ParsedScore, type PhonationTotals, type TempoResolution, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { type SecondsFigure, secondsPerQuaver } from './seconds';

/** The three zones of the singer's own passaggi, as shares of phonation time, 0 to 1. */
export interface PassaggioZones {
	below: number;
	between: number;
	above: number;
}

/**
 * N.123's first figure, phonation time, as Insights prints it (Dann's option 1,
 * ruled 2026-09-22 23:45).
 */
export interface PhonationSection {
	/**
	 * `point` for an encoded or singer-set tempo, `range` for a tempo inferred
	 * from a word or estimated from the metre (row 48).
	 */
	timing: 'point' | 'range';
	/** Total sounding time. Null when nothing is sung. */
	phonation: SecondsFigure | null;
	/**
	 * Elapsed length, rests included, at the same tempo. A point only: where the
	 * tempo is inferred the headline drops the length (brief §3, DESK DEFAULT).
	 */
	length: number | null;
	tempo: TempoResolution;
	/** Null without both typed passaggi, or when nothing is sung. */
	zones: PassaggioZones | null;
	/**
	 * The printed numbers of bars `PhonationTrust` cannot vouch for. Their time
	 * is INCLUDED in every figure, as written, and the page names them.
	 */
	untrustedMeasures: string[] | null;
	/** Nothing pitched is sung, so there is no time to divide. */
	nothingSung: boolean;
}

/**
 * How the sung time falls about the singer's passaggi, or null without both of
 * them or with nothing sung.
 *
 * ZONE BOUNDARIES, DESK DEFAULT (brief 2026-09-23 §1.2): below means a MIDI
 * number under the primo; above means one over the secondo; between is
 * everything else, both passaggi included. A note ON a passaggio is counted
 * between, so a zone asks where the voice sits.
 */
export function passaggioZones(time: PhonationTotals, passaggio: VoiceProfileSnapshot['passaggio']): PassaggioZones | null {
	const total = fractionToNumber(time.total);
	if (!passaggio || total <= 0) return null;
	const primo = pitchToMidi(passaggio.primo);
	const secondo = pitchToMidi(passaggio.secondo);
	let below = 0;
	let above = 0;
	for (const [midi, q] of time.byPitch) {
		if (midi < primo) below += fractionToNumber(q);
		else if (midi > secondo) above += fractionToNumber(q);
	}
	return { below: below / total, between: (total - below - above) / total, above: above / total };
}

/**
 * The phonation-time section (N.123, the first figure). `time` is the score's
 * own sung time.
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
	totals: PhonationTotals,
): PhonationSection {
	const pricing = secondsPerQuaver(score);
	// Row 48: an estimate is a band, as a printed word's tempo is, so it is a 'range' too.
	const timing = pricing.tempo.provenance === 'inferred' || pricing.tempo.provenance === 'estimated' ? 'range' : 'point';
	const tempo = pricing.tempo;
	const total = fractionToNumber(totals.total);
	const untrustedMeasures =
		totals.trust.untrustedBars > 0 ? [...new Set(totals.trust.untrustedMeasureIndices.map((i) => barNumberOf(score, i)))] : null; // A9 row 7: each printed bar once, however many verses sing it
	if (total <= 0) {
		return { timing, tempo, phonation: null, length: null, zones: null, untrustedMeasures, nothingSung: true };
	}

	const phonation = pricing.price(total);
	const lengthFigure = timing === 'point' ? pricing.price(fractionToNumber(totals.elapsed)) : null;
	const length = lengthFigure?.kind === 'point' ? lengthFigure.seconds : null;

	return { timing, tempo, phonation, length, zones: passaggioZones(totals, profile.passaggio), untrustedMeasures, nothingSung: false };
}
