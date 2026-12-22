/**
 * Lane 181 (2026-12-22): CHOOSING A DICTIONARY READING THAT SHARES ITS STRESS WITH ANOTHER.
 *
 * The page prints the first reading that carries the chosen stress, so a reading behind it (вина́, guilt, behind
 * вина́, of wine) could be seen in the word card and not chosen. Choosing it writes its gloss, in English and in
 * French, as the song's own gloss edit on that one word (`gloss-edit.ts`): no new stored field, and Reset, reload,
 * and the survival guard treat it as they treat any edit. A reading with no gloss in a language prints a blank there,
 * never the other word's meaning.
 */
import { formatGlossWithSource } from '@ilya/dictionary';
import type { DictionaryEntry } from '@ilya/dictionary';
import { withGlossEdit, type GlossEdit } from './gloss-edit';

const LANGUAGES = ['en', 'fr'] as const;

export interface ReadingWord {
	cleanWord: string;
	stressIndex: number;
	allDictEntries?: DictionaryEntry[] | null;
}

/** The gloss the page prints for one reading, as `pipeline.ts` prints the reading a singer chose. */
export function readingGloss(entry: DictionaryEntry, word: string, language: 'en' | 'fr'): string {
	return formatGlossWithSource(entry.g ?? entry.gloss, entry.p, entry.l, word, language, false).text;
}

/** The reading in force: with the word's stress, the one whose gloss her edit carries, else the first. −1 where none has the stress. */
export function chosenReading(word: ReadingWord, shownGloss: string | undefined, language: 'en' | 'fr'): number {
	const entries = word.allDictEntries ?? [];
	const first = entries.findIndex((e) => e.s === word.stressIndex);
	if (shownGloss === undefined) return first;
	const named = entries.findIndex((e) => e.s === word.stressIndex && readingGloss(e, word.cleanWord, language) === shownGloss);
	return named >= 0 ? named : first;
}

/**
 * The song's gloss maps after the word at `key` takes stress `stress` (null: back to the dictionary's own), with `reading` where she tapped one.
 * An edit that is one of the word's own readings came from an earlier choice, so it goes; a gloss she typed stays,
 * unless she now taps a reading that needs its own.
 */
export function glossesForReading(
	edits: ReadonlyMap<string, GlossEdit>,
	anchors: ReadonlyMap<string, string>,
	key: string,
	word: ReadingWord,
	stress: number | null,
	reading?: DictionaryEntry,
): [Map<string, GlossEdit>, Map<string, string>] {
	let next: [Map<string, GlossEdit>, Map<string, string>] = [new Map(edits), new Map(anchors)];
	const entries = word.allDictEntries ?? [];
	if (entries.length < 2) return next;
	const first = entries.find((e) => e.s === stress);
	const gloss = (e: DictionaryEntry, l: 'en' | 'fr') => readingGloss(e, word.cleanWord, l);
	const own = reading && first && reading !== first && LANGUAGES.some((l) => gloss(reading, l) !== gloss(first, l));
	for (const l of LANGUAGES) {
		const edit = edits.get(key)?.[l];
		if (own) next = withGlossEdit(next[0], next[1], key, l, gloss(reading, l), word.cleanWord);
		else if (edit !== undefined && entries.some((e) => gloss(e, l) === edit)) next = withGlossEdit(next[0], next[1], key, l, null, word.cleanWord);
	}
	return next;
}
