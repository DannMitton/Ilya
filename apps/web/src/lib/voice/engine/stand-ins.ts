/**
 * STAND-IN VOWEL VALUES: no vowel left blank (QUEUE row 17). Ruled by Dann
 * 2026-10-01 02:56 (`docs/memory/OPEN.md`, "THE STAND-IN VOWEL VALUES"):
 * "ok I rule in this design, with the voice-type mapping, as the method for
 * the stand-in values." It carries out his ruling of 2026-09-16 (`PRODUCT.md`,
 * "Ten vowels, Grayson's, and no others"): no vowel is ever blank; a gap is
 * filled from Bozeman, flagged, until the singer sings it. The brief is
 * `docs/sessions/brief-code-stand-in-vowels_r1_2026-10-01.md`.
 *
 * THE METHOD, in the ruling's steps:
 * 1. A TEMPLATE, the Bozeman staff for the singer's voice type, held in
 *    `plausibility.ts` as `CORE_BANDS` with its sources (`BAND_SOURCES`: *Kinesthetic
 *    Voice Pedagogy*, 2nd ed., 2021, and his website for baritones; the ruling named
 *    the 2013 chart of *Practical Vocal Acoustics*): each Bozeman vowel's value is the
 *    geometric centre of its band. That chart is fR1 only (Bozeman gives fR2 elsewhere: PVA 2nd ed. p. 35 and Fig. 5.3), so the fR2
 *    template is Mitton (2020) Table 5.3's fR2 for the six vowels (p. 81),
 *    scaled into the bucket by the geometric mean of the bucket's fR1 template
 *    over the bass bucket's (DESK DEFAULT in the brief, flagged).
 * 2. A VOICE BELOW SEVEN CORE VOWELS (`sung.ts`, `isPersonal`) takes the declared type's
 *    template whole (`middle` for "Not sure" and none), and nothing she has recorded is mixed
 *    in: `resolve-values.ts` says so. The four vowels Bozeman does not chart are derived from the
 *    template's own anchors (`derivations.ts`).
 * 3. A VOICE WITH ALL SEVEN takes nothing from here: `synthesis.ts` works out what is missing.
 *
 * Computed per snapshot and never stored (`CONTRACT.md` §6).
 */
import { bucketFor, CORE_BANDS, type BozemanVowel } from './plausibility';
import { DERIVE_ANCHORS, derive } from './derivations';
import type { Vowel } from './types';

export type StandInBucket = 'soprano' | 'tenor-mezzo' | 'baritone' | 'bass' | 'middle';
export type Provenance = 'sung' | 'derived' | 'surrogate';
/** The step that made a value: Dann's step 4, "every stand-in is flagged with the step that made it". */
type StandInStep = 'template' | 'derived';

export const BOZEMAN_VOWELS: readonly BozemanVowel[] = ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'];

/** Mitton (2020), Table 5.3, p. 81: fR2 in Hz for the six Bozeman vowels, a bass's (read by the desk 2026-10-01). */
export const MITTON_FR2: Readonly<Record<BozemanVowel, number>> = { i: 1705, e: 1532, ɛ: 1311, ɑ: 1013, o: 826, u: 804 };

/**
 * The starting staff for a declared voice type (the ruling's mapping). Mezzo,
 * contralto, tenor, and countertenor share Bozeman's tenor-mezzo staff, which
 * agrees with the 2013 page's Mezzo and Tenor staves on every vowel Ilya uses.
 * The routing is the guard's own (`bucketFor`, `plausibility.ts`), so a type can
 * never take its placeholders from one staff and its areas from another.
 * COUNTERTENOR BY THE TRACT: DESK INFERENCE, flagged in the ruling. "Not sure"
 * or none: the middle of all five staves.
 */
export function standInBucket(voiceType?: string): StandInBucket {
	const bucket = bucketFor(voiceType);
	return bucket === 'union' ? 'middle' : bucket;
}

