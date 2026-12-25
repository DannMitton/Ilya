/**
 * THE CHART'S NUMBERS (N.199 Step 1; lane 106, option A). For each vowel, the zone the chart draws and, for each vowel not
 * yet sung, the placeholder dot. Nothing here draws; `geometry.ts` turns these into a view and `VowelChart.svelte`
 * (Step 4a) turns that into pixels.
 *
 * THE CHART DRAWS ONLY WHAT IT CAN STAND BEHIND (lane 106; brief `brief-code-vowel-chart-honest-areas_r2_2026-12-04.md`, Dann 2026-12-04
 * 18:54, "Make it honest and consistent", and 18:57, "we can't acssume bass values stand for every singer"). Three rules, and why:
 *
 *   1. EVERY AREA WITH `basis: 'guard'` IS THE GUARD'S WINDOW. Its fR1 extent comes from the same function and the same inputs the wizard
 *      gives the guard at `CalibrationWizard.svelte`'s `withPlausibility` (`windowFor` in `engine/plausibility.ts`, the declared type, and
 *      `anchorF1sFor(profile)`), so a singer who sees a guard area sees the window the guard applies. The six Bozeman vowels [i e ɛ ɑ o u]
 *      take the band the declared type fixes, margins applied; it does not move when vowels are sung (Dann 2026-11-12 23:49, "1";
 *      2026-11-13 00:04). For a personal voice (all seven core vowels sung, `isPersonal`) the four lavender vowels [ɪ ɨ a ʌ] take the guard's
 *      window centred on her own anchors (`expectedF1`), and their fR2 centre stays on the type's template ("zones stay", ruling 5).
 *   2. A LAVENDER AREA OF A VOICE NOT YET PERSONAL IS DRAWN ROUND ITS PLACEHOLDER AND CARRIES `basis: 'placeholder'`. Below the seven core
 *      vowels the placeholder dot for [ɪ ɨ a ʌ] is derived from the template's anchors alone (`stand-ins.ts`, the not-personal branch), so
 *      the area is drawn from those same anchors, with the guard's margins. The dot can then never sit outside its own area, which it
 *      could when the area followed her sung anchors and the dot did not (Fable measured Dann's [ɪ] 1.24 and [ɨ] 0.28 semitones past their
 *      ceilings). The guard itself is unchanged: it still centres its window on her sung anchors and still judges every take.
 *   3. WHERE NO AREA IS DRAWN, THE GUARD STILL RUNS. With no declared type, "Not sure", or an id this build does not know, the guard
 *      routes to the union bands (`bucketFor` gives `union`), the widest floor and ceiling over all staves, which fit no one voice. Those
 *      bands are a net for mis-extractions, not a picture of a voice, so the chart draws no area for them, and no placeholder dot from the
 *      five-staff average (Dann 2026-11-19 11:55 to 11:57, "No average"). Her sung dots still draw. Once all seven
 *      core vowels are recorded, a voice with no type takes the areas of the type her own vowels sit closest to (`ovalType`,
 *      `engine/type-guess.ts`; Dann 2026-12-25 03:35 UTC, which changes this lane's DESK DEFAULT of no area): one real staff, never an
 *      average. When her vowels sit far from every staff she still has no area. The guard keeps the union bands for her either way.
 *
 * Every reader of `zones` takes a vowel with no zone, per vowel (`tap.ts`, `ChartLayers.svelte`, `geometry.ts` `fullView`,
 * `VowelCapture.svelte` `targetFor`), because option B will draw partial sets.
 *
 * ONE SET OF VALUES. The fR2 centre and every placeholder dot come from `resolveVowelValues` with `placeholders: 'always'`, the function
 * the forecast reads; the filter of rule 3 lives here, and `resolve-values.ts` and its flag are untouched (`finish-early.ts` and
 * `adapter-golden.test.ts` read it). Every zone's fR2 centre is the type's template with nothing sung, so no zone slides under the dot; a
 * placeholder dot is the value the tract scale (`stand-ins.ts`) gives for that vowel now, so it moves as Ilya learns the voice.
 */
import type { CalibratedFormant, Vowel } from '../engine/types';
import { VOWELS } from '../engine/types';
import { anchorF1sFor, applyMargins, bucketFor, windowFor, type VoiceTypeBucket } from '../engine/plausibility';
import { isPersonal, isSung } from '../engine/sung';
import { ovalType } from '../engine/type-guess';
import { DERIVE_ANCHORS } from '../engine/derivations';
import { resolveVowelValues } from '../engine/resolve-values';
import { WIDE_MARK_VOWEL } from '../engine/synthesis';

