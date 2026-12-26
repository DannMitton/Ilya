import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MAESTRO_PARENS } from './demo-fixture';
import { PARENS_GLYPHS } from './smufl-metadata';

it("the demo face's parenthesized accidentals stand where Finale Maestro's own metadata puts them", () => {
  const url = new URL('../../../apps/web/static/fonts/finale-maestro/FinaleMaestro.json', import.meta.url);
  const { optionalGlyphs } = JSON.parse(readFileSync(url, 'utf8')) as { optionalGlyphs: Record<string, { codepoint: string }> };
  const names = Object.values(PARENS_GLYPHS);
  expect(Object.keys(MAESTRO_PARENS).sort()).toEqual([...names].sort());
  for (const name of names) expect(MAESTRO_PARENS[name], name).toBe(optionalGlyphs[name].codepoint);
});
