/**
 * @ilya/dictionary – a name prints as itself (lane 187)
 *
 * English Wiktionary describes a name ("a male given name, Boris, equivalent to English Boris"), and the dictionary keeps
 * 20 characters of that, so «Борис» printed "a male given name". The page now prints the name in the reader's own letters.
 * The French Wiktionnaire usually gives the name itself; where it says only « Prénom masculin », the French letters do the same.
 */

import type { GlossLanguage } from './types';

const DESCRIBES_A_NAME = /^an? (?:(?:fe)?male given\b|diminutive(?:$|[,…]| of(?:$|…| the (?:fe)?male\b))|(?:[A-Z]\w+ |(?:fe)?male )?surname\b|(?:fe)?male patronymic\b)/;
const DESCRIBES_A_NAME_FR = /^prénom (?:masculin|féminin)\b/i;

/** Is this text the description of a name, and not the name? */
export function describesName(text: string | null | undefined): boolean {
  const t = (text ?? '').trim();
  return DESCRIBES_A_NAME.test(t) || DESCRIBES_A_NAME_FR.test(t);
}

const LETTERS: Record<GlossLanguage, Record<string, string>> = {
  en: {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
    р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  },
  fr: {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'io', ж: 'j', з: 'z', и: 'i', й: 'ï', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
    р: 'r', с: 's', т: 't', у: 'ou', ф: 'f', х: 'kh', ц: 'ts', ч: 'tch', ш: 'ch', щ: 'chtch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'iou', я: 'ia',
  },
};

/** «Борис» as "Boris", «Наташа» as "Natasha" and « Natacha ». */
export function nameInLatinLetters(name: string, language: GlossLanguage): string {
  let word = name.normalize('NFC').toLowerCase();
  const first = language === 'en' ? 'y' : 'i';
  word = word.replace(/ий$/, first).replace(/ый$/, 'y').replace(/^кс/, 'x').replace(/ия$/, 'ia');
  if (language === 'en') word = word.replace(/(^|[аеёиоуыэюяьъ])е/g, '$1ye');
  else word = word.replace(/г(?=[еиё])/g, 'gu').replace(/([жчшщ])ё/g, '$1o');
  if (language === 'en') word = word.replace(/([жчшщ])ё/g, '$1o');
  const latin = [...word].map((c) => LETTERS[language][c] ?? c).join('');
  return latin.charAt(0).toUpperCase() + latin.slice(1);
}
