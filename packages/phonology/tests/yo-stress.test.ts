/** Lane 191: a compound's ё before its main stress (`src/yo-stress.ts`; Grayson 2012, p. 50, четырёхкратный /tʃɪ tɨ ˌrʲox ˈkrɑt nɨj/). */
import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import { transcribeWord } from '../src/index';
import { yoStress } from '../src/yo-stress';

beforeAll(() => {
  setDictionary({
    'четырёхкратный': { s: 3, l: 'четырёхкратный' },
    'трёхколёсный': { s: 2, l: 'трёхколёсный' },
    'трёхэтажный': { s: 2, l: 'трёхэтажный' },
    'узнаёт': { s: 2, l: 'узнавать' },
  });
});
const ipa = (w: string) => transcribeWord(w).ipa.replace(/ /g, '');

describe('the main stress of a word with ё', () => {
  it.each([
    ['четырёхкратный', 'tʃʲɪtɨrʲoxkˈrɑtnɨj'],
    ['трёхколёсный', 'tʲrʲoxkɑˈlʲosnɨj'],
    ['трёхэтажный', 'tʲrʲoxɪˈtɑʒnɨj'],
    ['узнаёт', 'uznɑˈjot'],
  ])('%s', (w, want) => expect(ipa(w)).toBe(want));
  it('no Cyrillic letter is left inside the IPA', () => {
    for (const w of ['трёхколёсный', 'четырёхзвёздный', 'всёвсё']) expect(ipa(w)).not.toMatch(/[Ѐ-ӿ]/);
  });
  it('keeps the ё where the dictionary puts the stress before it, or gives none', () => {
    expect(yoStress(['по', 'дна', 'ём'], 1)).toBe(2);
    expect(yoStress(['тёп', 'лый'], null)).toBe(0);
    expect(yoStress(['трёх', 'ко', 'лёс', 'ный'], -2)).toBe(2);
    expect(yoStress(['дом'], 0)).toBe(-1);
    expect(yoStress(['от', 'ме', 'жё', 'ван', 'ный'], 3)).toBe(2);
  });
});
