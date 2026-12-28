/**
 * THE SPACING SCALE HOLDS (lane L4, finished; docs/sessions/design-system-ilya_r1_2026-12-03.md).
 *
 * Every margin, padding, and gap in a stylesheet is one of the ten tokens in app.css. Space inside a line of words may be
 * in em, so that it grows with its letters. Any other length is forced, and carries a comment on its own line that begins
 * `space:` and says what forced it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const sheets = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));
const STEPS = [2, 4, 8, 12, 16, 20, 24, 32, 40, 48];
const SPACING = /(?:^|[\s;{])((?:margin|padding)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|(?:row-|column-)?gap):\s*([^;}]+)/g;
/** A length written out: `var(--space-8)`, `0`, `0px`, `auto`, and an em carry none. */
const WRITTEN_OUT = /(?<![\w.-])-?(?!0(?:px|rem)\b)[\d.]+(?:px|rem|in|mm|pt|%|vw|vh)/;

describe('the spacing scale', () => {
	it('is ten whole-pixel steps, each named by its pixels', () => {
		const css = readFileSync(join(SRC, 'app.css'), 'utf8');
		const steps = [...css.matchAll(/--space-(\d+): ([\d.]+)rem;/g)].map((m) => [Number(m[1]), Number(m[2]) * 16]);
		expect(steps).toEqual(STEPS.map((n) => [n, n]));
	});

	it('sets every margin, padding, and gap, except where a line says what forced another', () => {
		const off: string[] = [];
		let seen = 0;
		for (const file of sheets) {
			const source = readFileSync(join(SRC, file), 'utf8');
			// Prose may name a length; only a `space:` comment, which excuses one, is kept.
			const kept = source.replace(/<!--[\s\S]*?-->|\/\*(?! space:)[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
			const css = file.endsWith('.css') ? kept : kept.replace(/^[\s\S]*?(?=<style|$(?![\s\S]))/, (m) => m.replace(/[^\n]/g, ' '));
			css.split('\n').forEach((line, i) => {
				for (const m of line.matchAll(SPACING)) {
					seen++;
					const unknown = [...m[2].matchAll(/--space-(\d+)/g)].some((s) => !STEPS.includes(Number(s[1])));
					if (unknown || (WRITTEN_OUT.test(m[2]) && !/\/\* space: .+\*\//.test(line))) off.push(`${file}:${i + 1} ${m[1]}: ${m[2]}`);
				}
			});
		}
		expect(seen).toBeGreaterThan(700); // the walk found the declarations it exists for
		expect(off).toEqual([]);
	});
});
