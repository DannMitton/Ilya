import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { demoScore } from './demo-fixture';
import { primitiveMark } from './primitive-marks';
import { renderAnalyzedStaff } from './staff-renderer';
import { SMUFL_CODEPOINTS, type RequiredGlyphName } from './smufl-metadata';
import type { AnalyzedScore } from './analysis-types';
import type { Articulation, ParsedScore } from './types';

const NONE = { events: {} } as unknown as AnalyzedScore;
const markings = (svg: string): string[] => [...svg.matchAll(/data-marking="([^"]*)"/g)].map((m) => m[1]);

describe('the score drawn before the music font arrives', () => {
  it('has a shape for every glyph the markings pass asks for', () => {
    const source = readFileSync(new URL('./markings.ts', import.meta.url), 'utf8');
    const asked = [...source.matchAll(/'((?:artic|breath|caesura|fermata)\w*)'/g)].map((m) => m[1]).filter((n) => n in SMUFL_CODEPOINTS);
    expect(asked.length).toBeGreaterThan(15);
    for (const name of asked) expect(primitiveMark(name as RequiredGlyphName).widthSp).toBeGreaterThan(0);
  });

  it('draws the fermata, the breath mark, and every articulation the file printed', () => {
    const s: ParsedScore = demoScore();
    const kinds: Articulation[] = ['accent', 'strong-accent', 'staccato', 'tenuto', 'staccatissimo', 'stress', 'unstress', 'breath-mark', 'caesura'];
    const notes = s.vocalLine.filter((e) => e.type === 'note');
    kinds.forEach((k, i) => (notes[i].articulations = [k]));
    notes[kinds.length].fermata = { placement: 'above' };
    s.vocalLine.find((e) => e.type === 'rest')!.fermata = { placement: 'below' };
    expect(markings(renderAnalyzedStaff(s, NONE)).sort()).toEqual([...kinds, 'fermata', 'fermata'].sort());
  });
});
