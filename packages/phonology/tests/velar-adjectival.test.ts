/** Lane 191: the Stage reading [ɨj] is the adjective's ending only (`src/velar-adjectival.ts`; Grayson 2012, pp. 301-303). */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';

beforeAll(() => {
  setDictionary({
    'великий': { s: 1, p: 'adj', l: 'великий' }, 'долгий': { s: 0, p: 'adj', l: 'долгий' }, 'тихий': { s: 0, p: 'adj', l: 'тихий' },
    'всякий': { s: 0, p: 'det', l: 'всякий' }, 'некий': { s: 0, p: 'pron', l: 'некий' }, 'пегий': { s: 0, p: 'adj', l: 'пегий' },
    'дворецкий': { s: 1, p: 'noun', l: 'дворецкий' },
    'элегий': { s: 1, p: 'noun', l: 'элегия' }, 'стихий': { s: 1, p: 'noun', l: 'стихия' }, 'кий': { s: 0, p: 'noun', l: 'кий' },
    'георгий': { s: 1, p: 'name', l: 'Георгий' },
  });
});
const ipa = (w: string, config?: any) => transcribeWord(w, config).ipa.replace(/ /g, '');

describe('-кий, -гий, -хий', () => {
  it.each([
    ['великий', 'vʲiˈlʲikɨj'], ['долгий', 'ˈdoɫɡɨj'], ['тихий', 'ˈtʲixɨj'], ['дворецкий', 'dvɑˈrʲɛtskɨj'],
  ])('%s keeps the adjective reading', (w, want) => expect(ipa(w)).toBe(want));
  it.each([['элегий', /ɡʲij$/], ['стихий', /ˈxʲij$/], ['кий', /^ˈkʲij$/], ['георгий', /ɡʲij$/]])('%s is a noun: a soft velar and [i]', (w, want) => expect(ipa(w)).toMatch(want));
  it.each([['всякий', 'ˈfʲsʲɑkɨj'], ['некий', 'ˈɲɛkɨj'], ['пегий', 'ˈpʲɛɡɨj']])('%s: the hard velar leaves the vowel before it open (Dann, 2026-11-19)', (w, want) => expect(ipa(w)).toBe(want));
  it('the modern reading softens the velar, and the vowel closes again', () => {
    expect(ipa('всякий', { adjectival: 'modern' })).toBe('ˈfʲsʲakʲij');
  });
});