/**
 * QUEUE rows 166 and 167: the eight declared types (Tier 1 ids, `voiceTypes.ts`)
 * whose stand-ins alone make a working profile, so INSIGHTS and MELODY can
 * compute from the template when nothing is sung. Five have published values
 * (row 166). Contralto, countertenor, and bass-baritone borrow the staff
 * `standInBucket` names for them, and every page that uses the borrowing says
 * so (`borrowedStaffLabel`, `voiceTypes.ts`); Dann ruled it 2026-11-19, section 1
 * of `docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md` (transparency
 * is paramount; the concession is stated on the page). "Not sure" and no type
 * are left out on purpose and take no starting profile: section 8 of that
 * ruling (Dann, 2026-11-19 11:55 to 11:57), "No average", because an average
 * of five staves corresponds to no vocal tract. The five-staff average stays in
 * `template('middle')` as the chart's drawing ground and the fill for a partly
 * sampled voice, and is no one's starting profile.
 * The singer's word for these values is "placeholder"; "generic" is internal.
 */
export const PLACEHOLDER_PROFILE_TYPES = [
	'soprano',
	'mezzo-soprano',
	'contralto',
	'countertenor',
	'tenor',
	'baritone',
	'bass-baritone',
	'bass'
] as const;

/** Whether a declared type alone may stand in for a voice that has sung nothing usable. */
export function hasPlaceholderProfile(voiceType?: string): boolean {
	const t = (voiceType ?? '').trim().toLowerCase();
	return (PLACEHOLDER_PROFILE_TYPES as readonly string[]).includes(t);
}

const geo = (xs: readonly number[]) => Math.exp(xs.reduce((a, x) => a + Math.log(x), 0) / xs.length);

/**
 * The template, fR1 and fR2, for a bucket. "The middle of all five" is the
 * geometric middle of Bozeman's five staves, where Mezzo and Tenor are the
 * one `tenor-mezzo` set counted for each (DESK DEFAULT: the ruling's five,
 * where the brief wrote four).
 */
export function template(bucket: StandInBucket): { f1: Record<BozemanVowel, number>; f2: Record<BozemanVowel, number> } {
	const centre = (b: keyof typeof CORE_BANDS, v: BozemanVowel) => Math.sqrt(CORE_BANDS[b][v][0] * CORE_BANDS[b][v][1]);
	const five: Array<keyof typeof CORE_BANDS> = ['soprano', 'tenor-mezzo', 'tenor-mezzo', 'baritone', 'bass'];
	const f1 = {} as Record<BozemanVowel, number>;
	for (const v of BOZEMAN_VOWELS) f1[v] = bucket === 'middle' ? geo(five.map((b) => centre(b, v))) : centre(bucket, v);
	const scale = geo(BOZEMAN_VOWELS.map((v) => f1[v] / centre('bass', v)));
	const f2 = {} as Record<BozemanVowel, number>;
	for (const v of BOZEMAN_VOWELS) f2[v] = MITTON_FR2[v] * scale;
	return { f1, f2 };
}

export interface StandInReport {
	/** The staff the values came from. */
	bucket: StandInBucket;
	/** The step that made each stand-in, by vowel. */
	steps: Record<string, StandInStep>;
}

/** The research-based values for a voice type, for all ten vowels, to 0.1 Hz, and how each was made. */
export function researchValues(voiceType?: string): { fR1: Record<string, number>; fR2: Record<string, number>; report: StandInReport } {
	const bucket = standInBucket(voiceType), shape = template(bucket);
	const fR1: Record<string, number> = {}, fR2: Record<string, number> = {}, steps: Record<string, StandInStep> = {};
	for (const v of BOZEMAN_VOWELS) {
		fR1[v] = Math.round(shape.f1[v] * 10) / 10;
		fR2[v] = Math.round(shape.f2[v] * 10) / 10;
		steps[v] = 'template';
	}
	for (const vowel of Object.keys(DERIVE_ANCHORS) as Vowel[]) {
		const d = derive(vowel, { f1: fR1, f2: fR2 });
		if (!d) continue;
		fR1[vowel] = d.f1;
		fR2[vowel] = d.f2;
		steps[vowel] = 'derived';
	}
	return { fR1, fR2, report: { bucket, steps } };
}
