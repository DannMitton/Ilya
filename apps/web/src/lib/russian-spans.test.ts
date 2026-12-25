/**
 * Lane 192: Russian words carry `lang="ru"` (WCAG 3.1.2). The cutter, the preprocessor's walk over Svelte markup, and
 * its result on the GUIDE and LEARN as they render: no Cyrillic letter is left outside a Russian span in either language.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { markRussian, splitRussian } from './russian-spans.js';
import LearnContent from './components/Reading/LearnContent.svelte';
import GuideContent from './components/Reading/GuideContent.svelte';

const RU = (s: string) => `<span lang="ru">${s}</span>`;

describe('splitRussian', () => {
	it('keeps a phrase whole, with its stress marks, and joins back to the text', () => {
		const text = 'Open «Я по́мню, чудное» now';
		expect(splitRussian(text).filter((r) => r.ru).map((r) => r.text)).toEqual(['Я по́мню, чудное']);
		expect(splitRussian(text).map((r) => r.text).join('')).toBe(text);
	});
	it('leaves a text with no Russian as one run', () => {
		expect(splitRussian('TEXT')).toEqual([{ text: 'TEXT', ru: false }]);
	});
});

describe('markRussian', () => {
	it('wraps a letter and a word, and leaves brackets, IPA, and entities outside', () => {
		expect(markRussian('<p>⟨о⟩&nbsp;: мать <code>[mɑtʲ]</code></p>')).toBe(`<p>⟨${RU('о')}⟩&nbsp;: ${RU('мать')} <code>[mɑtʲ]</code></p>`);
	});
	it('leaves attributes, expressions, comments, scripts, SVG, and marked words alone', () => {
		for (const s of [
			'<img alt="буква а" />',
			'{#if letter === "я"}{t("ё", `${"ю"}`)}{/if}',
			'<!-- буква -->',
			'<script lang="ts">const a = "ё > е";</script>',
			'<svg><text>да</text></svg>',
			'<em lang="ru">да <b>нет</b></em>',
			'<Glyph letter={"А"} on={() => a > "б"} />',
		]) expect(markRussian(s)).toBe(s);
	});
	it('goes on after what it skips', () => {
		expect(markRussian('<b lang="ru">да</b> нет')).toBe(`<b lang="ru">да</b> ${RU('нет')}`);
		expect(markRussian("{#if x}don't{/if} да")).toBe(`{#if x}don't{/if} ${RU('да')}`);
	});
});

describe.each(['en', 'fr'] as const)('the GUIDE and LEARN in %s', (language) => {
	it.each([['LEARN', LearnContent], ['GUIDE', GuideContent]] as const)('%s leaves no Russian unmarked', (_name, C) => {
		const html = render(C, { props: { language } }).body;
		const rest = html
			.replace(/<!--.*?-->/gs, '')
			.replace(/<svg.*?<\/svg>/gs, '')
			.replace(/<(\w+)[^>]*\slang="ru"[^>]*>.*?<\/\1>/gs, '')
			.replace(/<[^>]*>/g, '');
		expect(html).toContain('<span lang="ru">');
		expect(rest.match(/.{0,20}[\u0400-\u04FF].{0,20}/g) ?? []).toEqual([]);
	});
});
