/**
 * WHICH LETTERS ARE VOWELS: the one list (N.204, consolidation entry 1).
 *
 * `CONTRACT.md` §0.1, one vowel per note, is a count of these letters, so the reader of scans, TEXT, the arrival of a file, and the
 * last check on the page have to count the same ones. Until this module the list was written about fifteen times, in two forms.
 *
 * TWO SETS, ON PURPOSE:
 * - `VOWEL_LETTERS`, thirteen: the ten of modern Russian and the three the 1918 reform abolished (ѣ, і, ѵ). For any text a print or a
 *   file can bring, where «тѣни» has two vowels.
 * - `MODERN_VOWEL_LETTERS`, ten: for text the transcription has already put into the modern spelling, where a count has to agree with
 *   the engine's own, which reads the ten.
 *
 * «й» is a consonant (Dann 2026-10-29 01:18). Counting is done on NFC, because a «й» typed as и plus a breve would count one too many.
 * ѵ is a vowel in every hymn text Ilya has met («мѵро»); its rare consonant value is not read.
 *
 * It sits in this package because it is the only one every other package may import. A leaf: it imports nothing.
 */

export const MODERN_VOWEL_LETTERS = 'аеёиоуыэюя';
export const VOWEL_LETTERS = `${MODERN_VOWEL_LETTERS}ѣіѵ`;

/** One vowel letter of any spelling, in either case. No `g` flag, so `.test` keeps no state between calls. */
export const VOWEL_LETTER = new RegExp(`[${VOWEL_LETTERS}]`, 'iu');

const EVERY_VOWEL_LETTER = new RegExp(`[${VOWEL_LETTERS}]`, 'giu');
const MODERN: ReadonlySet<string> = new Set(MODERN_VOWEL_LETTERS + MODERN_VOWEL_LETTERS.toUpperCase());

/** How many vowels a printed text holds, the old spelling counted: what one vowel per note counts. */
export const countVowelLetters = (text: string): number => (text.normalize('NFC').match(EVERY_VOWEL_LETTER) ?? []).length;

/** True for one of the ten modern vowel letters, in either case. */
export const isModernVowelLetter = (char: string): boolean => MODERN.has(char);

/** How many of the ten modern vowel letters a transcribed word holds. */
export const countModernVowelLetters = (text: string): number => Array.from(text).filter(isModernVowelLetter).length;
