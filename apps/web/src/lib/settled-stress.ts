/**
 * THE LAST PLACE A STRESS IS LOOKED FOR (N.204, item 13; Dann 2026-12-24: known errors are resolved "before known errors reach the
 * singer").
 *
 * A word that has come through the dictionary, ё restoration, the old endings, and the soft-sign rules with no stress is asked about
 * three times more: is it on the exact list (`exact-words.ts`), does the dictionary list it under a marked spelling (`markedTwin`), and
 * is it a form of a word the dictionary does list (`wordTwin`)?
 *
 * TWO LIMITS, both on purpose. A word that already has a stress of its own is returned untouched. And only the word being transcribed is asked
 * about, never the "is this a word?" probe that typed hyphens and scan repairs use (`knownForm`), so what those decide does not move.
 */
import { GraysonEngine, type StressLookupResult } from '@ilya/phonology';
import { correctedWord, countModernVowelLetters, EXACT_WORDS, exactWord, hasAbolishedLetter, lookupFullEntry, markedTwin, modernisePreReform, restoreCasing, wordTwin, applyCasePattern } from '@ilya/dictionary';

interface Reading {
	bareWord: string;
	lookup: StressLookupResult | null;
	normalizedToForm: string | null;
}

const LETTERS_AND_HYPHEN = /[^\p{L}-]/gu;

