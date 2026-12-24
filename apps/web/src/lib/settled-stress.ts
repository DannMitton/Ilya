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
import { countModernVowelLetters, exactWord, hasAbolishedLetter, lookupFullEntry, restoreCasing, wordTwin } from '@ilya/dictionary';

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

const ACUTE = '\u0301';
const VOWEL_WITH_ACUTE = /[аеиоуыэюя]\u0301/giu;

/**
 * THE PRINT'S OWN ACCENT. An edition sets an acute where the poet wants a stress the reader would not expect («До́лжно смириться»,
 * «Поу́тру», «пропа́стями»), and until 2026-12-24 Ilya dropped it and read the everyday one: 8 of the library's 10 were wrong.
 * The syllable it marks, counted from 0, or -1: one acute, on a word of two vowels or more, with no hyphen (whose parts have their own).
 */
export function printedStress(token: string): number {
	const text = token.normalize('NFC');
	const marks = text.match(VOWEL_WITH_ACUTE) ?? [];
	if (marks.length !== 1 || /\p{L}\u0301?[-‐‑]\p{L}/u.test(text) || /ё/iu.test(text) || countModernVowelLetters(text) < 2) return -1;
	return countModernVowelLetters(text.slice(0, text.indexOf(ACUTE))) - 1;
}

/** What a printed accent changes in a word already built: its stress, and for a homograph the meaning that goes with that stress. */
export function withPrintedStress<W extends { cleanWord: string; stress: number; gloss: unknown; pos: string; lemma: string }>(token: string, word: W): Partial<W> {
	const stress = printedStress(token);
	if (stress < 0 || stress === word.stress) return {};
	const found = lookupFullEntry(word.cleanWord);
	const entry = (Array.isArray(found) ? found : []).find((e) => (e.s ?? e.stress) === stress);
	const meaning = entry ? { gloss: entry.g ?? entry.gloss, pos: entry.p ?? entry.pos ?? '', lemma: entry.l ?? entry.lemma ?? '' } : {};
	return { ...meaning, stress, stressSource: 'dictionary', originalStress: stress, originalStressSource: 'dictionary' } as unknown as Partial<W>;
}
