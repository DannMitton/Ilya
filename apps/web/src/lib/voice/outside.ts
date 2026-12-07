/**
 * The summary's one note on the take's own steadiness (Dann 2026-11-17 23:21 to 23:38, `docs/memory/OPEN.md`, "VOICE: HOW ILYA MEETS A VOICE, AND A BREAK"; lane 67).
 *
 * Capture asks nothing. The summary names the readings that were UNSTABLE, once, and offers Keep or Re-take: a reading whose own evidence is `confidence ===
 * 'low'` (no stable window, a rejected detection, or a signal-to-noise ratio under 12 dB; `analyze.ts`). It is not a comparison with reference values for a
 * voice type, or with the other vowels. Not `reading === 'provisional'`: before lane 64 the guard and the [ɨ] pass also wrote `provisional` on readings with good
 * evidence (`docs/memory/OPEN.md:3800`), and `keepReading` already treats `confidence` as the truth (`plausibility.ts`). Keep marks the reading kept
 * (`plausibilityOverride`, whose name now means "kept") and quiets the note; it changes no number.
 *
 * The note's older form, the readings "outside the values Ilya draws on for {type} voices" and its "Beyond Ilya's reference values" mark, are retired
 * (`i18n.ts`: `calib.summary.outside`, `calib.summary.outsideNoType`, `calib.roster.kept`).
 */
import type { CalibratedFormant, Vowel } from './engine/types';
import { applyIghDivergence, type IghReading } from './engine/divergence';
import { CORE_VOWELS, isPersonal, isSung } from './engine/sung';
import { bucketFor } from './engine/plausibility';
import { computeZones, outsideOwnZone, sungDots, zoneDistanceSquared, type SungDot, type Zone } from './chart/zones';

/** The unstable readings among `order`, kept ones excluded, in the order given (the roster's). A reading counts here only if it is sung (`isSung`). */
export function outsideVowels(
	profile: Partial<Record<Vowel, CalibratedFormant>>,
	order: readonly Vowel[]
): Vowel[] {
	return order.filter((g) => {
		const f = profile[g];
		// A far-off [ɨ] that is also unstable is named by its own note only, so the summary holds one note per vowel.
		return isSung(f) && f.confidence === 'low' && !f.plausibilityOverride && !(g === 'ɨ' && farOffIgh(profile));
	});
}

/**
 * THE FAR-OFF [ɨ] (ruled 2026-11-13 15:13, message ratified 15:29, `docs/memory/OPEN.md:3800-3801`; lane 67, Step 7): a sung [ɨ] far from where the singer's [i] and [u]
 * place it (`applyIghDivergence`, `engine/divergence.ts`: 50 Hz in fR1 or 100 Hz in fR2 off the formula), for a PERSONAL voice only. Below five core vowels
 * Ilya uses no value built from the singer's [i] and [u], so the message would not be true. The note goes quiet on Keep (`plausibilityOverride`), on the mark
 * (`useEstimate`, which `isSung` reads), or on a fresh take, which replaces the reading object. Pure: the pass describes on a clone and the profile is untouched.
 */
export function farOffIgh(profile: Partial<Record<Vowel, CalibratedFormant>>): boolean {
	const igh = profile['ɨ'];
	if (!isPersonal(profile) || !isSung(igh) || igh.plausibilityOverride) return false;
	// A sung [ɨ] with no usable second resonance is never far-off: the pass would read the missing fR2 as 0 and call it divergent, and the singer would be told [ɨ] sits away from [i] and [u] when only its fR2 is missing (lane 68, Fix 2).
	if (!(typeof igh.f2 === 'number' && igh.f2 > 0) || igh.f2Quality === 'absent') return false;
	const clone: Partial<Record<Vowel, IghReading>> = { ...profile, ɨ: { ...igh } };
	applyIghDivergence(clone);
	return clone['ɨ']?.isDivergent === true;
}

/** One reading outside its own oval: the dot as drawn, the zone, and the squared normalised distance (`zoneDistanceSquared`), for the console line. */
export interface ZoneExcursion {
	vowel: Vowel;
	dot: SungDot;
	zone: Zone;
	distanceSquared: number;
}

