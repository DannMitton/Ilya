/**
 * THE LAST PLACE A STRESS IS LOOKED FOR (N.204, item 13; Dann 2026-12-24: known errors are resolved "before known errors reach the
 * singer").
 *
 * A word that has come through the dictionary, ё restoration, the old endings, and the soft-sign rules with no stress is asked about
 * twice more: is it on the exact list (`exact-words.ts`), and is it a form of a word the dictionary does list (`word-twins.ts`)?
 *
 * TWO LIMITS, both on purpose. A word that already has a stress is returned untouched. And only the word being transcribed is asked
 * about, never the "is this a word?" probe that typed hyphens and scan repairs use (`knownForm`), so what those decide does not move.
 */
import { GraysonEngine, type StressLookupResult } from '@ilya/phonology';
import { exactWord, hasAbolishedLetter, lookupFullEntry, restoreCasing, wordTwin } from '@ilya/dictionary';

interface Reading {
	bareWord: string;
	lookup: StressLookupResult | null;
	normalizedToForm: string | null;
}

const LETTERS_AND_HYPHEN = /[^\p{L}-]/gu;

/** The reading, with its stress settled where the exact list or a listed twin can settle it. */
export function settleStress<T extends Reading>(read: T): T {
	const { lookup } = read;
	if (lookup && lookup.stress != null && lookup.stress >= 0) return read;
	const printed = read.bareWord.normalize('NFC').replace(LETTERS_AND_HYPHEN, '');
	const word = printed.toLowerCase();
	// An abolished letter left in place is a word Ilya abstains on (`pipeline.ts`); a clitic has no stress to find.
	if (!word || hasAbolishedLetter(word) || GraysonEngine.cliticData.has(word)) return read;

	const exact = exactWord(printed);
	if (exact) {
		const none = { gloss: '', pos: '', lemma: '', isHomograph: false };
		const source = exact.word.includes('ё') && !word.includes('ё') ? 'yo-restored' : 'dictionary';
		return { ...read, lookup: { ...none, ...lookup, stress: exact.stress, source, canonicalForm: exact.word, originalInput: word } };
	}

	const twin = wordTwin(word, lookupFullEntry);
	const listed = twin && GraysonEngine.lookupStress(twin.form);
	if (!twin || !listed) return read;
	return {
		...read,
		lookup: { ...listed, stress: twin.stress, source: 'dictionary', isHomograph: false, allEntries: undefined, canonicalForm: word },
		normalizedToForm: restoreCasing(printed, twin.form),
	};
}
