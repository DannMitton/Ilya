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