/**
 * THE ZONE NOTE (lane 107; brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`; Dann 2026-11-18 23:45 and 23:49, "Any excursion outside the expected ovoid
 * is worthy of mention", no tolerance band). The sung readings, not kept, that land outside their own vowel's coloured oval, in `order`. It DESCRIBES and
 * never demotes, discards, or blocks a reading (`docs/memory/PRODUCT.md:1328`): nothing here changes the profile.
 *
 * Narrowed by Dann's rulings (2026-12-04 18:54 to 19:39; 2026-12-07 00:44 UTC, "yes"):
 *   - the six core vowels only ([i e ɛ ɑ o u], `CORE_VOWELS`), whose ovals' height is Bozeman's bands widened by Ilya. Their place and width along the second
 *     resonance are Ilya's estimate, and the note fires there too. The four lavender vowels [ɪ ɨ a ʌ] get no zone note; [ɨ] keeps its own (`farOffIgh`).
 *   - a declared type only: a zone with `basis: 'guard'`, and `bucketFor(voiceType) !== 'union'`, so a voice with no type, "Not sure", or an unknown id gets none
 *     (and no ovals from her own vowels get one until Dann rules them). The summary already invites an untyped voice to choose a type (`sheet.legend.noZones`).
 *   - one note per vowel: a reading the unstable note names (`outsideVowels`) is left to that note, the likelier cause; Keep there quiets both.
 * The test reads its window from `computeZones`, never from the stored `plausibility`, because the anchors can have moved since the take; and it takes the dot
 * the chart plots (`sungDots`), so the note and the dot cannot disagree.
 */
export function zoneExcursions(
	profile: Partial<Record<Vowel, CalibratedFormant>>,
	order: readonly Vowel[],
	voiceType?: string
): ZoneExcursion[] {
	if (bucketFor(voiceType) === 'union') return [];
	const zones = computeZones(profile, voiceType).zones;
	if (!zones.length) return [];
	const unstable = new Set(outsideVowels(profile, order));
	const dots = new Map(sungDots(profile).map((d) => [d.vowel, d]));
	const out: ZoneExcursion[] = [];
	for (const vowel of order) {
		if (!CORE_VOWELS.includes(vowel) || unstable.has(vowel) || profile[vowel]?.plausibilityOverride) continue;
		const dot = dots.get(vowel);
		const zone = zones.find((z) => z.vowel === vowel);
		if (!dot || !zone || zone.basis !== 'guard' || !outsideOwnZone(dot, zone)) continue;
		out.push({ vowel, dot, zone, distanceSquared: zoneDistanceSquared(dot, zone) });
	}
	return out;
}

/** The vowels the zone note names (`zoneExcursions`), in `order`. */
export function outsideZoneVowels(profile: Partial<Record<Vowel, CalibratedFormant>>, order: readonly Vowel[], voiceType?: string): Vowel[] {
	return zoneExcursions(profile, order, voiceType).map((e) => e.vowel);
}

/** The profile with the singer's choice "Use Ilya's estimate for now" marked on [ɨ]: a new profile; the reading itself stays stored. */
export function markUseEstimate(profile: Partial<Record<Vowel, CalibratedFormant>>): Partial<Record<Vowel, CalibratedFormant>> {
	const igh = profile['ɨ'];
	return igh ? { ...profile, ɨ: { ...igh, useEstimate: true } } : profile;
}

/** The summary's three notes. */
export type OutsideNoteKind = 'unstable' | 'igh' | 'zone';

/**
 * The note's string key: the unstable readings' sentence (`count` is how many readings it names: one takes `calib.summary.unstableOne`, "This reading was unstable", lane 68;
 * two or more take `calib.summary.unstable`), the far-off [ɨ]'s (`kind` 'igh', `calib.summary.outsideIgh`, ratified 2026-11-13 15:29), or the zone note's (`kind` 'zone',
 * lane 107: `calib.summary.outsideZoneOne` for one reading, `calib.summary.outsideZone` for two or more). The unstable and [ɨ] notes name no voice type; the zone
 * note names it ("the range Ilya expects for this vowel in your voice type", ratified by Dann 2026-12-07 00:47 UTC). The words live in `i18n.ts` alone.
 */
export function outsideNote(kind: OutsideNoteKind = 'unstable', count = 2): { key: string } {
	if (kind === 'igh') return { key: 'calib.summary.outsideIgh' };
	if (kind === 'zone') return { key: count === 1 ? 'calib.summary.outsideZoneOne' : 'calib.summary.outsideZone' };
	return { key: count === 1 ? 'calib.summary.unstableOne' : 'calib.summary.unstable' };
}
