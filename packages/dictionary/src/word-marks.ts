/**
 * The marks that stand around a word and are no part of it, listed once (N.204, entry 2).
 *
 * The curly quotes and the ellipsis are written as escapes on purpose. An editor once flattened them to straight quotes in every
 * copy of this list, and a word in quotation marks lost its stress.
 *
 * The single quotes are removed at a word's edges only: inside a word U+2019 is an apostrophe («д’Артаньян»). A hyphen is removed
 * by none of these, because it can join two parts of one word («кто-то»); `stripDashes` is the one that removes it.
 */

/** Marks that are never part of a word, wherever they stand. */
const MARKS = '.,!?;:"\'\\u2013\\u2014\\u2026()\\u00AB\\u00BB\\u201C\\u201D\\u201E';
const SINGLE_QUOTES = '\\u2018\\u2019';
const HYPHENS = '\\-\\u2010\\u2011';

const ANY_MARK = new RegExp(`[${MARKS}]`, 'g');
const EDGE_QUOTES = new RegExp(`^[${SINGLE_QUOTES}]+|[${SINGLE_QUOTES}]+$`, 'g');
const DASHES = new RegExp(`[${HYPHENS}\\u2013\\u2014]`, 'g');
const ONE_MARK = new RegExp(`^[${MARKS}${SINGLE_QUOTES}${HYPHENS}]$`);
const ENDS_IN_MARK = new RegExp(`[${MARKS}${SINGLE_QUOTES}]$`);

/** The word without the acute that marks a stress. A letter typed in two parts is joined first, so ё and й stay themselves. */
export const withoutAcute = (word: string): string => word.normalize('NFC').replace(/\u0301/g, '');

/** The word without its punctuation. Hyphens stay, and so does an apostrophe inside the word. */
export const stripMarks = (word: string): string => word.replace(ANY_MARK, '').replace(EDGE_QUOTES, '');

/** The word without its hyphens and dashes. */
export const stripDashes = (word: string): string => word.replace(DASHES, '');

/** Is this one character punctuation, a quotation mark, a hyphen, or a dash? */
export const isMark = (char: string): boolean => ONE_MARK.test(char);

/** Does the word end in punctuation? A hyphen at the end does not count: it joins the word to the next. */
export const endsInMark = (word: string): boolean => ENDS_IN_MARK.test(word);

/**
 * The run of punctuation that closes a word, as the page prints it after the word. The guillemets are left out: they print as part of
 * the word, at both ends.
 */
export const TRAILING_MARKS = new RegExp(`[${MARKS.replace('\\u00AB\\u00BB', '')}${SINGLE_QUOTES}${HYPHENS}]+$`);
