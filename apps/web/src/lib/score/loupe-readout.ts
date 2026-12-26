/**
 * What the Loupe says of the taken note: the line under the staff ("F3 · quarter · на"), the line in its header ("F3 · beat 2 ·
 * quarter"), and the name of the note a gap follows. All three name a value through `valueParts`, so one value has one spelling.
 */
import type { NoteBase, Pitch, VocalLineEvent } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { fillMarks, fillSlots } from '$lib/phrasing';
import { currentPitch } from './correction';
import type { CorrectionMap } from './correction-record';
import type { BeatPosition } from './entry';
import type { PairingMap } from './slot-queue';
import { valueParts } from './value-name';

/** The taken note or rest, as the correction verbs read it. */
export interface TakenValue {
	isRest: boolean;
	label: string | null;
	base: NoteBase | null;
	dots: number;
}
interface Words {
	language: Language;
	/** The word for a base that has no name of its own (`durationWord`). */
	word: (base: NoteBase) => string;
}

const SEPARATOR = ' · ';
const syllableOf = (pairing: PairingMap[string] | undefined): string | null => (pairing?.kind === 'syllable' ? pairing.cyrillic : null);

/** The note that a gap follows: its syllable where it carries one, else its pitch, which is what a singer sees. */
export function gapFollows(
	event: VocalLineEvent | null | undefined,
	pairings: PairingMap,
	corrections: CorrectionMap,
	pitchLabel: (pitch: Pitch) => string,
): string | null {
	if (!event) return null;
	const pitch = currentPitch(event, corrections);
	return syllableOf(pairings[event.id]) ?? (pitch ? pitchLabel(pitch) : null);
}

/** In a gap there is no note to name, so the line names the place where the next note will stand. */
export function gapLine(follows: string | null, language: Language): string {
	return follows === null ? t('loupe.gapHead', language) : fillSlots(t('loupe.gap', language), [follows]);
}

/** The taken note, its value, and its syllable. A part with nothing to say is left out. */
export function takenLine(taken: TakenValue, pairing: PairingMap[string] | undefined, words: Words): string {
	const syllable = syllableOf(pairing);
	return [...valueParts({ ...taken, ...words }), ...(syllable === null ? [] : [syllable])].join(SEPARATOR);
}

/** The taken note, its beat in its own bar, and its value. */
export function headerLine(taken: TakenValue, beat: BeatPosition | null, words: Words): string {
	const said = !beat
		? undefined
		: beat.pulse === undefined
			? fillMarks(t('loupe.beat', words.language), { b: beat.beat })
			: fillMarks(t('loupe.beatPulse', words.language), { b: beat.beat, p: beat.pulse });
	return valueParts({ ...taken, ...words, beat: said }).join(SEPARATOR);
}
