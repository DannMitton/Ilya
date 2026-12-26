/*
 * White has a name (Dann, 2026-11-21 20:59: "Yes Ilya needs a white token"): `--ink-on-jewel` for words and marks on
 * a filled colour, `--control-surface` for the ground of a control. A stylesheet that writes plain white is one a
 * skin cannot reach. Print is outside it: a printer's paper is white whatever the skin. A `white:` note beside
 * a value says what forced another.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));
const PLAIN_WHITE = /(?<![-\w])(?:#fff|#ffffff|white)(?![-\w])/i;
/** The vowel-space sheet's printed copy, which the screen never shows, and the class that marks it. */
const PRINT_ONLY = /@media print|\.for-print/;

/** The line of every declaration in `css` that writes plain white outside print. */
function plainWhites(css: string): number[] {
	const bare = css.replace(/[^\n]*\/\* white: .+|\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
	const open: string[] = [];
	const found: number[] = [];
	let line = 1;
	let piece = '';
	for (const ch of bare) {
		if (ch === '\n') line++;
		if (ch === '{') open.push(piece);
		else if (ch === ';' || ch === '}') {
			const value = piece.slice(piece.indexOf(':') + 1);
			const names = piece.trim().startsWith('--ink-on-jewel') || piece.trim().startsWith('--control-surface');
			if (!names && PLAIN_WHITE.test(value) && !open.some((s) => PRINT_ONLY.test(s))) found.push(line);
			if (ch === '}') open.pop();
		} else {
			piece += ch;
			continue;
		}
		piece = '';
	}
	return found;
}

it('finds a plain white, and lets print and the two names through', () => {
	expect(plainWhites('.a {\n\tcolor: #fff;\n}')).toEqual([2]);
	expect(plainWhites('.a { background: white }')).toEqual([1]);
	expect(plainWhites('@media print { .a { background: white; } } .b.for-print { fill: #ffffff; }')).toEqual([]);
	expect(plainWhites(':root { --ink-on-jewel: #ffffff; } .a { white-space: nowrap; color: #fffbea; }')).toEqual([]);
});

it('no stylesheet writes plain white outside print', () => {
	const sheets = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.(svelte|css)$/.test(f));
	const off: string[] = [];
	for (const file of sheets) {
		const source = readFileSync(join(SRC, file), 'utf8');
		const blocks = file.endsWith('.css') ? [source] : [...source.matchAll(/^<style[^>]*>([\s\S]*?)^<\/style>/gm)].map((m) => m[1]);
		for (const css of blocks) {
			const before = source.slice(0, source.indexOf(css)).split('\n').length - 1;
			for (const n of plainWhites(css)) off.push(`${file}:${before + n}`);
		}
	}
	expect(sheets.length).toBeGreaterThan(80);
	expect(off).toEqual([]);
});
