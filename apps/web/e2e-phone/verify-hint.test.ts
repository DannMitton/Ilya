/**
 * The "verify" hint on a phone's word card (row 59; wording ruled by Dann, 2026-12-25 05:13 UTC): it wraps inside the card, clear of
 * the stress circles that it names. WHEN IT FAILS: the hint runs off the screen, or covers a circle.
 */
import { test, expect } from '@playwright/test';
import { choosePage } from './phone-view';

for (const [language, start] of [['en', 'Ilya can’t tell which syllable'], ['fr', 'Ilya ne peut pas déterminer']] as const) {
	test(`${language}: the hint fits the card`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
		await page.locator('.drawer-pull').tap();
		const poem = page.locator('textarea.text-input');
		await expect(poem).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await poem.fill('бурлакота');
		await page.locator('.paper-container [data-word-index="0-0"]').waitFor({ state: 'attached' });
		await page.locator('.drawer-pull').tap();
		await choosePage(page);
		await page.locator('.paper-container [data-word-index="0-0"]').tap();
		const hint = page.getByText(start);
		await hint.scrollIntoViewIfNeeded();
		await expect(hint).toBeVisible();
		const box = (await hint.boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(390);
		for (const circle of await page.locator('.stress-circle').all()) {
			const c = (await circle.boundingBox())!;
			expect(c.y + c.height <= box.y || c.y >= box.y + box.height).toBe(true);
		}
		if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/verify-phone-${language}.png` });
	});
}
