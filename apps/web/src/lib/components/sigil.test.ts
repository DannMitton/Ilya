/**
 * N.202 (D2): the sigil is [Ilya] and nothing else, in the app bar and at the head of a page. "The sigil" is
 * Dann's word for that device (2026-11-15 13:31, `docs/memory/PRODUCT.md`, item 2). `apps/web` runs vitest with no DOM,
 * so the components are read as source, as `footer-credit.test.ts` reads its own.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { filesUnder, SRC } from '../source-files.support';
import HeaderBar from './HeaderBar.svelte';
import { html } from './Paper/draw-page.support';
import TitleHeader from './Paper/TitleHeader.svelte';

const VERSION_PATTERN = /(?<![A-Za-z0-9])20\d\d[a-z](?![A-Za-z0-9])/;

describe('the sigil carries the name alone', () => {
	it('holds no version in the app bar: the label is "Ilya", and the markup has no year and letter', () => {
		const src = html(HeaderBar, { language: 'en', activeTab: 'text', onlanguagechange: () => {} });
		expect(src).toContain('<div class="sigil" role="img" aria-label="Ilya">'); // lane 172: role="img", so the name is read, not "[ Ilya ]"
		expect(src).not.toMatch(VERSION_PATTERN);
		expect(src).not.toContain('sigil-version');
	});

	it('holds no version at the head of a page, and the page takes no version colour', () => {
		const src = html(TitleHeader, { title: 'Песня', composer: '', poet: '', translator: '', opus: '', language: 'en' });
		expect(src).not.toMatch(VERSION_PATTERN);
		expect(src).not.toContain('logo-version');
		expect(src).toContain('<span class="logo-name">Ilya</span><span class="logo-bracket">]</span></div>');
	});

	it('names a version-colour prop nowhere under apps/web/src', () => {
		// The needle is built in two parts so this file does not hold it whole.
		const needle = 'version' + 'Accent';
		const hits = filesUnder(SRC)
			.filter((f) => /\.(ts|js|svelte|css|html)$/.test(f))
			.filter((f) => readFileSync(f, 'utf8').includes(needle));
		expect(hits.map((f) => f.replace(SRC + '/', ''))).toEqual([]);
	});
});
