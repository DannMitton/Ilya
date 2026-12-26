/** `docs/shared-modules.md` names the modules to call and reuse. This holds the list to the code (N.204). */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const doc = readFileSync(resolve(root, 'docs/shared-modules.md'), 'utf8');
const rows = [...doc.matchAll(/^\| `([^`]+\.(?:ts|mjs))` \| ([^|]+) \|/gm)].map((m) => ({ file: m[1], names: [...m[2].matchAll(/`(\w+)`/g)].map((n) => n[1]) }));

describe('the list of shared modules', () => {
  it('has rows to check', () => {
    expect(rows.length).toBeGreaterThan(30);
  });

  it.each(rows)('$file exports $names', ({ file, names }) => {
    const path = resolve(root, file);
    expect(existsSync(path), file).toBe(true);
    const text = readFileSync(path, 'utf8');
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const declared = new RegExp(`^export (?:async )?(?:function|const|class) ${name}\\b`, 'm').test(text);
      const listed = new RegExp(`^export \\{[^}]*\\b${name}\\b[^}]*\\}`, 'm').test(text);
      expect(declared || listed, `${file}: ${name}`).toBe(true);
    }
  });
});
