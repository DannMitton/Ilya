/**
 * The two letters of чт [ʃt] and чн [ʃn] on the word card, each in its own syllable.
 *
 * The engine logs the pair once, at its first letter, and the card's log is that entry split in two, so both halves carry the first
 * letter's syllable. Where the division falls between them (нич|то, ко|неч|но) the card stood the т beside нич and left the second
 * syllable a bare vowel. The word's own division settles it: the second letter goes where its spelling stands.
 *
 * Only these two pairs. In every other cluster one letter holds the sound of both (отца, мужчина), and the engine places that sound.
 */
import type { DisplayLogEntry } from '@ilya/blurb';
import type { SyllableData } from '@ilya/phonology';
import { buildCharToSyllableMap } from './syllable-utils';

const ONE_SOUND_A_LETTER = new Set(['чт', 'чн']);

/** `log`, with the second letter of each чт and чн in the syllable that holds it. */
export function pairSyllables(log: DisplayLogEntry[], syllables: SyllableData[]): DisplayLogEntry[] {
	if (!log.some((e) => ONE_SOUND_A_LETTER.has(e.clusterSource ?? ''))) return log;
	const at = buildCharToSyllableMap(syllables);
	return log.map((e) => (ONE_SOUND_A_LETTER.has(e.clusterSource ?? '') ? { ...e, syllableIndex: at.get(e.position ?? -1) ?? e.syllableIndex } : e));
}
