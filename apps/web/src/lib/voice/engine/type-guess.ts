/**
 * WHAT ILYA HEARS IN THE SEVEN VOWELS: a reasonable guess at the voice type, and a response when the chosen type and the vowels clearly part
 * ways (Dann, 2026-12-25 03:25 and 03:35 UTC). The principle he accepted at 03:34: "Ilya says what it hears. The singer chooses what to call it." So
 * the guess is an offer in the VOICE pane and the ovals on the chart (`ovalType`). It stores no type, and MELODY and INSIGHTS work from the
 * singer's own vowels as before. Only the singer sets `voiceType`.
 *
 * THE COMPARISON. Her first resonances for the six vowels Bozeman charts, against the centres of each of his four sets (`CORE_BANDS`): the closest set
 * is the one at the smallest root mean square distance in semitones, whether or not every vowel falls in its bands (Dann, 03:35 UTC, "even if not all
 * of them match"). Of the four measures tried (this, the mean absolute distance, the mean shift, and the median shift) it found the right set most
 * often. [a] is recorded but has no Bozeman band, so it takes no part. fR2 takes none either: Ilya's fR2 for every type is one bass's scaled
 * (`stand-ins.ts`), so it would be the same evidence twice.
 *
 * THE MARGIN between two sets is how far, in semitones, the whole voice would have to move toward the farther one before the two tied. A singer's own
 * vowel pattern does not change it, where a plain difference of the two distances shrinks as the pattern grows.
 *
 * WHAT IT CANNOT DO. Mezzo-soprano and tenor share one set, so the vowels never tell them apart: both are named. The soprano set lies only 0.75
 * semitone from it. Contralto, countertenor, and bass-baritone have no set of their own: a guess never names them, and a singer who chose one is
 * compared with the set it borrows (`bucketFor`).
 *
 * A COUNTERTENOR HEARS NO DIFFERENCE. That type is named for the register sung, and the tract behind it may be a tenor's, a baritone's, or a bass's
 * (DESK DEFAULT), so the vowels cannot contradict the choice.
 *
 * NEIGHBOURS NEVER DIFFER. Two sets next to each other lie 0.75 to 1.42 semitones apart, too little to contradict a singer, so Ilya raises a difference
 * only across at least one set between: a soprano whose vowels sit closer to the mezzo set, or a baritone whose vowels sit closer to the bass set,
 * hears nothing.
 *
 * THE LIMITS ARE JUDGEMENTS, set against a simulation, because no published study gives sung first resonances by voice type. The measurement and its
 * figures: `docs/sessions/memo-voice-type-guess_r1_2026-12-25.md`.
 */
import type { CalibratedFormant, Vowel } from './types';
import { CORE_BANDS, bucketFor, type BozemanVowel, type VoiceTypeBucket } from './plausibility';
import { isPersonal } from './sung';

/** One of Bozeman's four sets. */
export type TypeSet = Exclude<VoiceTypeBucket, 'union'>;

const VOWELS_COMPARED: readonly BozemanVowel[] = ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'];
const SETS = ['soprano', 'tenor-mezzo', 'baritone', 'bass'] as const satisfies readonly TypeSet[];

/** The voice types a set stands for when Ilya names it. */
const TYPES_OF: Record<TypeSet, readonly GuessedType[]> = {
	soprano: ['soprano'],
	'tenor-mezzo': ['mezzo-soprano', 'tenor'],
	baritone: ['baritone'],
	bass: ['bass'],
};
export type GuessedType = 'soprano' | 'mezzo-soprano' | 'tenor' | 'baritone' | 'bass';

/** A near tie: a second set within this margin of the closest one is named beside it, in semitones. */
export const NEAR_TIE = 0.25;
/** The chosen type's set must lose by at least this margin before Ilya says anything, in semitones; with any one vowel left out, too, so one odd take never raises it. */
export const CLEARLY_CLOSER = 0.75;
/** Beyond this distance from every set, Ilya hears no type, in semitones. */
export const FAR_FROM_EVERY_SET = 5;

const centre = (set: TypeSet, v: BozemanVowel): number => Math.sqrt(CORE_BANDS[set][v][0] * CORE_BANDS[set][v][1]);
const semitones = (a: number, b: number): number => 12 * Math.log2(a / b);
const meanSquare = (vowels: readonly BozemanVowel[], of: (v: BozemanVowel) => number): number => vowels.reduce((sum, v) => sum + of(v) ** 2, 0) / vowels.length;

