/**
 * Doubled letters read as one consonant (`src/geminates.ts`; Grayson 2012 pp. 228-231, PDF pp. 244-247). Each of Grayson's
 * examples is pinned by its consonants, read with stress marks and spaces out; the vowels are left to their own rules.
 * WHEN IT FAILS: a single pair prints two consonants, or one of his doubled examples (ввоз, аббат, мокко, мулла, сумма,
 * диффамация, оббить) loses its double.
 */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';
import { singleGeminates } from '../src/geminates';

const words: Record<string, number> = {
  'терраса': 1, 'раввин': 1, 'ввоз': 0, 'ввиду': 1, 'баббит': 1, 'роббер': 0, 'аббат': 1, 'оббить': 1, 'аккорд': 1, 'кокк': 0,
  'мокко': 0, 'баллон': 1, 'миллион': 2, 'мулла': 1, 'грамматика': 1, 'грамм': 0, 'комментарий': 2, 'сумма': 0,
  'оппозиция': 2, 'аппетит': 2, 'групп': 0, 'группа': 0, 'диффузия': 1, 'эффект': 1, 'диффамация': 2,
};
beforeAll(() => setDictionary(Object.fromEntries(Object.entries(words).map(([w, s]) => [w, { s, l: w }]))));

const ipa = (w: string) => transcribeWord(w).ipa.replace(/[ˈ ]/g, '');

describe('pairs read as one consonant (pp. 228-231)', () => {
  it.each([
    ['терраса', 'ɪrɑ'], ['раввин', 'rɑvʲi'], ['баббит', 'bɑbʲi'], ['роббер', 'robʲ'], ['аккорд', 'ɑko'], ['кокк', 'kok'],
    ['баллон', 'bɑɫo'], ['миллион', 'ilʲi'], ['грамматика', 'ɡrɑmɑ'], ['грамм', 'ɡrɑm'], ['комментарий', 'kʌmʲɪ'],
    ['оппозиция', 'ɑpɑ'], ['аппетит', 'ɑpʲ'], ['групп', 'ɡrup'], ['группа', 'ɡrupɑ'], ['диффузия', 'ifu'], ['эффект', 'ɪfʲɛ'],
  ])('%s reads one consonant', (w, expected) => {
    expect(ipa(w)).toContain(expected);
  });

  it('the first letter of the pair is the silent one, with its page', () => {
    expect(singleGeminates('терраса')).toEqual([[2, { cluster: 'рр', page: 'p. 228', geminateSimplified: true }]]);
  });
});

describe('the pairs Grayson keeps double', () => {
  it.each([
    ['ввоз', 'vvo'], ['ввиду', 'vʲvʲi'], ['аббат', 'bb'], ['оббить', 'bʲbʲ'], ['мокко', 'kk'], ['мулла', 'ɫɫ'], ['сумма', 'mm'],
    ['диффамация', 'ff'],
  ])('%s keeps both letters', (w, expected) => {
    expect(singleGeminates(w)).toEqual([]);
    expect(ipa(w)).toContain(expected);
  });
});
