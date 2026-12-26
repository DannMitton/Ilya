/**
 * Lane 183 (phone, 390 by 844): a meaning in the word card is a finger's size, stays on the screen, and prints when tapped.
 */
import { test, expect } from '@playwright/test';
import { choosePage } from './phone-view';

for (const [language, words, tapped, printed, back] of [['en', 'месяц', 'moon', 'moon', 'month'], ['fr', 'месяц', 'lune', 'lune', 'mois']] as const) {
	test(`${language}: tap ${tapped}, then ${back}`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
		await page.locator('.drawer-pull').tap();
		const poem = page.locator('textarea.text-input');
		await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await poem.fill(words);
		const gloss = page.locator('.paper-container [data-word-index="0-0"] .gloss-row');
		await gloss.waitFor({ state: 'attached' });
		await page.locator('.drawer-pull').tap();
		await choosePage(page);
		await page.locator('.paper-container [data-word-index="0-0"]').tap();
		await page.locator('.dict-button').tap();
		const chips = page.locator('.dict-meaning');
		await expect(chips).toHaveCount(2, { timeout: 30_000 });
		for (const box of await chips.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))) {
			expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
			expect(box.right).toBeLessThanOrEqual(390);
		}
		await chips.filter({ hasText: tapped }).tap();
		await expect(gloss).toHaveText(printed);
		if (process.env.CARD_SHOTS) await page.screenshot({ path: `${process.env.CARD_SHOTS}/phone-${language}.png` });
		await chips.filter({ hasText: back }).tap();
		await expect(gloss).toHaveText(back);
	});
}
