/** N.204, entry 35: an old dictionary script, run again, must not lose the poem library (N204-o-O2) or the full glosses (N204-o-O1). */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const script = (name: string) => resolve(__dirname, '../scripts', name);
const KEPT = { poemFiles: ['dictionary.poems.aa.json'], poemHash: 'aa', compact: { format: 1 } };

/** A folder holding a dictionary of two words, in one tier or two. */
function folder(manifest: object, files: Record<string, unknown[]>): { dir: string; manifest: () => Record<string, unknown>; list: () => string[] } {
  const dir = mkdtempSync(join(tmpdir(), 'ilya-dict-'));
  mkdirSync(join(dir, 'data'));
  mkdirSync(join(dir, 'scripts'));
  writeFileSync(join(dir, 'data/dictionary-manifest.json'), JSON.stringify(manifest));
  for (const [name, rows] of Object.entries(files)) writeFileSync(join(dir, 'data', name), rows.map((r) => JSON.stringify(r)).join('\n'));
  return { dir, manifest: () => JSON.parse(readFileSync(join(dir, 'data/dictionary-manifest.json'), 'utf8')), list: () => readdirSync(join(dir, 'data')).sort() };
}
const run = (dir: string, name: string, ...args: string[]) => spawnSync(process.execPath, [script(name), ...args], { cwd: dir, encoding: 'utf8' });

describe('tier2-transform', () => {
  it('splits a one-tier dictionary and keeps the keys it does not own', () => {
    const f = folder({ hash: 'old', files: ['a.json'], ...KEPT }, { 'a.json': [['дом', { s: 0, e: 'house', E: 'house, home' }], ['я', { s: 0, e: 'I' }]] });
    const r = run(f.dir, 'tier2-transform.mjs');
    expect(r.stderr).toBe('');
    expect(f.manifest()).toMatchObject(KEPT);
    expect((f.manifest().glossFiles as string[]).map((g) => readFileSync(join(f.dir, 'data', g), 'utf8')).join('')).toContain('house, home');
  });

  it('refuses a dictionary already in two tiers, and writes nothing', () => {
    const f = folder({ hash: 'old', files: ['a.json'], glossFiles: ['g.json'], ...KEPT }, { 'a.json': [['дом', { s: 0, e: 'house' }]], 'g.json': [['дом', { E: 'house, home' }]] });
    const before = [f.list(), f.manifest()];
    const r = run(f.dir, 'tier2-transform.mjs');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('already in two tiers');
    expect([f.list(), f.manifest()]).toEqual(before);
  });
});

describe('frwikt-enrich-transform', () => {
  it('keeps the keys it does not own', () => {
    const f = folder({ hash: 'old', files: ['a.json'], glossFiles: ['g.json'], ...KEPT }, { 'a.json': [['дом', { s: 0, e: 'house' }]], 'g.json': [['дом', { E: 'house, home' }]] });
    writeFileSync(join(f.dir, 'c.ndjson'), JSON.stringify(['дом', { F: 'maison', src: 't' }]));
    const r = run(f.dir, 'frwikt-enrich-transform.mjs', join(f.dir, 'c.ndjson'));
    expect(r.stderr).toBe('');
    expect(f.manifest()).toMatchObject(KEPT);
  });
});
