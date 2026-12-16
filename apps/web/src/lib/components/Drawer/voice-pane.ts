/**
 * THE VOICE PANE AT REST, as data (N.203 lane 60, Step 2; plan r4 sections 4.1 and 4.2). The pane's sentence, the name of its door to
 * recording, and whether "Your vowel space" shows. Pure, so the sentence states are tested without a browser. A further state of the
 * pane, with no voice saved, is the first-launch form (`ProfileSwitcher.svelte`), not a sentence.
 *
 * BELOW FIVE STABLE CORE VOWELS (lanes 67 and 68; Dann 2026-11-18 13:57 and 14:00) one sentence, for every type, says how many of the six core vowels are sampled and stable, which, and how many
 * more complete the singer's own profile (`calib.pane.belowCore`); it is tested before the count of ten, since five stable core vowels, not ten vowels, complete a profile. The count of the other states is
 * every sung vowel. "Recorded" means sung: the count the closed pane's line prints (`usableReadingCount`, `profileStore.ts`; `isSung`, `voice/engine/sung.ts`), so a
 * reading beyond Ilya's reference values counts as a kept one does (lane 66, Step 5), and a stored estimate or a take with no first resonance does not,
 * where the summary's table, which draws every stored reading, draws them.
 */
import { t, type Language } from '$lib/i18n';
import { PERSONAL_CORE_MIN } from '$lib/voice/engine/sung';
import type { Vowel } from '$lib/voice/engine/types';
import { vowelList } from '$lib/analysis/placeholder-line';
import { hasPlaceholderProfile } from '$lib/voice/engine/stand-ins';
import { chosenTypeLabel, fillVoiceType, isTier1, voiceTypePrint } from '$lib/voice/voiceTypes';

export interface PaneSentenceInput {
	/** `usableReadingCount(voiceFormants)`, 0 to 10. */
	usable: number;
	/** `stableCore(voiceFormants)` (`voice/engine/sung.ts`): the core vowels sampled and stable, in roster order, 0 to 6 of them. Under five, the profile is not yet complete (lane 68). */
	core: readonly Vowel[];
	/** The stored Tier 1 id, if any. An id this build does not know counts as none. */
	voiceType?: string;
	/**
	 * True when every vowel left can be worked out from the ones recorded (lane 59's `finishEarlyState(...).kind === 'work-out'`,
	 * `voice/chart/finish-early.ts`). Until that lane is merged the page passes `false`.
	 */
	restWorkedOut: boolean;
	/** Lane 162: the vowels *Ilya* synthesizes for this voice ([ɨ ɪ ʌ] not recorded), in roster order. Read only once all seven core vowels are recorded. */
	synthetic?: readonly Vowel[];
}

export type PaneState = 'none' | 'typed-generic' | 'not-sure' | 'some-fills' | 'some-works-out' | 'all';

export function paneState(i: PaneSentenceInput): PaneState {
	// SEVEN CORE VOWELS OR NONE (lane 162; Dann 2026-12-16 05:13 to 05:18 UTC). With all seven recorded the profile is hers; below seven
	// nothing recorded is used (an unfinished intake is not saved), so the sentence is the voice type's.
	if (i.core.length >= PERSONAL_CORE_MIN) return i.usable >= 10 ? 'all' : 'some-fills';
	if (!isTier1(i.voiceType)) return 'none';
	if (i.voiceType === 'not-sure') return 'not-sure';
	// Every other Tier 1 id has research-based values (eight types, QUEUE row 167).
	return 'typed-generic';
}

const KEY: Record<Exclude<PaneState, 'some-fills' | 'some-works-out'>, string> = {
	none: 'calib.pane.none',
	'typed-generic': 'calib.pane.typedGeneric',
	'not-sure': 'calib.pane.notSure',
	all: 'calib.pane.all'
};

/** The sentence. Numerals in the count; the counted forms for one vowel left are the ratified "last one" forms. */
export function paneSentence(i: PaneSentenceInput, language: Language): string {
	const state = paneState(i);
	if (state === 'some-fills' || state === 'some-works-out') {
		const synthetic = i.synthetic ?? [];
		return t(synthetic.length === 1 ? 'calib.pane.fillsOne' : 'calib.pane.fills', language).replace('{vowels}', vowelList(synthetic, language));
	}
	const text = t(KEY[state], language);
	if (state === 'typed-generic') {
		// Every Tier 1 type with a placeholder profile: the Tier 1 id, never a finer label, since "a {voiceType} voice" must read with "a" for every type and a bass who chose octavist reads "a bass voice".
		return fillVoiceType(text, chosenTypeLabel(i.voiceType, language) ?? '', language);
	}
	return text;
}

/** The door to recording, named for the state: 0 usable, 1 to 9, 10. */
export function recordDoorKey(usable: number): string {
	// Lane 162: "Carry on recording" from seven core vowels to nine recorded; below seven nothing is saved, so the door is the first one.
	return usable >= 10 ? 'calib.pane.door.again' : usable >= PERSONAL_CORE_MIN ? 'calib.pane.door.carryOn' : 'calib.pane.door.record';
}

/**
 * "Your vowel space" shows when the voice has a stored reading, or a declared type with placeholder values: the eight types of
 * `PLACEHOLDER_PROFILE_TYPES`, contralto, countertenor, and bass-baritone among them (QUEUE row 167; DESK DEFAULT, brief r4 section 4.6). It does
 * not show for "Not sure" or no type with nothing stored: they take no placeholder profile (ruling of 2026-11-19, section 8).
 */
export function showVowelSpaceDoor(hasStoredReading: boolean, voiceType?: string): boolean {
	return hasStoredReading || hasPlaceholderProfile(voiceType);
}

/** The voice type as the pane's control prints it: the built label, and for "Not sure" (which `voiceTypePrint` leaves empty) its own name. */
export function typeControlLabel(choice: { voiceType?: string; voiceTypeSpecific?: string; voiceTypeOther?: string } | undefined, language: Language): string | undefined {
	const printed = voiceTypePrint(choice, language);
	const label = printed ?? (choice?.voiceType === 'not-sure' ? t('voiceType.type.not-sure', language) : undefined);
	return label ? label.charAt(0).toLocaleUpperCase(language) + label.slice(1) : undefined;
}

/**
 * THE VOICE-TYPE ROW'S HEADER (lane 113, brief A1 r2 item 1, DESK DEFAULT). The row keeps its name, "Voice type" (`voiceType.heading`), and
 * shows the type as its state in `StationHeader`'s status slot: the built label, the singer's own Other text as typed, "Not sure" by its own
 * name, or, with no type chosen, "Choose a voice type" (`calib.pane.chooseType`). Before lane 113 the label itself was the chosen type, so
 * a closed row read a bare "Bass". Pure, so the three states are tested without a browser.
 */
export function voiceTypeRowHeader(
	choice: { voiceType?: string; voiceTypeSpecific?: string; voiceTypeOther?: string } | undefined,
	language: Language
): { label: string; status: string } {
	return {
		label: t('voiceType.heading', language),
		status: typeControlLabel(choice, language) ?? t('calib.pane.chooseType', language)
	};
}
