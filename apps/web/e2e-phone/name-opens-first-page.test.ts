/** Dann 2026-12-28: Ilya's name in the header opens the first page. On the phone, CONTROLS covers it while it is up. */
import { expect, test } from '@playwright/test';

test('a tap on the name in GUIDE opens the first page, and its three ways fit the screen', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-guide').tap();
	await page.locator('.sigil').tap();
	const ways = page.getByRole('dialog').locator('.way');
	await expect(ways).toHaveCount(3);
	for (const way of await ways.all()) await expect(way).toBeInViewport({ ratio: 1 });
	await ways.first().tap();
	await expect(page.locator('.main-content.tab-text')).toBeVisible();
	await expect(page.locator('#intake-view-panel')).toBeFocused();
});

test('the name cannot be tapped while CONTROLS is up', async ({ page }) => {
	await page.goto('/');
	await page.locator('.drawer-pull').tap();
	await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'true');
	await expect(page.locator('.header-bar')).toHaveAttribute('inert');
});