type Own = Record<BozemanVowel, number>;

/** Her six compared first resonances, or null before all seven core vowels are recorded. */
function ownVowels(formants: Partial<Record<Vowel, CalibratedFormant>>): Own | null {
	if (!isPersonal(formants)) return null;
	const own = {} as Own;
	for (const v of VOWELS_COMPARED) own[v] = formants[v]!.f1;
	return own;
}

function compare(own: Own, vowels: readonly BozemanVowel[] = VOWELS_COMPARED) {
	const squared = (set: TypeSet) => meanSquare(vowels, (v) => semitones(own[v], centre(set, v)));
	const best = SETS.reduce((b, s) => (squared(s) < squared(b) ? s : b));
	/** THE MARGIN by which `set` loses to the closest set; 0 for the closest itself. */
	const margin = (set: TypeSet): number =>
		set === best ? 0 : (squared(set) - squared(best)) / (2 * Math.sqrt(meanSquare(vowels, (v) => semitones(centre(set, v), centre(best, v)))));
	return { best, margin, distance: Math.sqrt(squared(best)) };
}

/** The set her vowels sit closest to, or null: before the seventh core vowel, or far from every set. */
export function closestSet(formants: Partial<Record<Vowel, CalibratedFormant>>): TypeSet | null {
	const own = ownVowels(formants);
	if (!own) return null;
	const { best, distance } = compare(own);
	return distance > FAR_FROM_EVERY_SET ? null : best;
}

/**
 * THE TYPE WHOSE OVALS THE CHART DRAWS: the one she chose; with none chosen, one that routes to the closest set (Dann, 03:35 UTC: "it's reasonable for Ilya to
 * use the ovoid configuration for a voice type that it determines is close enough"). This is one real set, never an average of several (Dann
 * 2026-11-19, "No average"). `countertenor` stands for the set mezzo-soprano and tenor share because it is the id whose staff label says both
 * (`borrowedStaffLabel`). It routes the drawing only, and is never stored or shown as her type.
 */
export function ovalType(formants: Partial<Record<Vowel, CalibratedFormant>>, voiceType: string | undefined): string | undefined {
	if (bucketFor(voiceType) !== 'union') return voiceType;
	const set = closestSet(formants);
	return set === null ? voiceType : set === 'tenor-mezzo' ? 'countertenor' : set;
}

export type Heard =
	/** No type chosen, or "Not sure": the types her vowels sit closest to. */
	| { kind: 'guess'; types: readonly GuessedType[]; key: string }
	/** A type is chosen and her vowels sit clearly closer to another. */
	| { kind: 'differs'; types: readonly GuessedType[]; key: string };

/**
 * What Ilya says about the voice type, or null when it says nothing: fewer than seven core vowels, vowels far from every set, or a chosen type
 * that her vowels do not clearly contradict. `fits` screens the types it may offer: the pane passes her typed range (`range-check.ts`), so Ilya
 * never offers a type that her range reaches past. `key` names the pairing, so that "Keep", or carrying on without a type, answers it once.
 */
export function hearVoiceType(formants: Partial<Record<Vowel, CalibratedFormant>>, voiceType: string | undefined, fits: (type: GuessedType) => boolean = () => true): Heard | null {
	const own = ownVowels(formants);
	const best = closestSet(formants);
	if (!own || !best) return null;
	const { margin } = compare(own);
	const rival = SETS.filter((s) => s !== best).reduce((a, b) => (margin(b) < margin(a) ? b : a));
	const types = SETS.filter((s) => s === best || (s === rival && margin(s) < NEAR_TIE)).flatMap((s) => TYPES_OF[s]).filter(fits);
	if (types.length === 0) return null;

	const chosen = bucketFor(voiceType);
	if (chosen === 'union') return { kind: 'guess', types, key: `none>${best}` };
	if (voiceType === 'countertenor') return null;
	const apart = (set: TypeSet) => Math.abs(SETS.indexOf(set) - SETS.indexOf(chosen));
	if (apart(best) < 2 || margin(chosen) < CLEARLY_CLOSER) return null;
	for (const left of VOWELS_COMPARED) {
		const without = compare(own, VOWELS_COMPARED.filter((v) => v !== left));
		if (apart(without.best) < 1 || without.margin(chosen) < CLEARLY_CLOSER) return null;
	}
	const others = types.filter((id) => bucketFor(id) !== chosen);
	return others.length === 0 ? null : { kind: 'differs', types: others, key: `${voiceType}>${best}` };
}
