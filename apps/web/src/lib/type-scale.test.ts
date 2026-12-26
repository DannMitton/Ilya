/**
 * THE TYPE SCALE HOLDS (lane L1; Dann, 2026-12-03 20:28 to 20:49, and the display tier, 2026-12-04 18:35).
 *
 * Every `font-size` in a stylesheet is one of the eight tokens in app.css. An exception is a size that a measurement
 * forces, and it carries a comment on its own line that begins `type:` and says what forced it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const sheets = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));
/** A scale token, or no size at all. */
const ON_SCALE = /^(?:var\(--(?:text-[1-6]|display-[12])\)|0|inherit)(?: !important)?$/;

describe('the type scale', () => {
	it('is six whole-pixel steps and two display sizes', () => {
		const css = readFileSync(join(SRC, 'app.css'), 'utf8');
		const px = (name: string) => Number(css.match(new RegExp(`--${name}: ([\\d.]+)rem`))?.[1]) * 16;
		expect([1, 2, 3, 4, 5, 6].map((n) => px(`text-${n}`))).toEqual([11, 13, 16, 19, 23, 28]);
		expect([1, 2].map((n) => px(`display-${n}`))).toEqual([40, 48]);
	});

	it('sets every size, except where a line says what forced another', () => {
		const off: string[] = [];
		for (const file of sheets) {
			readFileSync(join(SRC, file), 'utf8').split('\n').forEach((line, i) => {
				for (const m of line.matchAll(/(?:^|[\s;{])font-size:\s*([^;}]+)/g)) {
					if (!ON_SCALE.test(m[1].trim()) && !/\/\* type: .+\*\//.test(line)) off.push(`${file}:${i + 1} ${m[1]}`);
				}
			});
		}
		expect(sheets.length).toBeGreaterThan(80); // the walk found the stylesheets it exists for
		expect(off).toEqual([]);
	});
});
