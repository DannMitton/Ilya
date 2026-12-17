/**
 * MELODY's blank state: what it asks, and what its NOTES say (lane 78, brief `docs/sessions/brief-code-lane78-blank-states_r3_2026-11-21.md`,
 * step 2). PURE: the voice's state and a language in, runs out, so the state table is tested without a browser.
 *
 * THE TABLE (the lane's contract; `MarkupPane.svelte` reads `adapted.completeness.formants` and `adapted.generic`, and adds no fourth test):
 *
 * | Voice state                                  | Ask          | NOTES                                                              |
 * | none (`!completeness.formants`)              | both missing | none                                                               |
 * | a type chosen, nothing sung (`generic`)      | score        | none: the title line already says whose values (`profile.subtitlePlaceholder`) |
 * | complete (all seven core vowels, lane 162)   | score        | the status line                                                    |
 *
 * The provisional sentence on an incomplete profile is a DESK DEFAULT: MELODY drew it at any count before this lane, and dropping it would stop
 * telling a singer with three vowels that one of them is provisional. The sentence names VOICE and no direction, and VOICE is a link
 * (`components/Paper/blank-state.ts`).
 */
import type { Language } from '$lib/i18n';
import type { Vowel } from '$lib/voice/engine/types';
import { linkParts, type BlankAsk, type BlankPart } from '$lib/components/Paper/blank-state';
import { statusLineFor } from './profile-status';

/** MELODY with no score asks for the voice too when it has none, because marking is what MELODY is for (Dann 2026-11-19 09:35). */
export function melodyAsk(voiceMissing: boolean): BlankAsk {
	return voiceMissing ? 'both' : 'score';
}

export interface MelodyNotesInput {
	generic: boolean;
	sampledCount: number;
	personal: boolean;
	core: readonly Vowel[];
	/** The sung vowels whose reading is provisional, in the roster's order. */
	provisional: readonly Vowel[];
	language: Language;
}

/** MELODY's NOTES, as paragraphs of runs. An empty list draws no NOTES heading. */
export function melodyNotes(o: MelodyNotesInput): BlankPart[][] {
	// Lane 162: a voice below seven core vowels shows the voice type's values, and the title line says whose (`profile.subtitlePlaceholder`);
	// the partial-profile and provisional sentences are retired (B5, B13).
	if (o.generic || !o.personal) return [];
	const status = statusLineFor({ sampledCount: o.sampledCount, personal: o.personal, core: o.core }, o.language);
	return [linkParts(status, o.language, ['voice'])];
}
