/**
 * Lane 161: the geminate toggle writes EVERY long consonant one way (geminate-notation.ts). Inputs are the engine's own strings,
 * measured through the app on Shane 9db640c7 (audit/geminate-toggle_r1_2026-12-16). Grayson's length-mark forms, read from the
 * page images 2026-12-16: отдать /ɑ ˈdːɑtʲ/ (p. 227), аббат /ɑ ˈbːɑt/ (p. 228), бесшумно /bʲɪ ˈʃːum nʌ/, сжигать /ʒːɨ ˈgɑtʲ/
 * (p. 236), младший /ˈmɫa tʃːɨj/, поджёг /pɑ ˈdʒːok/, вотчина /ˈvo tʲːʃʲi nʌ/ (p. 237), отца /ɑ ˈtːsɑ/, боится /bɑ ˈi tːsʌ/ (p. 238).
 */
import { describe, expect, it } from 'vitest';
import { renderGeminates, applyNotationPreferences } from '../src/index';

// [engine string, doubled, length mark]
const CASES: Array<[string, string, string, string]> = [
  ['ванна', 'ˈvɑn nɑ', 'ˈvɑn nɑ', 'ˈvɑ nːɑ'],
  ['сумма', 'ˈsum mɑ', 'ˈsum mɑ', 'ˈsu mːɑ'],
  ['вожжи', 'ˈvoʒ ʒɨ', 'ˈvoʒ ʒɨ', 'ˈvo ʒːɨ'],
  ['отдать', 'ɑd ˈdɑtʲ', 'ɑd ˈdɑtʲ', 'ɑ ˈdːɑtʲ'],
  ['аббат', 'ɑb ˈbɑt', 'ɑb ˈbɑt', 'ɑ ˈbːɑt'],
  ['кассир', 'kɑsʲ ˈsʲir', 'kɑsʲ ˈsʲir', 'kɑ ˈsʲːir'],
  ['класс', 'ˈkɫɑss', 'ˈkɫɑss', 'ˈkɫɑsː'],
  ['жжёт', 'ˈʒʒot', 'ˈʒʒot', 'ˈʒːot'],
  ['ввоз', 'ˈvvos', 'ˈvvos', 'ˈvːos'],
  ['с сыном', 'ˈssɨ nʌm', 'ˈssɨ nʌm', 'ˈsːɨ nʌm'],
  ['к коту', 'kkɑ ˈtu', 'kkɑ ˈtu', 'kːɑ ˈtu'],
  ['от того', 'ɑt tɑ ˈvo', 'ɑt tɑ ˈvo', 'ɑ tːɑ ˈvo'],
  ['бесшумно', 'bʲɪ ˈʃːum nʌ', 'bʲɪ ˈʃʃum nʌ', 'bʲɪ ˈʃːum nʌ'],
  ['сжигать', 'ʒːɨ ˈɡɑtʲ', 'ʒʒɨ ˈɡɑtʲ', 'ʒːɨ ˈɡɑtʲ'],
  ['с шумом', 'ˈʃːu mʌm', 'ˈʃʃu mʌm', 'ˈʃːu mʌm'],
  ['младший', 'ˈmɫɑ tʃːɨj', 'ˈmɫɑ tʃʃɨj', 'ˈmɫɑ tʃːɨj'],
  ['поджёг', 'pɑ ˈdʒːok', 'pɑ ˈdʒʒok', 'pɑ ˈdʒːok'],
  ['отца', 'ɑ ˈtːsɑ', 'ɑ ˈttsɑ', 'ɑ ˈtːsɑ'],
  ['боится', 'bɑ ˈi tːsʌ', 'bɑ ˈi ttsʌ', 'bɑ ˈi tːsʌ'],
  ['отцветать', 'ɑtʲːsʲ vʲɪ ˈtɑtʲ', 'ɑtʲtʲsʲ vʲɪ ˈtɑtʲ', 'ɑtʲːsʲ vʲɪ ˈtɑtʲ'],
  ['вотчина', 'ˈvotʲ tʃʲi nʌ', 'ˈvotʲ tʃʲi nʌ', 'ˈvo tʲːʃʲi nʌ'],
];

describe('every long consonant follows the toggle (lane 161)', () => {
  for (const [word, engine, doubled, mark] of CASES) {
    it(word, () => {
      expect(renderGeminates(engine, 'doubled')).toBe(doubled);
      expect(renderGeminates(engine, 'mark')).toBe(mark);
      // One internal form: either notation reads back into the other
      expect(renderGeminates(doubled, 'mark')).toBe(mark);
      expect(renderGeminates(renderGeminates(mark, 'doubled'), 'mark')).toBe(mark);
    });
  }
});

describe('what is not one long consonant is left alone', () => {
  it('от тебя: hard [t] and soft [tʲ] are two consonants (was malformed [ɑtːʲi])', () => {
    for (const n of ['doubled', 'mark'] as const) expect(renderGeminates('ɑt tʲi ˈbʲɑ', n)).toBe('ɑt tʲi ˈbʲɑ');
  });
  it('щ belongs to its own toggle', () => {
    for (const s of ['ˈʃʲʃʲu kɑ', 'ˈʃʲːu kɑ', 'mu ˈʃʲʃʲi nɑ']) for (const n of ['doubled', 'mark'] as const) expect(renderGeminates(s, n)).toBe(s);
  });
  it('short consonants and affricates pass through', () => {
    for (const s of ['ˈɡo ɫʌs', 'ˈtsar', 'ˈtʃʲæs', 'pɑt ˈʃɑp kʌj', 'ɑt tʃʲi', 'ˈdʒas', 'ˈmɑtʲ']) for (const n of ['doubled', 'mark'] as const) expect(renderGeminates(s, n)).toBe(s);
  });
});

describe('applyNotationPreferences carries it, on paper only', () => {
  const prefs = { reducedVowel: false, shcha: false, palatalNasal: false, geminate: false } as any;
  it('doubled by default, length marks when the toggle is on', () => {
    expect(applyNotationPreferences('bʲɪ ˈʃːum nʌ', prefs, true)).toBe('bʲɪ ˈʃʃum nʌ');
    expect(applyNotationPreferences('ˈvɑn nɑ', { ...prefs, geminate: true }, true)).toBe('ˈvɑ nːɑ');
  });
  it('the ribbon (includeGeminates false) keeps the engine string', () => {
    expect(applyNotationPreferences('bʲɪ ˈʃːum nʌ', prefs)).toBe('bʲɪ ˈʃːum nʌ');
  });
  it('a soft geminate written ɲ ɲ still pairs after the palatal nasal switch', () => {
    expect(applyNotationPreferences('ˈvɑɲ ɲɪ', { ...prefs, palatalNasal: true, geminate: true }, true)).toBe('ˈvɑ nʲːɪ');
  });
});
