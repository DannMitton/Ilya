/** Dann 2026-12-28: Ilya's name in the header opens TEXT at the top of the page. On the phone, CONTROLS covers it while it is up. */
import { expect, test } from '@playwright/test';

test('a tap on the name in GUIDE opens TEXT at its top', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-guide').tap();
	const main = page.locator('.main-content');
	await expect
		.poll(async () => {
			await main.evaluate((e) => (e.scrollTop = 600));
			return main.evaluate((e) => e.scrollTop);
		})
		.toBeGreaterThan(100);
	await page.locator('.sigil').tap();
	await expect(page.locator('.main-content.tab-text')).toBeVisible();
	await expect.poll(() => main.evaluate((e) => e.scrollTop)).toBe(0);
});

test('the name cannot be tapped while CONTROLS is up', async ({ page }) => {
	await page.goto('/');
	await page.locator('.drawer-pull').tap();
	await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('.header-bar')).toHaveAttribute('inert');
});
