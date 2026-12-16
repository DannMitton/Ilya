/**
 * Lane 161: the geminate toggle writes EVERY long consonant one way (geminate-notation.ts). Inputs are the engine's own strings,
 * measured through the app on Shane 9db640c7 (audit/geminate-toggle_r1_2026-12-16). Grayson's length-mark forms, read from the
 * page images 2026-12-16: отдать /ɑ ˈdːɑtʲ/ (p. 227), аббат /ɑ ˈbːɑt/ (p. 228), бесшумно /bʲɪ ˈʃːum nʌ/, сжигать /ʒːɨ ˈgɑtʲ/
 * (p. 236), младший /ˈmɫa tʃːɨj/, поджёг /pɑ ˈdʒːok/, вотчина /ˈvo tʲːʃʲi nʌ/ (p. 237), отца /ɑ ˈtːsɑ/, боится /bɑ ˈi tːsʌ/ (p. 238).
 */
import { describe, expect, it } from 'vitest';
import { renderGeminates, applyNotationPreferences, splitLong, isLongPair } from '../src/index';

// [word, a whole long consonant as the page divides it by default (apps/web geminate-letters.ts), doubled, length mark]
const CASES: Array<[string, string, string, string]> = [
  ['ванна', 'ˈvɑ nnɑ', 'ˈvɑ nnɑ', 'ˈvɑ nːɑ'],
  ['сумма', 'ˈsu mmɑ', 'ˈsu mmɑ', 'ˈsu mːɑ'],
  ['вожжи', 'ˈvo ʒʒɨ', 'ˈvo ʒʒɨ', 'ˈvo ʒːɨ'],
  ['отдать', 'ɑ ˈddɑtʲ', 'ɑ ˈddɑtʲ', 'ɑ ˈdːɑtʲ'],
  ['аббат', 'ɑ ˈbbɑt', 'ɑ ˈbbɑt', 'ɑ ˈbːɑt'],
  ['кассир', 'kɑ ˈsʲsʲir', 'kɑ ˈsʲsʲir', 'kɑ ˈsʲːir'],
  ['класс', 'ˈkɫɑss', 'ˈkɫɑss', 'ˈkɫɑsː'],
  ['жжёт', 'ˈʒʒot', 'ˈʒʒot', 'ˈʒːot'],
  ['ввоз', 'ˈvvos', 'ˈvvos', 'ˈvːos'],
  ['с сыном', 'ˈssɨ nʌm', 'ˈssɨ nʌm', 'ˈsːɨ nʌm'],
  ['к коту', 'kkɑ ˈtu', 'kkɑ ˈtu', 'kːɑ ˈtu'],
  
  ['бесшумно', 'bʲɪ ˈʃːum nʌ', 'bʲɪ ˈʃʃum nʌ', 'bʲɪ ˈʃːum nʌ'],
  ['сжигать', 'ʒːɨ ˈɡɑtʲ', 'ʒʒɨ ˈɡɑtʲ', 'ʒːɨ ˈɡɑtʲ'],
  ['с шумом', 'ˈʃːu mʌm', 'ˈʃʃu mʌm', 'ˈʃːu mʌm'],
  ['младший', 'ˈmɫɑ tʃːɨj', 'ˈmɫɑ tʃʃɨj', 'ˈmɫɑ tʃːɨj'],
  ['поджёг', 'pɑ ˈdʒːok', 'pɑ ˈdʒʒok', 'pɑ ˈdʒːok'],
  ['отца', 'ɑ ˈtːsɑ', 'ɑ ˈttsɑ', 'ɑ ˈtːsɑ'],
  ['боится', 'bɑ ˈi tːsʌ', 'bɑ ˈi ttsʌ', 'bɑ ˈi tːsʌ'],
  ['отцветать', 'ɑtʲːsʲ vʲɪ ˈtɑtʲ', 'ɑtʲtʲsʲ vʲɪ ˈtɑtʲ', 'ɑtʲːsʲ vʲɪ ˈtɑtʲ'],
  ['вотчина', 'ˈvo tʲtʃʲi nʌ', 'ˈvo tʲtʃʲi nʌ', 'ˈvo tʲːʃʲi nʌ'],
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

describe('a pair split by a syllable or word space prints two symbols in both notations (Dann 2026-12-16: a length mark cannot straddle a boundary)', () => {
  const SPLIT: Array<[string, string]> = [
    ['ванна, engine or dragged', 'ˈvɑn nɑ'], ['отдать', 'ɑd ˈdɑtʲ'], ['кассир', 'kɑsʲ ˈsʲir'], ['от того', 'ɑt tɑ ˈvo'],
    ['бесшумно, с dragged back', 'bʲɪʃ ˈʃum nʌ'], ['младший, д dragged back', 'ˈmɫɑtʃ ʃɨj'], ['отца, т dragged back', 'ɑt ˈtsɑ'], ['вотчина', 'ˈvotʲ tʃʲi nʌ'],
  ];
  for (const [word, ipa] of SPLIT) it(word, () => {
    expect(renderGeminates(ipa, 'doubled')).toBe(ipa);
    expect(renderGeminates(ipa, 'mark')).toBe(ipa);
  });
  it('rejoined, the length mark comes back: nothing is stored', () => {
    expect(renderGeminates('bʲɪ ˈʃʃum nʌ', 'mark')).toBe('bʲɪ ˈʃːum nʌ');
    expect(renderGeminates('ˈvɑ nnɑ', 'mark')).toBe('ˈvɑ nːɑ');
  });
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
    expect(applyNotationPreferences('ˈvɑ nnɑ', { ...prefs, geminate: true }, true)).toBe('ˈvɑ nːɑ');
  });
  it('the ribbon (includeGeminates false) keeps the engine string', () => {
    expect(applyNotationPreferences('bʲɪ ˈʃːum nʌ', prefs)).toBe('bʲɪ ˈʃːum nʌ');
  });
  it('a soft geminate written ɲ ɲ still pairs after the palatal nasal switch', () => {
    expect(applyNotationPreferences('ˈvɑ ɲɲɪ', { ...prefs, palatalNasal: true, geminate: true }, true)).toBe('ˈvɑ nʲːɪ');
  });
});

describe('halves, for the Inspector letters', () => {
  it('splitLong gives each letter its half, doubling the long half of an affricate', () => {
    expect(splitLong('ʃː')).toEqual(['ʃ', 'ʃ']);
    expect(splitLong('tʃː')).toEqual(['tʃ', 'ʃ']);
    expect(splitLong('tːs')).toEqual(['t', 'ts']);
    expect(splitLong('tʲːsʲ')).toEqual(['tʲ', 'tʲsʲ']);
    expect(splitLong('ʃ')).toBeNull();
    expect(splitLong('ʃʲʃʲ')).toBeNull();
  });
  it('isLongPair', () => {
    expect(isLongPair('n', 'n')).toBe(true);
    expect(isLongPair('tʲ', 'tʃʲ')).toBe(true);
    expect(isLongPair('t', 'tʲ')).toBe(false);
    expect(isLongPair('s', 'ʃ')).toBe(false);
  });
});
