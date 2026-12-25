/** Each check of `scripts/ratchets.mjs`, on a small tree built for it. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { check, importsOf, MAX_SLACK } from '../scripts/ratchets.mjs';

const LIB = 'apps/web/src/lib/';
const roots: string[] = [];
afterEach(() => roots.splice(0).forEach((r) => rmSync(r, { recursive: true })));

function breachesOf(files: Record<string, string>, config: object = {}): string[] {
  const root = mkdtempSync(join(tmpdir(), 'ratchets-'));
  roots.push(root);
  mkdirSync(join(root, 'packages'));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return check(root, { newFileMaxLines: 100, exempt: {}, ceilings: {}, ...config }).breaches;
}
const lines = (n: number) => 'x\n'.repeat(n);

describe('file size', () => {
  it('a file over its ceiling, or over the limit with no ceiling, is a breach', () => {
    expect(breachesOf({ [`${LIB}a.ts`]: lines(51) }, { ceilings: { [`${LIB}a.ts`]: 50 } })[0]).toMatch(/^SIZE/);
    expect(breachesOf({ [`${LIB}a.ts`]: lines(101) })[0]).toMatch(/^SIZE/);
    expect(breachesOf({ [`${LIB}a.ts`]: lines(100) })).toEqual([]);
  });
  it('a file far under its ceiling is a breach, and one a little under is not', () => {
    const ceilings = { [`${LIB}a.ts`]: 80 };
    expect(breachesOf({ [`${LIB}a.ts`]: lines(80 - MAX_SLACK) }, { ceilings })).toEqual([]);
    expect(breachesOf({ [`${LIB}a.ts`]: lines(79 - MAX_SLACK) }, { ceilings })[0]).toMatch(/^SLACK/);
  });
  it('walks the tools and the scripts too, and skips tests', () => {
    expect(breachesOf({ 'tools/x/a.ts': lines(101), 'scripts/b.mjs': lines(101), 'tests/c.test.ts': lines(101) })).toHaveLength(2);
  });
  it('a ceiling or a rule whose file is gone is a breach', () => {
    expect(breachesOf({}, { ceilings: { 'gone.ts': 5 } })[0]).toMatch(/no longer exists/);
    expect(breachesOf({}, { importRules: [{ file: 'gone.ts', only: [], why: '' }] })[0]).toMatch(/no longer exists/);
  });
});

describe('what counts as an import', () => {
  it.each([
    [`import x from './a';`, './a'],
    [`import {\n\tx,\n\ty,\n} from "./a";`, './a'],
    [`export { x } from './a';`, './a'],
    [`import './a.css';`, './a.css'],
    [`const x = await import('./a');`, './a'],
    [`new URL('./a', import.meta.url)`, './a'],
    [`import.meta.glob('./a/*.svg', { eager: true })`, './a/*.svg'],
    [`import.meta.glob<string>(['./a/*.svg'])`, './a/*.svg'],
  ])('%s', (code, spec) => {
    expect(importsOf('a.ts', code)).toEqual([spec]);
  });
  it.each([`// import x from './a';`, `/** import './a' */`, `/* like\n import x from './a' */`])('not in a comment: %s', (code) => {
    expect(importsOf('a.ts', code)).toEqual([]);
  });
  it('a // or a /* inside a string hides nothing after it', () => {
    expect(importsOf('a.ts', `const u = 'https://x/*'; import x from './a';`)).toEqual(['./a']);
  });
  it('a Svelte file: its script, and an import() in its markup, whatever apostrophes the markup holds', () => {
    const text = `<script lang="ts">\n\timport A from './A.svelte';\n</script>\n<p>Don't</p>\n{#await import('./B.svelte')}{/await}\n<!-- import('./C.svelte') -->`;
    expect(importsOf('a.svelte', text)).toEqual(['./A.svelte', './B.svelte']);
  });
});

describe('who may import whom', () => {
  it('a module outside its table, in a test too', () => {
    expect(breachesOf({ [`${LIB}score/a.ts`]: `import '$lib/voice/b';` })[0]).toMatch(/^MODULE/);
    expect(breachesOf({ [`${LIB}score/a.test.ts`]: `import x from '../voice/b';` })[0]).toMatch(/^MODULE/);
    expect(breachesOf({ [`${LIB}voice/a.ts`]: `import x from '$lib/score/b';` })).toEqual([]);
  });
  it('every folder of lib, and the files beside them', () => {
    expect(breachesOf({ [`${LIB}text/a.ts`]: `import x from '$lib/components/b';` })[0]).toMatch(/^MODULE/);
    expect(breachesOf({ [`${LIB}a.ts`]: `import x from './voice/b';` })[0]).toMatch(/^MODULE/);
    expect(breachesOf({ [`${LIB}text/a.ts`]: `import x from '../b';` })).toEqual([]);
    expect(breachesOf({ [`${LIB}text/a.test.ts`]: `import x from '$lib/components/b';` })).toEqual([]);
    expect(breachesOf({ [`${LIB}novel/a.ts`]: '' })[0]).toMatch(/novel\/, which MODULES/);
  });
  it('a package that imports the app, and the app reaching into a package by path', () => {
    expect(breachesOf({ 'packages/p/src/a.ts': `import x from '$lib/b';` })[0]).toMatch(/^LAYER/);
    expect(breachesOf({ [`${LIB}a.ts`]: `import x from '../../../../packages/p/src/b';` })[0]).toMatch(/^SURFACE/);
  });
  it('one file\'s rule: only, never, and importedOnlyBy', () => {
    const files = { [`${LIB}a.ts`]: `import x from './b';`, [`${LIB}b.ts`]: '', [`${LIB}a.test.ts`]: `import x from './b';` };
    const rule = (over: object) => breachesOf(files, { importRules: [{ why: 'Because.', ...over }] });
    expect(rule({ file: `${LIB}a.ts`, only: [] })).toEqual([`RULE  ${LIB}a.ts imports "./b". Because.`]);
    expect(rule({ file: `${LIB}a.ts`, only: [`${LIB}b.ts`] })).toEqual([]);
    expect(rule({ file: `${LIB}a.ts`, never: [`${LIB}b.ts`] })).toHaveLength(1);
    expect(rule({ file: `${LIB}b.ts`, importedOnlyBy: [`${LIB}c.ts`] })).toHaveLength(1);
    expect(rule({ file: `${LIB}b.ts`, importedOnlyBy: [`${LIB}a.ts`] })).toEqual([]);
  });
});

it('the repository keeps its own rules', () => {
  const root = resolve(__dirname, '..');
  expect(check(root, JSON.parse(readFileSync(join(root, 'scripts/ratchets.json'), 'utf8'))).breaches).toEqual([]);
});
