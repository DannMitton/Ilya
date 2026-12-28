/**
 * Lane 183 (phone, 390 by 844): a meaning in the word card is a finger's size, stays on the screen, and prints when tapped.
 */
import { test, expect } from '@playwright/test';
import { choosePage } from './phone-view';

for (const [language, words, tapped, back] of [['en', 'месяц', 'moon', 'month, moon'], ['fr', 'месяц', 'lune', 'mois, lune']] as const) {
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
		await expect(chips).toHaveCount(3, { timeout: 30_000 });
		for (const box of await chips.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))) {
			expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
			expect(box.right).toBeLessThanOrEqual(390);
		}
		await chips.last().tap(); // the first chip is both meanings together
		await expect(gloss).toHaveText(tapped);
		if (process.env.CARD_SHOTS) await page.screenshot({ path: `${process.env.CARD_SHOTS}/phone-${language}.png` });
		await chips.first().tap();
		await expect(gloss).toHaveText(back);
	});
}

test('a word with no English («увоженный», "[измазать]") leaves its row blank, and takes a meaning typed in its card', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('ilya:language', 'en'));
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').tap();
	const poem = page.locator('textarea.text-input');
	await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await poem.fill('увоженный');
	const word = page.locator('.paper-container [data-word-index="0-0"]');
	await word.waitFor({ state: 'attached' });
	await page.locator('.drawer-pull').tap();
	await choosePage(page);
	await expect(word.locator('.gloss-row')).toHaveText(/^\s*$/);
	await word.tap();
	await page.locator('.dict-button').tap();
	await expect(page.locator('.dict-senses').first()).toContainText('to take away', { timeout: 30_000 });
	await page.locator('.dict-gloss-input').fill('smeared');
	await expect(word.locator('.gloss-row')).toHaveText('smeared');
});