/**
 * The half-height of every zone along the second resonance, in semitones (a zone spans twice this).
 *
 * JUDGEMENT, and the DESK'S PLACEHOLDER (brief r5, Step 1.3). Bozeman gives the whole axis and the span within one
 * voice, not a band for each vowel: second resonances lie between about F5 and D7, mostly G5 to C7, and within one
 * voice span about a tenth (*Practical Vocal Acoustics*, 2nd ed. (2025), p. 35; Fig. 5.3, p. 31, a model of F1 and F2
 * for nine vowels on one scale). What he does not chart is an fR2 band for each vowel by voice type, as his boxed
 * charts do for fR1 (`CONTRACT.md` section 8). A zone's width along fR2 is therefore Ilya's own estimate, and the
 * sheet's provenance line says so. The figure matches board D's.
 */
export const FR2_HALF_SPAN_SEMITONES = 2.5;

/** What a zone's fR1 extent rests on: the guard's own window, or the desk's placeholder around a placeholder value. */
export type ZoneBasis = 'guard' | 'placeholder';

export interface Zone {
	vowel: Vowel;
	/** The fR1 window, Hz, unrounded: the guard's, margins applied. */
	f1Low: number;
	f1High: number;
	/** The fR2 centre, Hz. */
	f2Centre: number;
	/** Half the zone's extent along fR2, in semitones (`FR2_HALF_SPAN_SEMITONES`). */
	f2HalfSpanSemitones: number;
	basis: ZoneBasis;
	/** The bucket the guard routed this vowel by. Never `union`: no zone is drawn on the union bands (lane 106). */
	voiceTypeBucket: VoiceTypeBucket;
}

export interface PlaceholderDot {
	vowel: Vowel;
	f1: number;
	f2: number;
	/** `derived`: from sung anchors by the four derivations. `surrogate`: Bozeman's staff scaled to the singer (the tract scale, `stand-ins.ts`), or the template. */
	source: 'derived' | 'surrogate';
	/** Lane 162: [ɨ]'s synthetic value is the least certain, so its hollow dot is drawn wider (`WIDE_MARK_VOWEL`, `synthesis.ts`). */
	wide?: true;
}

/** A reading the singer has sung, as the chart plots it. `f2` is absent when the reading has none. */
export interface SungDot {
	vowel: Vowel;
	f1: number;
	f2?: number;
}

export interface ZoneSet {
	/** In Grayson's inventory order (`VOWELS`): all ten for a declared type or, with none, the closest one (rule 3); otherwise none (lane 106). A reader takes a vowel with no zone. */
	zones: Zone[];
	/** One for every vowel with no stored reading, in the same order; none for a voice on the union bands that is not yet personal (lane 106). */
	placeholders: PlaceholderDot[];
}

/**
 * @param profile the stored readings of the active voice (what the wizard calls `profile`).
 * @param declared the declared voice type, as the wizard passes it to the guard.
 */
export function computeZones(profile: Partial<Record<Vowel, CalibratedFormant>>, declared?: string): ZoneSet {
	const personal = isPersonal(profile);
	const voiceType = ovalType(profile, declared);
	// Rule 3: no area on the union bands, and no placeholder from the five-staff average below five stable core vowels. Her sung dots are `sungDots`'.
	const union = bucketFor(voiceType) === 'union';
	if (union && !personal) return { zones: [], placeholders: [] };
	const anchors = anchorF1sFor(profile);
	// The values the voice would have with nothing sung: the zones' fixed ground.
	const ground = resolveVowelValues({}, voiceType, { placeholders: 'always' });
	// The values it has now: the placeholders, and the personal vowels' derived fR2.
	const now = resolveVowelValues(profile, voiceType, { placeholders: 'always' });

	const zones: Zone[] = [];
	const placeholders: PlaceholderDot[] = [];
	const anySungHere = VOWELS.some((v) => isSung(profile[v]));
	for (const vowel of VOWELS) {
		const sungHere = isSung(profile[vowel]);
		// Rule 2: below five stable core vowels a lavender vowel's placeholder comes from the template's anchors, so its area does too,
		// sung or not (delta 1): the ratios follow her own values only once the voice is personal. A sung dot may sit outside this guide.
		const onPlaceholder = !personal && vowel in DERIVE_ANCHORS;
		const w = onPlaceholder ? null : windowFor(vowel, voiceType, anchors);
		if (union) {
			// A personal voice with no type whose vowels sit far from every staff: no area.
		} else if (w) {
			zones.push({
				vowel,
				f1Low: w.low,
				f1High: w.high,
				// Zones stay (ruling 5): every zone's fR2 centre is the type's template with nothing sung, so no zone slides under a dot,
				// and a personal zone does not move on a re-take of its own vowel. Only a personal zone's fR1 window follows its anchors.
				f2Centre: ground.fR2[vowel],
				f2HalfSpanSemitones: FR2_HALF_SPAN_SEMITONES,
				basis: 'guard',
				voiceTypeBucket: w.voiceTypeBucket
			});
		} else {
			// Round the template's value. Not yet personal, `ground` and `now` agree for an unsung lavender vowel: both derive it from the template's anchors.
			const m = applyMargins(ground.fR1[vowel], ground.fR1[vowel]);
			zones.push({
				vowel,
				f1Low: m.low,
				f1High: m.high,
				f2Centre: ground.fR2[vowel],
				f2HalfSpanSemitones: FR2_HALF_SPAN_SEMITONES,
				basis: 'placeholder',
				voiceTypeBucket: bucketFor(voiceType)
			});
		}
		// THE CHART FILLS ITEM BY ITEM (lane 162; Dann 2026-12-16 18:24 UTC): once she has recorded anything, and until all seven core vowels are
		// recorded, the chart shows her own dots only, never beside research-based ones. With nothing recorded it shows the research-based values for
		// the type she chose; with all seven, a hollow dot for each synthetic vowel ([ɨ] drawn wider).
		if (!sungHere && (personal || !anySungHere)) {
			const src = now.fR1Source[vowel];
			placeholders.push({ vowel, f1: now.fR1[vowel], f2: now.fR2[vowel], source: src === 'derived' ? 'derived' : 'surrogate', ...(personal && vowel === WIDE_MARK_VOWEL ? { wide: true as const } : {}) });
		}
	}
	return { zones, placeholders };
}

