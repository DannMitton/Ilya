/**
 * N.127 Insights, increment 1: the numbers page one prints, and nothing else.
 *
 * Insights is Ilya's third document, numbered and ruled by Dann 2026-09-11
 * (`docs/memory/STATE.md`, the N.127 block). It is read-only, and every line
 * on it is computed from the singer's inputs. This module is where that
 * computation lives, so a vitest can reach every number before a pixel of it
 * is drawn. `InsightsPane.svelte` only lays the model out.
 *
 * COMPOSITION, NOT A NEW ENGINE. Every figure comes from a seam that already
 * owns it and is tested there:
 *
 *   - the compass reads the performance-order vocal line,
 *     the same projection `MarkupPane` hands `analyzeScore`;
 *   - the tessitura is `pachecoTessitura` over `aggregatePhonation`'s
 *     `byPitch`, and `PhonationTrust` decides whether it may print;
 *   - the findings are `buildWatchList`'s entries, grouped and weighed.
 *
 * N.123, the aggregation layer, is NOT built here (brief §6). This file calls
 * `aggregatePhonation` directly, as `score-metrics.ts` already does.
 *
 * ABSENCE IS NULL, NEVER A DEFAULT. A row whose reference the singer did not
 * type carries `reference: null` and `flag: null`, and the page says so in
 * words. No estimate, no guess, and no placeholder number is produced.
 */

import { barNumberOf, aggregatePhonation, pachecoTessitura, pitchToMidi, type AnalyzedScore, type KeyChoice, type ParsedScore, type Pitch, type TessituraBasis, type VocalLineEvent, type VoiceProfileSnapshot, type VowelForEvent } from '@ilya/score-parser';
import { bandStableUnderDoubt } from './tessitura-robust';
import type { WatchList, WatchTransposition } from '$lib/analysis/watchlist';
import { gateBand, gatedWatchList } from '$lib/analysis/gates';
import type { Language } from '$lib/i18n';
import { type Verdict, verdictOf } from './verdict';
import { type Finding, groupFindings, barsNearPassaggio } from './findings';
import { type PhonationSection, phonationSection } from './phonation-section';
import { type TessituragramModel, pitched, tessituragram } from './tessituragram';
import { secondsPerQuaver } from './seconds';

/**
 * The song's chosen key, as Insights uses it (N.94 slice 2). The page shell
 * passes the Transposition ruler's state (`melody/transposition-ruler-state.svelte.ts`),
 * which has this shape. It is declared here because insights/ may not import
 * melody/ (`scripts/ratchets.mjs`, the module map).
 */
export interface SungKey {
	/** The printed reading engraved in the song's key (`drawInKey`). */
	draw(reading: ParsedScore): ParsedScore;
	/** Markup's header line for the key, or undefined as printed. */
	header(language: Language): string | undefined;
	/** The ruler's stop for a range finding's first suggested key, or null. */
	stopFor(tr: WatchTransposition | undefined): KeyChoice | null;
	/** "Try this key": Markup comes forward with the ruler open on `stop`. */
	tryKey(stop: KeyChoice): void;
	/** The key `stop` lands in, named, or undefined as printed (QUEUE row 66). */
	keyNameFor(stop: KeyChoice, language: Language): string | undefined;
}

/** Where a measured span sits against the span the singer typed. */
export type Containment = 'contained' | 'above' | 'below' | 'wider';

/** A span of spelled pitches, low to high, as the score or the singer spelled them. */
export interface PitchSpan {
	low: Pitch;
	high: Pitch;
}

export interface RangeRow {
	/** The lowest and highest sung pitch. Null when the line carries no pitched note. */
	measured: PitchSpan | null;
	/** The range the singer typed. Null when either edge is blank. */
	reference: PitchSpan | null;
	/** Null whenever either side is null: nothing was compared. */
	flag: Containment | null;
}

export interface TessituraRow {
	/** Pacheco's band. Null when nothing was sung or the band is withheld for trust. */
	measured: (PitchSpan & { basis: TessituraBasis; marginal: boolean }) | null;
	/**
	 * The printed measure numbers of the bars `PhonationTrust` could not vouch
	 * for. Non-null means the band was computed and deliberately NOT printed.
	 */
	withheldFor: string[] | null;
	reference: PitchSpan | null;
	flag: Containment | null;
}

export interface InsightsModel {
	range: RangeRow;
	tessitura: TessituraRow;
	verdict: Verdict;
	/** Heaviest first. Empty is a finding: nothing fired. */
	findings: Finding[];
	phonation: PhonationSection;
	/** Null when nothing pitched is sung. */
	figure: TessituragramModel | null;
	/**
	 * The printed bars whose notes the gated watch list places near a typed
	 * passaggio, in bar order, each once (QUEUE row 66: "Notes in eleven bars
	 * sit near your passaggio"). Empty without a watch list.
	 */
	passaggioBars: string[];
}

export interface InsightsInputs {
	/** The performance-order score the analysis read (`scoreInPerformanceOrder(...).score`). */
	analysisScore: ParsedScore;
	/** The singer's snapshot, from `buildVoiceProfileSnapshot`. */
	profile: VoiceProfileSnapshot;
	/** The watch list built over the same analysis, or null when none was built. */
	watchList: WatchList | null;
	/** The resolver the analysis used. Omit it and the per-vowel list is absent. */
	vowelForEvent?: VowelForEvent;
	/**
	 * The analysis the watch list was built over. With it and `vowelForEvent`,
	 * the findings pass through the same gates as Markup's box (`gateBand`;
	 * Dann 2026-09-28 16:28, one set of gates for both documents). WITHOUT
	 * them the watch list is read as it stands, ungated: the pane always passes
	 * both, and a watch list cannot exist without them, so this is the seam for
	 * a caller that holds neither.
	 */
	analyzed?: AnalyzedScore | null;
	/** The notated score, which arbitrates each bar's sounding length (`noteConditions`). */
	readingScore?: ParsedScore;
	/** A9: names a finding's bar by its verse in a later pass (`sung-reading.ts`, `verseBars`). Absent, the bar as printed. */
	barTag?: (bar: string, measureIndex: number) => string;
}