/** The reading, with its stress settled where the exact list or a listed twin can settle it. */
export function settleStress<T extends Reading>(read: T): T {
	const { lookup } = read;
	const printed = read.bareWord.normalize('NFC').replace(LETTERS_AND_HYPHEN, '');
	const word = printed.toLowerCase();
	if (lookup && lookup.stress != null && lookup.stress >= 0 && lookup.stress < Math.max(1, countModernVowelLetters(read.bareWord))) {
		// A stress lent by another form (`poetic-normalizer.ts`: лия from лья) is a general rule's, so the exact list outranks it.
		// The lent meaning goes too, where the list names another headword (гнуся is from гнусить, not гнуться).
		const own = read.normalizedToForm !== null && !hasAbolishedLetter(word) ? exactWord(printed) : null;
		if (!own || own.stress === lookup.stress) return read;
		const source = EXACT_WORDS.find(([w]) => w.replaceAll('\u0301', '').toLowerCase() === own.word)?.[1] ?? '';
		const another = /^[\p{L}-]+$/u.test(source) && source.toLowerCase() !== lookup.lemma;
		return { ...read, lookup: { ...lookup, stress: own.stress, ...(another && { gloss: '', pos: '', lemma: '' }) }, ...(another && { normalizedToForm: null }) };
	}
	// An abolished letter left in place is a word Ilya abstains on (`pipeline.ts`); a clitic has no stress to find.
	if (!word || hasAbolishedLetter(word) || GraysonEngine.cliticData.has(word)) return read;

	const exact = exactWord(printed);
	if (exact) {
		const none = { gloss: '', pos: '', lemma: '', isHomograph: false };
		const source = exact.word.includes('ё') && !word.includes('ё') ? 'yo-restored' : 'dictionary';
		return { ...read, lookup: { ...none, ...lookup, stress: exact.stress, source, canonicalForm: word.includes('-') ? exact.word : exact.word.replaceAll('-', ''), originalInput: word } };
	}

	const marked = markedTwin(word, lookupFullEntry);
	const compound = marked && GraysonEngine.lookupStress(marked.form);
	if (marked && compound) {
		const source = marked.word === word ? 'dictionary' : 'yo-restored';
		return { ...read, lookup: { ...compound, stress: marked.stress, source, canonicalForm: marked.word, originalInput: word } };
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

const HYPHENS = /[-‐‑]/u;
interface BuiltPart { cyrillic: string; cleanWord: string; stress: number; yoSource: string | null }

/** темно-лазоревой: тёмно-, чёрно-, and жёлто- before a colour have their ё; the adverb темно́ never heads a compound. «темно-темно» is the adverb twice. */
const COLOUR_HEAD: Readonly<Record<string, string>> = { темно: 'тёмно', черно: 'чёрно', желто: 'жёлто' };
export function colourHead(token: string): string | null {
	const pieces = token.split(HYPHENS);
	const letters = pieces[0].replace(LETTERS_AND_HYPHEN, '');
	const head = COLOUR_HEAD[letters.toLowerCase()];
	if (!head || pieces.length !== 2 || !/^\p{L}{4,}(?<!о)(?!\p{L})/u.test(pieces[1])) return null;
	return token.replace(letters, applyCasePattern(letters, head));
}

/**
 * A HYPHENATED WORD PRINTED WITHOUT ITS Ё (утеса-великана, темно-зеленые), with its ё put back, or null. Asked only where no other
 * reading gave a stress. The dictionary's own spelling of the whole comes first (тёмно-зелёные, never темно́-). Otherwise each part is read
 * by itself, and every part must be a word of two syllables or more with a stress, so a word a singer divides («бе-рез-ка») is left alone.
 */
export function restoredCompound(token: string, build: (part: string) => BuiltPart): string | null {
	const pieces = token.split(HYPHENS);
	if (pieces.length < 2 || !/е/iu.test(token)) return null;
	const letters = token.replace(LETTERS_AND_HYPHEN, '');
	const listed = markedTwin(letters.toLowerCase(), lookupFullEntry);
	if (listed && listed.word !== letters.toLowerCase()) return token.replace(letters, applyCasePattern(letters, listed.word));
	const colour = colourHead(token);
	if (colour) return colour;
	const read = pieces.map((p) => build(p));
	if (read.some((p) => p.stress < 0 || countModernVowelLetters(p.cleanWord) < 2) || !read.some((p) => p.yoSource === 'yo-restored')) return null;
	return read.map((p) => p.cyrillic).join('-');
}

/** Is the word still read by its parts? A stress the singer sets makes it one word again; a restored ё does not. */
export const readByPart = (word: { stressSource: string }): boolean => word.stressSource === 'dictionary' || word.stressSource === 'yo-restored';

const ACUTE = '\u0301';
const VOWEL_WITH_ACUTE = /[аеиоуыэюя]\u0301/giu;

/**
 * THE PRINT'S OWN ACCENT. An edition sets an acute where the poet wants a stress the reader would not expect («До́лжно смириться»,
 * «Поу́тру», «пропа́стями»), and until 2026-12-24 Ilya dropped it and read the everyday one: 8 of the library's 10 were wrong.
 * The syllable it marks, counted from 0, or -1: one acute, on a word of two vowels or more, with no hyphen (whose parts have their own).
 */
export function printedStress(token: string): number {
	const text = (modernisePreReform(token) ?? token).normalize('NFC'); // «видѣ́нье»: ѣ is a vowel to count, and can carry the mark
	const marks = text.match(VOWEL_WITH_ACUTE) ?? [];
	if (marks.length !== 1 || /\p{L}\u0301?[-‐‑]\p{L}/u.test(text) || /ё/iu.test(text) || countModernVowelLetters(text) < 2) return -1;
	return countModernVowelLetters(text.slice(0, text.indexOf(ACUTE))) - 1;
}

/**
 * What outranks the dictionary's stress for a word already built: the accent the edition prints, or a correction on the exact list.
 * The meaning goes with the stress: the homograph's own reading, or the headword's where the dictionary had another word («буди»).
 */
export function withPrintedStress<W extends { cleanWord: string; stress: number; gloss: unknown; pos: string; lemma: string }>(token: string, word: W): Partial<W> {
	const printed = printedStress(token);
	const corrected = printed < 0 ? correctedWord(word.cleanWord) : null;
	const stress = corrected?.stress ?? printed;
	const printedAccent = printed >= 0 ? { printedAccent: true } : {};
	if (stress < 0 || stress === word.stress) return printedAccent as Partial<W>;
	const all = (w: string) => [lookupFullEntry(w) ?? []].flat();
	const entry = all(word.cleanWord).find((e) => (e.s ?? e.stress) === stress)
		?? (corrected && corrected.headword !== word.lemma ? all(corrected.headword)[0] : undefined);
	const meaning = entry ? { gloss: entry.g ?? entry.gloss, pos: entry.p ?? entry.pos ?? '', lemma: entry.l ?? entry.lemma ?? '' } : {};
	const printedReading = printed >= 0 && !!entry; // The form's own gloss speaks for its likelier reading, not for this one.
	return { ...meaning, ...printedAccent, printedReading, stress, stressSource: 'dictionary', originalStress: stress, originalStressSource: 'dictionary' } as unknown as Partial<W>;
}
