/**
 * THE IN-HOUSE GLOSSARY STAYS TRUE (N.204; Dann, 2026-11-19 15:31). `ARCHITECTURE.md` lists what Ilya decides, in a singer's words, and
 * the one module that decides it. A line that points at a module that has moved is worse than no line, so this fails on it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ROOT = new URL('../../../../', import.meta.url);
const section = readFileSync(new URL('ARCHITECTURE.md', ROOT), 'utf8').split('\n## Glossary: what Ilya decides, and where\n')[1]?.split('\n## ')[0] ?? '';
const rows = [...section.matchAll(/^\| (?!Ilya decides)([^|]+) \| `([^`]+)` \|$/gm)].map(([, decision, module]) => ({ decision, module }));

describe('the glossary in ARCHITECTURE.md', () => {
	it('has every table row in the one shape: a decision, and one module', () => {
		expect(rows.length).toBeGreaterThan(50);
		expect(section.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Ilya decides')).length).toBe(rows.length);
	});
	it('names modules that exist, and no line numbers', () => {
		expect(rows.filter((r) => !/\.ts$/.test(r.module) || !existsSync(new URL(r.module, ROOT)))).toEqual([]);
	});
	it('gives each decision one line', () => {
		const words = rows.map((r) => r.decision);
		expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
	});
});
