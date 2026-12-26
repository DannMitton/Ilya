/**
 * @ilya/dictionary – Cyrillic Display Helpers
 *
 * Functions for adding combining acute accent (U+0301) to Cyrillic text
 * to indicate stress position. Used by the word stack display.
 *
 * Exception: ё/Ё already indicates stress via dieresis, so no acute is added.
 */

import { isModernVowelLetter } from './vowel-letters';

/**
 * Syllable data needed for stress mark placement.
 * Matches the SyllableData interface from @ilya/phonology.
 */
export interface SyllableInfo {
  isStressed: boolean;
  [key: string]: any;
}

/**
 * The text with the acute on each vowel letter `stressed` names, counting from 0. ё and Ё are left bare: the dieresis already says it.
 * `isVowel` says which letters are counted; a caller that keeps the old spelling counts its old vowels too.
 */
export function withAcute(text: string, stressed: (nth: number) => boolean, isVowel: (char: string) => boolean = isModernVowelLetter): string {
  let nth = 0;
  return [...text]
    .map((char) => (isVowel(char) && stressed(nth++) && char !== 'ё' && char !== 'Ё' ? `${char}\u0301` : char))
    .join('');
}

/**
 * Add combining acute accent (U+0301) to the stressed vowel in Cyrillic text.
 * Exception: ё/Ё already indicates stress via dieresis, so no acute added.
 *
 * @param word - The Cyrillic word
 * @param syllables - Array of syllable objects with isStressed property
 * @returns Word with acute on stressed vowel (or unchanged if ё is stressed)
 */
export function addStressMarkToCyrillic(
  word: string,
  syllables: SyllableInfo[]
): string {
  if (!syllables || syllables.length === 0) return word;

  const stressed = syllables.findIndex((s) => s.isStressed);
  return stressed === -1 ? word : withAcute(word, (nth) => nth === stressed);
}
