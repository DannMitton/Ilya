/**
 * The main screen speaks only the three tab hues. REPERTOIRE and PIECE are lavender
 * (music), INPUT and ANALYSIS sage (text), VOICE rose (voice). Cobalt belongs to the GUIDE alone.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const drawer = readFileSync(fileURLToPath(new URL('./Drawer.svelte', import.meta.url)), 'utf8');
const style = drawer.slice(drawer.indexOf('<style'));
const contents = readFileSync(fileURLToPath(new URL('../Reading/ReadingToc.svelte', import.meta.url)), 'utf8');

describe('lane 137: the drawer bands take the tab hues', () => {
	it('REPERTOIRE and PIECE bands are lavender', () => {
		expect(style).toMatch(/\.group-repertoire \.group-band,\s*\.group-piece \.group-band \{\s*background: var\(--lavender-head\);\s*color: var\(--lavender-ink\);/);
	});
	it('cobalt is the GUIDE’s alone, in its table of contents', () => {
		expect(style).not.toMatch(/var\(--cobalt/);
		const rules = [...contents.matchAll(/([^{}]+)\{([^}]*--cobalt[^}]*)\}/g)].map((m) => m[1].trim());
		expect(rules).toEqual(['.toc.guide']);
	});
});
