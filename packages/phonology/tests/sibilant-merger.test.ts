/** Lane 161: с, з + ш, ж across words (Grayson 2012, pp. 235-236), engine level. The pipeline pins are apps/web geminates.pipeline.test.ts. */
import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '../src/index';

const w = (cyrillic: string, ipa: string, rightBoundary: 'clitic' | 'soft' = 'soft') =>
  ({ cyrillic, ipaSurface: '', ipaUnderlying: ipa, rightBoundary, boundarySource: 'auto' as const, skipFinalDevoicing: false }) as any;

describe('sibilant mergers across a word boundary', () => {
  it('с шумом: the с goes, ш becomes long, the stress mark stays in front', () => {
    const words = [w('с', 's', 'clitic'), w('шумом', 'ˈʃumʌm')];
    GraysonEngine.applyCrossWordAssimilation(words);
    expect(words[0].ipaSurface).toBe('');
    expect(words[1].ipaSurface).toBe('ˈʃːumʌm');
    expect(words[1].mergedInitial).toEqual({ from: 'ʃ', to: 'ʃː' });
  });
  it('из жизни: з + ж is long [ʒː], voiced', () => {
    const words = [w('из', 'iz', 'clitic'), w('жизни', 'ˈʒɨzʲɲi')];
    GraysonEngine.applyCrossWordAssimilation(words);
    expect(words[0].ipaSurface).toBe('i');
    expect(words[1].ipaSurface).toBe('ˈʒːɨzʲɲi');
  });
  it('нос жжёт: a consonant already long takes no second length', () => {
    const words = [w('нос', 'nos'), w('жжёт', 'ˈʒʒot')];
    GraysonEngine.applyCrossWordAssimilation(words);
    expect(words[0].ipaSurface).toBe('no');
    expect(words[1].ipaSurface).toBe('ˈʒʒot');
    expect(words[1].mergedInitial).toBeUndefined();
  });
});

describe("a preposition's т, д before ш, ж (Grayson 2012, p. 237)", () => {
  const pair = (a: any, b: any) => { const words = [a, b]; GraysonEngine.applyCrossWordAssimilation(words); return words.map((x) => x.ipaSurface); };
  it.each([
    ['под', 'pɑd', 'шапкой', 'ˈʃɑpkʌj', 'pɑtʃ'],
    ['под', 'pʌd', 'жакет', 'ʒɑˈkʲɛt', 'pʌdʒ'],
    ['от', 'ɑt', 'желаний', 'ʒɨˈɫɑɲij', 'ɑdʒ'],
    ['от', 'ɑt', 'шума', 'ˈʃumɑ', 'ɑtʃ'],
  ])('%s [%s] before %s becomes the affricate, and the next word keeps its consonant', (l, li, r, ri, want) => {
    expect(pair(w(l, li, 'clitic'), w(r, ri))).toEqual([want, ri]);
  });
  it('two full words keep two sounds: уносит жениха (p. 254)', () => {
    expect(pair(w('уносит', 'uˈnosʲit'), w('жениха', 'ʒɨɲiˈxɑ'))[0]).toBe('uˈnosʲid');
  });
  it('a hard boundary keeps the preposition as it was', () => {
    expect(pair({ ...w('под', 'pɑd'), rightBoundary: 'hard' }, w('шапкой', 'ˈʃɑpkʌj'))[1]).toBe('ˈʃɑpkʌj');
  });
});
