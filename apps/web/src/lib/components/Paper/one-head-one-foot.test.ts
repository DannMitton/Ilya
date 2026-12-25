/**
 * one-head-one-foot.test.ts: a guard on QUEUE row 64 (Dann 2026-10-11 03:22 to
 * 03:24, `OPEN.md` "ONE FOOTER FOR ALL THREE TABS").
 *
 * Text, Markup, and Insights draw one running head and one footer, so a loose
 * printed sheet names its piece and its tab. The day a tab draws its own head or
 * foot again, the three drift apart without a test noticing, as they had before
 * this row: Insights drew both itself, and Markup's head named the title alone.
 * The first page of each document and Text's later pages are drawn and looked at.
 * MELODY and INSIGHTS draw a page 2 only once a browser has loaded the notation font
 * and measured the page, so those two are read from the source; the pictures in
 * `docs/sessions/head-foot-shots/` and `e2e/insights-page.test.ts` hold their render.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { formatRunningHeader } from '$lib/page-config';
import { t } from '$lib/i18n';
import { firstPages, laterTextPage } from './draw-page.support';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const markup = read('../../melody/MarkupPane.svelte');
const insights = read('../../insights/InsightsPane.svelte');

describe('one running head for all three tabs', () => {
	it('names the tab on every page from page 2 on', () => {
		for (const language of ['en', 'fr'] as const) {
			const page = laterTextPage(language, 'RUNNING HEAD');
			expect(page).toContain('<span class="header-text">RUNNING HEAD</span>');
			expect(page).toContain(`<span class="header-text header-tab">${t('paper.headerLyrics', language)}</span>`);
		}
		expect(markup).toMatch(/<RunningHeader headerText=\{runningHeader\} \{tabName\} accent="var\(--lavender\)"/);
		expect(markup).toContain("const tabName = $derived(T('tab.markedScore'));");
		// Insights draws its pages in one loop since QUEUE row 66, so one call serves every page from 2 on.
		expect(insights).toMatch(/<RunningHeader headerText=\{runningHeader\} tabName=\{T\('tab\.insights'\)\}/);
	});

	it('names the tab on page 1, alone', () => {
		const TABS = { TEXT: ['paper.headerLyrics', '--sage-ink'], MELODY: ['tab.markedScore', '--lavender-ink'], INSIGHTS: ['tab.insights', '--rose-ink'] } as const;
		for (const [name, [key, ink]] of Object.entries(TABS)) {
			for (const language of ['en', 'fr'] as const) {
				const page = firstPages[name as keyof typeof firstPages](language);
				expect(page.match(/<p class="tab-mark"[^>]*>[^<]*<\/p>/g), name).toEqual([`<p class="tab-mark" style="--tab-ink: var(${ink}); right: 96px;">${t(key, language)}</p>`]);
				expect(page, name).not.toContain('running-header');
			}
		}
	});

	it('prints the piece as Text does, composer and poet before the title', () => {
		expect(markup).toContain("formatRunningHeader(composer, scoreTitle ?? '', poet, language)");
		expect(insights).toContain("formatRunningHeader(composer, scoreTitle ?? '', poet, language)");
		expect(formatRunningHeader('Modest Mussorgsky', 'Without Sun, no. 1', 'Arseny Golenishchev-Kutuzov')).toBe(
			'MUSSORGSKY | GOLENISHCHEV-KUTUZOV | WITHOUT SUN, NO. 1',
		);
		// Lane 171: the French page prints the French spelling, as its title page does.
		expect(formatRunningHeader('Pyotr Tchaikovsky (1840–1893)', 'Серенада Дон-Жуана', '', 'fr')).toBe(
			'TCHAÏKOVSKI | СЕРЕНАДА ДОН-ЖУАНА',
		);
		expect(formatRunningHeader('Pyotr Tchaikovsky (1840–1893)', 'Серенада Дон-Жуана', '', 'en')).toBe(
			'TCHAIKOVSKY | СЕРЕНАДА ДОН-ЖУАНА',
		);
	});

	it('keeps the identity line out of Insights’ running head', () => {
		expect(insights).not.toMatch(/runningHeader = \$derived\([^;]*identityLine/);
	});
});

describe('one footer for all three tabs', () => {
	it('Insights draws PageFooter, its line in rose; its notes are endnotes, not above the line (QUEUE row 79)', () => {
		const page = firstPages.INSIGHTS('en');
		expect(page.match(/<footer class="page-footer/g)).toHaveLength(1);
		expect(page).toContain('--footer-accent: var(--rose);');
		expect(insights).not.toContain('{#snippet apparatus()}');
		expect(insights).toContain('notesBlock(methodLine');
		expect(insights).not.toContain('class="insights-foot"');
	});

	it('Insights still measures its footer, and since lane 80 it is the drawn footer of page 1, as MELODY measures it', () => {
		// Row 66 measured a probe footer; every footer has been the same since row 79, and a probe with no legend measured what page 1 draws, so the probe is gone.
		expect(insights).not.toContain('footProbe');
		expect(insights).toContain('onheightchange={n === 0 ? (h) => (footHeight = h) : undefined}');
	});
});