function containment(measured: { low: number; high: number }, reference: { low: number; high: number }): Containment {
	const under = measured.low < reference.low;
	const over = measured.high > reference.high;
	if (under && over) return 'wider';
	if (over) return 'above';
	if (under) return 'below';
	return 'contained';
}

/** N.187: a grace note is a sung pitch that takes no time, so it widens the compass and nothing time-weighted. */
function rangeRow(line: Array<VocalLineEvent & { pitch: Pitch }>, profile: VoiceProfileSnapshot, graces: readonly Pitch[] = []): RangeRow {
	let low: Pitch | null = null;
	let high: Pitch | null = null;
	for (const pitch of [...line.map((ev) => ev.pitch), ...graces]) {
		const m = pitchToMidi(pitch);
		if (!low || m < pitchToMidi(low)) low = pitch;
		if (!high || m > pitchToMidi(high)) high = pitch;
	}
	const measured = low && high ? { low, high } : null;
	const reference = profile.range ? { low: profile.range.lowest, high: profile.range.highest } : null;
	const flag =
		measured && reference
			? containment(
					{ low: pitchToMidi(measured.low), high: pitchToMidi(measured.high) },
					{ low: pitchToMidi(reference.low), high: pitchToMidi(reference.high) },
				)
			: null;
	return { measured, reference, flag };
}

function tessituraRow(
	score: ParsedScore,
	line: Array<VocalLineEvent & { pitch: Pitch }>,
	profile: VoiceProfileSnapshot,
): TessituraRow {
	const reference = profile.tessitura ? { low: profile.tessitura.low, high: profile.tessitura.high } : null;
	const totals = aggregatePhonation(score);

	/* TRUST FIRST. `aggregatePhonation` includes an untrusted bar's time in
	   `byPitch` and says so rather than dropping it. The band is cut from
	   those durations, so a band that a bar the metre contradicts could move is
	   not printed, and the row names the bars instead (brief §5). A bar that
	   cannot move it does not withhold it (Dann, 2026-10-09): the band is cut
	   again with each doubtful bar at 0 to twice its written time, and prints
	   only if it is the same band at every one (`tessitura-robust.ts`). */
	const doubtful = totals.trust.untrustedBars > 0 ? new Set(totals.trust.untrustedMeasureIndices) : null;
	const stable = doubtful ? bandStableUnderDoubt(score, doubtful) : undefined;
	if (doubtful && !stable) {
		return {
			measured: null,
			withheldFor: totals.trust.untrustedMeasureIndices.map((i) => barNumberOf(score, i)),
			reference,
			flag: null,
		};
	}

	const band = stable ?? pachecoTessitura(totals.byPitch);
	if (!band) return { measured: null, withheldFor: null, reference, flag: null };

	/* SPELLED AS THE SCORE SPELLS IT. The band's ends are MIDI numbers, and a
	   MIDI number is two spellings at once; both ends are pitches the line
	   actually sings, so the first sung note at each takes the name. */
	const spell = (midi: number): Pitch | null => line.find((ev) => pitchToMidi(ev.pitch) === midi)?.pitch ?? null;
	const low = spell(band.low);
	const high = spell(band.high);
	if (!low || !high) return { measured: null, withheldFor: null, reference, flag: null };

	const measured = { low, high, basis: band.basis, marginal: band.marginal };
	const flag = reference
		? containment(
				{ low: band.low, high: band.high },
				{ low: pitchToMidi(reference.low), high: pitchToMidi(reference.high) },
			)
		: null;
	return { measured, withheldFor: null, reference, flag };
}

/** Build page one's model from seams that already exist. Pure and deterministic. */
export function buildInsights({ analysisScore, profile, watchList, vowelForEvent, analyzed, readingScore, barTag }: InsightsInputs): InsightsModel {
	const line = pitched(analysisScore);
	const range = rangeRow(line, profile, (analysisScore.graceNotes ?? []).map((g) => g.pitch));
	const tessitura = tessituraRow(analysisScore, line, profile);
	const gated =
		watchList && analyzed && vowelForEvent
			? gatedWatchList(watchList, gateBand({ watchList, analysisScore, ...(readingScore ? { readingScore } : {}), analyzed, profile, vowelForEvent }))
			: watchList;
	const grouped = groupFindings(gated, analysisScore, barTag);
	const phonation = phonationSection(analysisScore, profile, grouped, vowelForEvent);

	/* Option 2, "only as a complement to option 1's claims" (Dann, 2026-09-22):
	   a finding carries seconds at the tempo the section prints, and none
	   where the section prints none. */
	const pricing = secondsPerQuaver(analysisScore);
	const findings = pricing ? grouped.map((f) => ({ ...f, seconds: pricing.price(f.massQuavers) })) : grouped;

	return {
		range,
		tessitura,
		verdict: verdictOf(range, tessitura),
		findings,
		phonation,
		figure: phonation.nothingSung
			? null
			: tessituragram(analysisScore, profile, findings, tessitura, range, phonation.zones),
		passaggioBars: barsNearPassaggio(gated),
	};
}
