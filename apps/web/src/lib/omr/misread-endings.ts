/**
 * A word's last letters misread as others of the same shape, where the ending itself says so (song trial, 2026-12-24).
 *
 * The trial's 37 scans gave the same few faults again and again at the ends of words: «улыбкон» for «улыбкой», «святон» for «святой»,
 * «смертнын» for «смертный», «каждыи» for «каждый», «сказатъ» for «сказать», «луннато» for «луннаго». `misread-vowels.ts` leaves them: a change that keeps
 * the number of vowels has no count of notes to witness it. The ending is the witness here.
 *
 * WHAT IT CHECKS. The word as read is not in the dictionary, in either spelling; the ending is one of these five; and with the one letter changed the dictionary holds it:
 *  1. «-он», «-ын», «-ін», «-ун» for «-ой», «-ый», «-ій», «-уй». (In the old spelling a word cannot end in «н» at all: it would be «нъ».)
 *  2. «-ыи», «-ои» for «-ый», «-ой». No Russian word ends in «-ыи», and the few in «-ои» («мои», «герои») are in the dictionary.
 *  3. A last «ъ» for «ь».
 *  4. «-ато», «-ото», «-ето» for the genitive «-аго», «-ого», «-его».
 * A word of three letters or fewer is left alone, as is a capital inside the row (a name), and a piece that makes a word with the piece beside it.
 *
 * WHEN IT IS WRONG: a right word the dictionary lacks, with such an ending, one letter from a word it holds. None of the library's 327 poems has one (`misread-endings.library.test.ts`).
 *
 * Pure.
 */
import { wordKnown } from './underlay-language';

/** The fewest letters of a word whose ending is changed. */
const MIN_LETTERS = 4;

const ENDINGS: readonly { ends: RegExp; at: number; letter: string }[] = [
	{ ends: /[оыіу]н$/u, at: -1, letter: 'й' },
	{ ends: /[ыо]и$/u, at: -1, letter: 'й' },
	{ ends: /ъ$/u, at: -1, letter: 'ь' },
	{ ends: /[аое]то$/u, at: -2, letter: 'г' },
];

/** The letter to change, counted from the word's start, and what it should be; null where the ending proves nothing. `word` is letters only, small. */
export function misreadEnding(word: string, isWord: (word: string) => boolean): { index: number; letter: string; to: string } | null {
	const letters = Array.from(word);
	if (letters.length < MIN_LETTERS || wordKnown(word, isWord) !== false) return null;
	for (const { ends, at, letter } of ENDINGS) {
		if (!ends.test(word)) continue;
		const index = letters.length + at;
		const to = [...letters.slice(0, index), letter, ...letters.slice(index + 1)].join('');
		if (wordKnown(to, isWord) === true) return { index, letter, to };
	}
	return null;
}