/** The stored readings as dots, in Grayson's order: every sung vowel, with its fR2 only when it has a usable one. */
export function sungDots(profile: Partial<Record<Vowel, CalibratedFormant>>): SungDot[] {
	const out: SungDot[] = [];
	for (const vowel of VOWELS) {
		const f = profile[vowel];
		if (!isSung(f)) continue;
		out.push({ vowel, f1: f.f1, ...(typeof f.f2 === 'number' && f.f2 > 0 ? { f2: f.f2 } : {}) });
	}
	return out;
}

/**
 * THE ZONE TEST (lane 107; brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`, item 1). How far a sung dot sits from the centre of its own
 * zone, in the zone's own half-widths, squared: the ellipse the chart draws (`zoneEllipse`, `tap.ts`; `ChartLayers.svelte`) is where this is 1. The
 * chart's view cancels, so the figure is the same at every zoom. Along fR1 the centre is the window's geometric middle and the half-width half its
 * span in log frequency; along fR2 the centre is `f2Centre` and the half-width `f2HalfSpanSemitones` semitones. `f2Quality` takes no part, as it
 * takes none in the drawing: the dot is the dot `sungDots` gives. A dot with no fR2 is drawn as a bar across the zone, so only its fR1 counts.
 */
export function zoneDistanceSquared(dot: SungDot, zone: Zone): number {
	const lnLow = Math.log(zone.f1Low);
	const lnHigh = Math.log(zone.f1High);
	const y = (Math.log(dot.f1) - (lnLow + lnHigh) / 2) / ((lnHigh - lnLow) / 2);
	if (dot.f2 === undefined) return y * y;
	const x = (Math.log(zone.f2Centre) - Math.log(dot.f2)) / ((zone.f2HalfSpanSemitones * Math.LN2) / 12);
	return x * x + y * y;
}

/**
 * Floating point's allowance at the edge (lane 107, DESK DEFAULT, 2026-12-07): a point built exactly on the ellipse computes to within a few parts in
 * 1e15 of 1 (1.0000000000000022 at (0.6, 0.8)), so the test reads "over 1" as over `1 + EDGE_TOLERANCE`, and a dot on the edge counts as inside, as the
 * brief says. This is not a tolerance band: Dann's "no tolerance band" (2026-11-18 23:49, `outside.ts`) stands, and 1e-9 only absorbs float error, far
 * below anything a reading can resolve.
 */
export const EDGE_TOLERANCE = 1e-9;

/**
 * Whether a sung dot lies outside its own zone as drawn (lane 107): outside where the squared distance is over 1 (with `EDGE_TOLERANCE`); a dot exactly
 * on the edge is inside. A dot with no fR2 (the bar) is outside where its fR1 is below `f1Low` or above `f1High`. Pure. It judges nothing about the reading: the summary's
 * note (`outside.ts`, `outsideZoneVowels`) only describes, and no reading is dropped, demoted, or altered (`docs/memory/PRODUCT.md:1328`).
 */
export function outsideOwnZone(dot: SungDot, zone: Zone): boolean {
	if (dot.f2 === undefined) return dot.f1 < zone.f1Low || dot.f1 > zone.f1High;
	return zoneDistanceSquared(dot, zone) > 1 + EDGE_TOLERANCE;
}
