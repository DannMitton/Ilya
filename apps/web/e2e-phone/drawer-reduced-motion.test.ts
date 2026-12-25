import { expect, test } from '@playwright/test';

/** A reader who asks for no motion gets CONTROLS at once (found 2026-12-25: the phone's `!important` slide outranked the rule that stops it). */
test('CONTROLS does not slide when reduced motion is asked for', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const drawer = page.locator('.drawer');
	await expect(page.locator('.drawer-pull')).toBeVisible();
	expect(await drawer.evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(/^0s(, 0s)*$/);
});
