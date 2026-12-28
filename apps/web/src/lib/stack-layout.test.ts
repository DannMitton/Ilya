/**
 * One layout for a line of verse, wherever TEXT draws it (`stack-layout.ts`). The browser half, with real heights, is
 * `e2e/stack-layout.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import VerseLine from './components/Paper/VerseLine.svelte';
import { withoutComments } from './source-files.support';
import { READING_STACK, READING_TYPE, ROW_GAP, ROW_HEIGHT, STACK_STEP, STACK_TYPE } from './stack-layout';
import type { NotationPreferences } from '@ilya/phonology';
import type { WordStackData } from './types';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const words = ['Слова', 'и', 'строки'].map((w, i) => ({ cyrillic: w, cleanWord: w, ipaDisplay: w, gloss: 'word', lineIndex: 0, wordIndex: i })) as unknown as WordStackData[];
const draw = (props: { translation?: string; showTranslations?: boolean }) => render(VerseLine, { props: { words, notationPrefs: {} as NotationPreferences, ...props } }).body.replace(/<!--.*?-->/g, '');
const row = (html: string) => html.match(/<p class="translation-row[^>]*>[^<]*<\/p>/)?.[0];

describe('the numbers have one home', () => {
	it('the stylesheet’s step is the module’s', () => {
		expect(read('../app.css')).toContain(`--stack-step: ${STACK_STEP / 16}rem;`);
		expect(ROW_HEIGHT).toBe(3 * STACK_STEP);
	});

	it('the page’s size is the scale’s reading size, and the reading view sets its size and step together', () => {
		expect(read('../app.css')).toContain('--stack-type: var(--text-3);');
		expect(read('../app.css')).toContain(`--text-3: ${STACK_TYPE / 16}rem;`);
		expect(READING_TYPE).toBe(14);
		expect(READING_STACK).toBe('--stack-type: 0.875rem; --stack-step: 1.0625rem');
		expect(read('./components/ReadingAid.svelte')).toContain('{READING_STACK}');
	});

	it('the sheet, the probe, and the reading view draw a line through VerseLine, and only the reading view sets gaps of its own', () => {
		for (const [file, ...gaps] of [
			['Paper/VerseSheet', '--row-gap: {rowGap}px'],
			['Paper/TextFitProbe', '--row-gap: 0px'],
			// Dann, 2026-12-28: 8 px inside a wrapped line, and 16 where a mark or a VERIFY box stands over a word.
			['ReadingAid', '--row-gap: var(--space-8)', '--row-gap: var(--space-16)'],
		]) {
			const source = withoutComments(read(`./components/${file}.svelte`));
			expect(source, file).toContain('<VerseLine');
			expect(source, file).toContain('$lib/stack-layout');
			expect(source, file).not.toContain('<TranslationRow');
			expect(source.match(/--row-gap:\s*[^;]*/g), file).toEqual(gaps);
		}
		expect(ROW_GAP).toBe(17);
	});
});

describe('the translation, after Castel (Dann, 2026-12-28)', () => {
	it('stands in parentheses after the words', () => {
		const html = draw({ translation: 'its words and lines' });
		expect(row(html)).toContain('>(its words and lines)</p>');
		expect(html.indexOf('translation-row')).toBeGreaterThan(html.lastIndexOf('gloss-row'));
	});

	it('a line with none has no fourth row, blank or not', () => {
		expect(row(draw({}))).toBeUndefined();
		expect(row(draw({ translation: '' }))).toBeUndefined();
	});

	it('switched off, it is the same markup and only hidden, so it keeps its space', () => {
		const on = draw({ translation: 'its words and lines' });
		const off = draw({ translation: 'its words and lines', showTranslations: false });
		expect(row(off)).toMatch(/class="translation-row[^"]* off"/);
		expect(off.replace(' off"', '"')).toBe(on);
		expect(read('./components/Paper/TranslationRow.svelte')).toMatch(/\.off \{\s*visibility: hidden;\s*\}/);
	});
});
