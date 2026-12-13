/**
 * Lane 137 (Dann, 2026-12-13): the main screen speaks only the three tab hues. REPERTOIRE and PIECE are lavender
 * (music), INPUT and ANALYSIS sage (text), VOICE rose (voice). Cobalt belongs to the GUIDE alone.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const drawer = readFileSync(fileURLToPath(new URL('./Drawer.svelte', import.meta.url)), 'utf8');
const style = drawer.slice(drawer.indexOf('<style'));

describe('lane 137: the drawer bands take the tab hues', () => {
	it('REPERTOIRE and PIECE bands are lavender', () => {
		expect(style).toMatch(/\.group-repertoire \.group-band,\s*\.group-piece \.group-band \{\s*background: var\(--lavender-head\);\s*color: var\(--lavender-ink\);/);
	});
	it('no cobalt is drawn on the drawer outside the GUIDE contents', () => {
		const cobalt = style.split('\n').filter((l) => /--cobalt/.test(l) && !/^\s*(\/\*|\*)/.test(l));
		const rules = [...style.matchAll(/([^{}]+)\{([^}]*--cobalt[^}]*)\}/g)].map((m) => m[1].trim());
		expect(cobalt.length).toBeGreaterThan(0);
		for (const sel of rules) expect(sel, sel).toMatch(/guide/);
	});
});
