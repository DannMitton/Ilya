/**
 * GUIDE, How Ilya Works: the "How Ilya works" schematic (2026-12-09, Dann: "make this part of Ilya").
 * The SVG is inlined, so its <style> must stay scoped to .hiw and its ids must carry the hiw- prefix.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import GuideContent from './GuideContent.svelte';

const body = (language: 'en' | 'fr') => render(GuideContent, { props: { language } }).body;
const svg = (l: 'en' | 'fr' | 'en.phone' | 'fr.phone') => readFileSync(new URL(`./schematic/how-ilya-works.${l}.svg`, import.meta.url), 'utf8');

describe('GUIDE, the How Ilya works schematic', () => {
	it('sits after "What does Ilya do?" and before the paste question, in both languages', () => {
		for (const [l, h] of [['en', 'How do the parts fit together?'], ['fr', 'Comment les éléments s’articulent-ils?']] as const) {
			const b = body(l);
			const what = b.indexOf('id="guide-what"'), here = b.indexOf(`<h4 id="guide-schematic">${h}</h4>`), paste = b.indexOf('id="guide-paste"');
			expect(what).toBeGreaterThan(-1);
			expect(here).toBeGreaterThan(what);
			expect(paste).toBeGreaterThan(here);
			expect(b).toContain('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960');
		}
	});
	it('shows each language its own screen names', () => {
		expect(svg('en')).toMatch(/>INSIGHTS<.*>MELODY<|>MELODY<.*>INSIGHTS</s);
		expect(svg('fr')).toContain('>APERÇUS<');
		expect(svg('fr')).toContain('>CHANT<');
		expect(svg('fr')).toContain('>ROC<');
	});
	it('keeps its styles and ids to itself', () => {
		for (const l of ['en', 'fr', 'en.phone', 'fr.phone'] as const) {
			const s = svg(l);
			const css = s.match(/<style>([\s\S]*?)<\/style>/)![1];
			for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) expect(rule.startsWith('.hiw ')).toBe(true);
			for (const id of s.matchAll(/ id="([^"]+)"/g)) expect(id[1].startsWith('hiw-')).toBe(true);
			expect(s).not.toContain('@import');
		}
	});
	it('sets the name Ilya in italics wherever it shows, in the drawing and the legend', () => {
		for (const l of ['en', 'fr'] as const) {
			const visible = svg(l).replace(/aria-label="[^"]*"/, '').replace(/<tspan font-style="italic">Ilya<\/tspan>/g, '');
			expect(visible).not.toContain('Ilya');
			const b = body(l);
			const legend = b.slice(b.indexOf('class="hiw-key'), b.indexOf('id="guide-paste"'));
			expect(legend.replace(/<em>Ilya<\/em>/g, '')).not.toContain('Ilya');
		}
	});
});
