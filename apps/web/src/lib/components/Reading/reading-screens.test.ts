/**
 * Lane 136 (GUIDE and LEARN style refresh, 2026-12-11): what the screens promise, read from the server render.
 *
 * - Every top-level part is one screen, and only the opening shows on arrival; the rest carry `hidden`.
 * - The opening's QuickStart rows repeat each QuickStart's title and scene line, word for word, in order.
 * - A QuickStart's eyebrow counts its own steps, and each step's number is real text that pastes ("3. …").
 * - LEARN's eight cards repeat each section's title and deck, word for word, and number them 1 to 8.
 * - No eyebrow, label, or kicker relies on text-transform: capitals are typed.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import LearnContent from './LearnContent.svelte';
import GuideContent from './GuideContent.svelte';
import { GUIDE_OUTLINE } from '$lib/guide-outline';

const html = (C: typeof LearnContent | typeof GuideContent, language: 'en' | 'fr') => render(C, { props: { language } }).body.replace(/<!--.*?-->/gs, '');
const screens = (h: string) => [...h.matchAll(/<section class="screen[^"]*" data-screen="([^"]+)"( hidden(?:="")?)?>/g)].map((m) => ({ id: m[1], hidden: !!m[2] }));
const LANGS = ['en', 'fr'] as const;

describe('the GUIDE as screens', () => {
	it.each(LANGS)('%s: one screen per QuickStart, per How do I… group, and per other top-level part; only the opening shows', (lang) => {
		const s = screens(html(GuideContent, lang));
		const qs = GUIDE_OUTLINE.find((n) => n.id === 'guide-quickstarts')!.children!.map((n) => n.id);
		const groups = GUIDE_OUTLINE.find((n) => n.id === 'guide-howdo')!.children!.map((n) => n.id);
		const rest = GUIDE_OUTLINE.filter((n) => !['guide-start', 'guide-quickstarts', 'guide-howdo'].includes(n.id)).map((n) => n.id);
		expect(s.map((x) => x.id)).toEqual(['guide-start', ...qs, 'guide-howdo', ...groups, ...rest]);
		expect(s.filter((x) => !x.hidden).map((x) => x.id)).toEqual(['guide-start']);
	});

	it.each(LANGS)('%s: each opening row carries its QuickStart’s number, title, and scene line', (lang) => {
		const h = html(GuideContent, lang);
		const rows = [...h.matchAll(/<a class="home-row" href="#([^"]+)"><span class="row-num">(\d)<span class="num-sep">\. <\/span><\/span><span class="row-body"><span class="row-title" role="heading" aria-level="3">(.*?)<\/span> <span class="row-scene">(.*?)<\/span><\/span>/g)];
		expect(rows.map((r) => r[1])).toEqual(GUIDE_OUTLINE.find((n) => n.id === 'guide-quickstarts')!.children!.map((n) => n.id));
		rows.forEach((r, i) => {
			expect(r[2]).toBe(String(i + 1));
			expect(h, r[1]).toContain(`<h3 id="${r[1]}">${r[3]}</h3>`);
			expect(h, r[1]).toContain(`<p class="qs-scene"><em>${r[4]}</em></p>`);
		});
	});

	it.each(LANGS)('%s: a QuickStart’s eyebrow counts its steps, and every step is numbered in real text', (lang) => {
		const h = html(GuideContent, lang);
		for (const m of h.matchAll(/data-screen="(guide-qs-[^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
			const steps = [...m[2].matchAll(/<li><span class="step-num">(\d+)<span class="num-sep">\. <\/span><\/span>/g)].map((x) => Number(x[1]));
			expect(steps.length, m[1]).toBeGreaterThan(0);
			expect(steps, m[1]).toEqual(steps.map((_, i) => i + 1));
			const n = steps.length;
			const eyebrow = lang === 'en' ? `QUICKSTART · ${n} STEP${n === 1 ? '' : 'S'}` : `DÉMARRAGE RAPIDE · ${n} ÉTAPE${n === 1 ? '' : 'S'}`;
			expect(m[2], m[1]).toContain(`<p class="band-eyebrow">${eyebrow}</p>`);
		}
	});
});

describe('LEARN as screens', () => {
	it.each(LANGS)('%s: the opening, About, the Arc, eight sections, Try This, and Notation; only the opening shows', (lang) => {
		const s = screens(html(LearnContent, lang));
		expect(s.map((x) => x.id)).toEqual([
			'learn-title', 'learn-about', 'learn-arc', ...[1, 2, 3, 4, 5, 6, 7].map((k) => `learn-unit-${k}`), 'learn-coda', 'learn-try', 'learn-notation',
		]);
		expect(s.filter((x) => !x.hidden).map((x) => x.id)).toEqual(['learn-title']);
	});

	it.each(LANGS)('%s: eight cards, numbered 1 to 8, each repeating its section’s title and deck', (lang) => {
		const h = html(LearnContent, lang);
		const cards = [...h.matchAll(/<a class="learn-card step-(\d)" href="#([^"]+)"><span class="card-num">(\d)<span class="num-sep">\. <\/span><\/span><span class="card-body"><span class="card-title">(.*?)<\/span> <span class="card-deck">(.*?)<\/span>/g)];
		expect(cards.map((c) => c[3])).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
		for (const c of cards) {
			expect(c[1]).toBe(c[3]);
			expect(h, c[2]).toMatch(new RegExp(`<div class="band-kicker">SECTION ${c[3]}</div>\\s*<h[23] id="${c[2]}">${c[4].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h[23]>`));
			expect(h, c[2]).toContain(`>${c[5]}</div>`);
		}
	});
});
