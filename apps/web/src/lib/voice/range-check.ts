/**
 * THE RANGE NOTE (slice B, the courtesy check; copy approved by Dann 2026-09-30 12:32, `docs/sessions/draft-voice-type-slice-b-copy_r1_2026-09-30.md`).
 * When the typed range reaches past what Boldrey gives for the chosen type, a kind note under the Range field says so. Nothing is blocked.
 *
 * THE LIMITS are Boldrey's extended general ranges (*Guide to Operatic Roles and Arias*, 1994, p. 11, read by the desk from Dann's photos), widened as
 * the plausibility guard widens its bands: 3 semitones below and 2 above. He gives the countertenor no range of its own, "comparable to either
 * soprano, mezzo-soprano, or contralto", so it takes the span of the three.
 *
 * ONE QUESTION ABOUT HER TYPE AT A TIME (coordinator, 2026-12-25). The same limits screen what Ilya offers from her resonances
 * (`hearVoiceType`), so it never suggests a type that this note would then question; and while her resonances sit clearly closer to another type
 * (asked, or answered with "Keep"), this note stays out (`rangeNote`'s caller, `VoicePane.svelte`).
 */
import { pitchToMidi, type Pitch } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { chosenTypeLabel } from './voiceTypes';

/** [low, high] as printed, and as MIDI numbers. */
const LIMITS: Record<string, { low: string; high: string; lowMidi: number; highMidi: number }> = {
	soprano: { low: 'G3', high: 'F6', lowMidi: 55, highMidi: 89 },
	'mezzo-soprano': { low: 'G3', high: 'B♭5', lowMidi: 55, highMidi: 82 },
	contralto: { low: 'F3', high: 'F5', lowMidi: 53, highMidi: 77 },
	countertenor: { low: 'F3', high: 'F6', lowMidi: 53, highMidi: 89 },
	tenor: { low: 'C3', high: 'E♭5', lowMidi: 48, highMidi: 75 },
	baritone: { low: 'G2', high: 'A4', lowMidi: 43, highMidi: 69 },
	'bass-baritone': { low: 'E2', high: 'G4', lowMidi: 40, highMidi: 67 },
	bass: { low: 'E♭2', high: 'F4', lowMidi: 39, highMidi: 65 }
};
export const MARGIN_BELOW = 3;
export const MARGIN_ABOVE = 2;

export interface TypedRange {
	rangeLow?: Pitch;
	rangeHigh?: Pitch;
}

const past = (type: string | undefined, range: TypedRange | undefined) => {
	const limit = type === undefined ? undefined : LIMITS[type];
	const low = range?.rangeLow && pitchToMidi(range.rangeLow);
	const high = range?.rangeHigh && pitchToMidi(range.rangeHigh);
	// A low note above the high one is the pickers' own note to give (`invertedPairs`); it says nothing about a type.
	if (!limit || (low !== undefined && high !== undefined && low > high)) return [];
	const out: { end: 'high' | 'low'; key: string }[] = [];
	if (high !== undefined && high > limit.highMidi + MARGIN_ABOVE) out.push({ end: 'high', key: `${type}>high:${high}` });
	if (low !== undefined && low < limit.lowMidi - MARGIN_BELOW) out.push({ end: 'low', key: `${type}>low:${low}` });
	return out;
};

/** Whether the typed range lies within the type's limits. True with no range typed, or no limits for the type. */
export const rangeFits = (type: string, range: TypedRange | undefined): boolean => past(type, range).length === 0;

/** The note to show, or null. `kept` holds the keys she has answered: one for each type, end, and note, so a new value asks again. */
export function rangeNote(type: string | undefined, range: TypedRange | undefined, kept: readonly string[] | undefined, language: Language): { key: string; text: string } | null {
	const next = past(type, range).find((p) => !kept?.includes(p.key));
	if (!next || type === undefined) return null;
	const text = t(next.end === 'high' ? 'voiceType.check.rangeHigh' : 'voiceType.check.rangeLow', language)
		.replace('{type}', () => chosenTypeLabel(type, language) ?? '')
		.replace('{high}', LIMITS[type].high)
		.replace('{low}', LIMITS[type].low);
	return { key: next.key, text };
}
