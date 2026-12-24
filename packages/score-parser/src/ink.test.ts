import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { INK, IPA_INK, STAVE_INK } from './ink';
import { TURNING_COLOUR } from './staff-renderer';

const here = new URL('./', import.meta.url);

/** A module's code without its comments, which may name a colour. */
const code = (f: string): string => readFileSync(new URL(f, here), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/ .*$/gm, '').toLowerCase();

describe('the notation inks', () => {
  it('equal the tokens the app paints everything else with', () => {
    const css = readFileSync(new URL('../../../apps/web/src/app.css', import.meta.url), 'utf8');
    const token = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(css)?.[1].toLowerCase();
    expect(token('ink-primary')).toBe(INK);
    expect(token('ink-stave')).toBe(STAVE_INK);
    expect(token('ink-tertiary')).toBe(IPA_INK);
    expect(token('lavender-jewel')).toBe(TURNING_COLOUR.toLowerCase());
  });

  it('are written out in ink.ts and nowhere else in the package', () => {
    const files = readdirSync(here).filter((f) => f.endsWith('.ts') && !f.includes('test') && f !== 'ink.ts');
    expect(files.length).toBeGreaterThan(30);
    const again = files.filter((f) => [INK, STAVE_INK, IPA_INK].some((c) => code(f).includes(c)));
    expect(again).toEqual([]);
  });
});
