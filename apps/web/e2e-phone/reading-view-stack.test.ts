import { test, expect } from '@playwright/test';
import { ACCENTED, FRAMED, frameClearsTranslation } from '../e2e/frame-over-translation';
import { READING_TYPE } from '../src/lib/stack-layout';

/** The reading view draws the page's stack at its own size (`stack-layout.ts`): one size, even steps, in English and French. */
for (const language of ['en', 'fr']) {
	test(`${language}: the reading view's stack is one size, on even steps`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		const poem = page.locator('textarea.text-input');
		await page.locator('.drawer-pull').tap({ timeout: 45_000 });
		await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await poem.fill('Слова и строки\nТак грустно');
		await page.locator('.drawer-pull').tap();
		await expect(page.locator('.reading-aid .word-stack').first()).toBeVisible();
		await page.evaluate(() => document.fonts.ready);

		const drawn = await page.locator('.reading-aid').evaluate((aid) => {
			const baseline = (e: Element) => {
				const mark = document.createElement('span');
				mark.style.cssText = 'display:inline-block;width:0;height:0';
				e.prepend(mark);
				const y = mark.getBoundingClientRect().bottom;
				mark.remove();
				return y;
			};
			const type = [...aid.querySelector('.word-stack')!.querySelectorAll('.ipa-row, .cyrillic-row, .gloss-row')];
			const by = Object.fromEntries(['ipa-row', 'cyrillic-row', 'gloss-row'].map((c) => [c, baseline(type.find((e) => e.classList.contains(c))!)]));
			const lines = [...aid.querySelectorAll('.aid-line')].map((e) => e.getBoundingClientRect());
			return { sizes: type.map((e) => getComputedStyle(e).fontSize), steps: [by['cyrillic-row'] - by['ipa-row'], by['gloss-row'] - by['cyrillic-row']], gap: lines[1].top - lines[0].bottom };
		});
		expect(drawn.sizes).toEqual(Array(3).fill(`${READING_TYPE}px`));
		expect(Math.abs(drawn.steps[0] - drawn.steps[1])).toBeLessThan(0.5);
		expect(drawn.gap).toBeCloseTo(24, 1); // Dann, 2026-12-28: 24 between lines, 8 inside a wrapped one
	});
}

for (const [language, text, key, what] of [
	['en', FRAMED, '7-1', 'a VERIFY word'],
	['fr', FRAMED, '7-1', 'a VERIFY word'],
	['fr', ACCENTED, '0-0', 'a word over an accented capital'],
] as const) {
	test(`${language}: the frame of a tapped word stays clear of the translation in the reading view, ${what}`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		const poem = page.locator('textarea.text-input');
		await page.locator('.drawer-pull').tap({ timeout: 45_000 });
		await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await poem.fill(text);
		await page.locator('.drawer-pull').tap();
		const word = page.locator(`.reading-aid [data-word-index="${key}"]`);
		await expect(page.locator('.reading-aid .translation-row').last()).toContainText('(', { timeout: 20_000 });
		await word.tap();
		await expect(word).toHaveClass(/selected/);
		await frameClearsTranslation(word);
	});
}
