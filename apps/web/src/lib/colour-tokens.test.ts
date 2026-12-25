/**
 * N.204, entry 27: a colour or a font that `app.css` names is written once, there. A `var(--name, value)` beside a live name is a second
 * copy nobody sees go stale: ten of them had. A colour with a name is used by its name.
 */
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NOTATION_FACE } from './score/notation-fonts';
import { filesUnder, SRC } from './source-files.support';

const css = readFileSync(join(SRC, 'app.css'), 'utf8');
const root = css.slice(css.indexOf(':root'), css.indexOf('\n}', css.indexOf(':root')));
const tokens = new Map([...root.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
/** The colours one name stands for. Plain white has two, and `white-token.test.ts` keeps them. */
const named = new Set([...tokens.values()].map((v) => v.toLowerCase()).filter((v) => /^#[0-9a-f]{6}$/.test(v) && v !== '#ffffff'));

const files = filesUnder(SRC).filter((f) => /\.(svelte|css)$/.test(f) && !f.endsWith('app.css'));
/** A file's code, its comments left out: a comment may name a colour it measured. */
const code = (f: string): string => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '');
const breaking = (test: (source: string) => boolean): string[] => files.filter((f) => test(code(f))).map((f) => relative(SRC, f));

describe('the names app.css gives', () => {
	it('carry no second value beside them', () => {
		expect(tokens.size).toBeGreaterThan(20);
		expect(breaking((s) => [...s.matchAll(/var\(\s*(--[\w-]+)\s*,/g)].some((m) => tokens.has(m[1])))).toEqual([]);
	});

	it('are used wherever their colour is', () => {
		expect(breaking((s) => (s.match(/#[0-9a-fA-F]{6}\b/g) ?? []).some((c) => named.has(c.toLowerCase())))).toEqual([]);
	});

	it('hold each tint\'s channels equal to the colour they tint', () => {
		const channels = [...tokens].filter(([name]) => name.endsWith('-rgb') && tokens.has(name.slice(0, -4)));
		expect(channels.length).toBe(3);
		for (const [name, value] of channels) {
			const hex = tokens.get(name.slice(0, -4))!;
			expect(value, name).toBe([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', '));
		}
	});

	it('name the notation face the drawings use', () => {
		expect(tokens.get('--font-notation')).toBe(`'${NOTATION_FACE}', serif`);
	});
});
