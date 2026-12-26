import { describe, expect, it } from 'vitest';
import { analyzeScore } from './overlay-engine';
import { demoProfile, demoResolver, demoScore } from './demo-fixture';
import { renderAnalyzedStaff } from './staff-renderer';

/** The hyphens a page draws, by the syllable each one follows. */
const hyphens = (svg: string): string[] => [...svg.matchAll(/data-hyphen="([^"]*)"/g)].map((m) => m[1]);

/** «по-гру-зи-сь» with its second syllable sung over two notes: n5's text moves to n6. */
const melismaInsideWord = () => {
  const s = demoScore();
  const ev = (id: string) => s.vocalLine.find((e) => e.id === id)!;
  ev('n6').syllable = ev('n5').syllable;
  delete ev('n5').syllable;
  return s;
};

describe('a syllable sung over two notes inside a word (c-D4)', () => {
  it('keeps the hyphen to the next syllable, whether or not the sustained note prints a vowel', () => {
    const s = melismaInsideWord();
    const measured = renderAnalyzedStaff(s, analyzeScore(s, demoProfile, demoResolver, { generatedAt: '' }), {});
    const plain = renderAnalyzedStaff(s, { events: {} } as never, {});
    expect(new Set(hyphens(plain))).toContain('n3');
    expect(new Set(hyphens(measured))).toEqual(new Set(hyphens(plain)));
  });
});
