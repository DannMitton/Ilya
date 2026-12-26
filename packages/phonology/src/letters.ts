/** What each Russian letter is: a vowel, or a consonant with its plain sound. */
import { MODERN_VOWEL_LETTERS } from '@ilya/dictionary';
import { ALWAYS_HARD, ALWAYS_SOFT, INDICATORS } from './palatalization';

const VOWELS: ReadonlySet<string> = new Set(MODERN_VOWEL_LETTERS);

/** The sound of each consonant letter before softening: `transcribeConsonant` gives the sung form. */
export const CONSONANT_IPA: Readonly<Record<string, string>> = {
  'б': 'b', 'п': 'p',
  'в': 'v', 'ф': 'f',
  'д': 'd', 'т': 't',
  'г': 'ɡ', 'к': 'k',
  'з': 'z', 'с': 's',
  'ж': 'ʒ', 'ш': 'ʃ',
  'х': 'x',
  'ц': 'ts',
  'ч': 'tʃʲ',
  'щ': 'ʃʲʃʲ',
  'л': 'l',
  'м': 'm',
  'н': 'n',
  'р': 'r',
  'й': 'j'
};

export function isVowel(char: string): boolean {
  return VOWELS.has(char?.toLowerCase());
}

export function isConsonant(char: string): boolean {
  return Object.hasOwn(CONSONANT_IPA, char?.toLowerCase());
}

export function countVowels(word: string): number {
  return [...word.toLowerCase()].filter(c => isVowel(c)).length;
}

/** Is this consonant soft by its own letter, or by the letter that follows it? */
export function isPalatalized(char: string, nextChar: string | undefined): boolean {
  const c = char?.toLowerCase();
  const nc = nextChar?.toLowerCase();

  if (ALWAYS_SOFT.has(c)) return true;
  if (ALWAYS_HARD.has(c)) return false;
  if (nc === 'ь') return true;
  if (INDICATORS.has(nc as string)) return true;

  return false;
}
