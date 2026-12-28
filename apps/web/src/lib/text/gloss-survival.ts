/**
 * Whether a gloss the singer typed still belongs to its word. The comparison is lowercased and ё-folded, because the
 * dictionary is keyed by the lowercase word form, and a ё toggle re-spells a word without making it a different word.
 */
import { modernisePreReform } from '@ilya/dictionary';
import type { LineData } from '$lib/types';

export function glossAnchorForm(word: string): string {
	return word.toLowerCase().replace(/\u0451/g, '\u0435');
}

/**
 * A word's letters in the modern spelling, folded, for comparing and never for storing. A song saved while Ilya kept «видѣнье» as printed still
 * knows its word when Ilya reads «виденье». A ъ goes unless a separator's vowel follows, because «онъ-то» was stored as «онъто».
 */
export const wordForm = (word: string): string => glossAnchorForm(modernisePreReform(word) ?? word).replace(/ъ(?![еюя])/g, '');

/** Is it one word, in whichever spelling each side was stored? */
export const isSameWord = (a: string, b: string): boolean => a === b || wordForm(a) === wordForm(b);

/**
 * The glosses whose anchor still matches the word now standing at their key,
 * or null when none was dropped (the caller then assigns nothing: a new Map is
 * a change to the autosave effect, so assigning always saved every song on open).
 * `wordAt` reads the text asked about: the transcription's lines, or the poem's word grid.
 */
export function glossesStillAt<G>(
	glosses: ReadonlyMap<string, G>,
	anchors: ReadonlyMap<string, string>,
	wordAt: (line: number, word: number) => string | undefined,
): [Map<string, G>, Map<string, string>] | null {
	const nextGloss = new Map<string, G>(), nextAnchor = new Map<string, string>();
	for (const [key, gloss] of glosses) {
		const anchor = anchors.get(key);
		if (!anchor) continue;
		const [line, word] = key.split('-').map(Number);
		const standing = wordAt(line, word);
		if (standing !== undefined && isSameWord(standing, anchor)) {
			nextGloss.set(key, gloss);
			nextAnchor.set(key, anchor);
		}
	}
	return nextGloss.size !== glosses.size || nextAnchor.size !== anchors.size ? [nextGloss, nextAnchor] : null;
}

/** `glossesStillAt`, read against the transcription's lines. */
export function survivingGlosses<G>(
	glosses: ReadonlyMap<string, G>,
	anchors: ReadonlyMap<string, string>,
	lines: readonly LineData[],
): [Map<string, G>, Map<string, string>] | null {
	return glossesStillAt(glosses, anchors, (line, word) => lines[line]?.words?.[word]?.cleanWord);
}
