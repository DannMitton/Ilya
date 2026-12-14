/**
 * LANE 153: THE QUIET BAND, ON THE PHONE. The band is opaque in the desk's colour, 42 px tall when stuck (the 0.6 rem under the
 * switch the desk uses; the rest of the ruled gutter is margin), and the hairline shows only while page content is beneath it.
 * Ruled by Dann 2026-12-14 16:17 UTC.
 */
import { test, expect } from '@playwright/test';

test('phone: LEARN scrolls under an opaque band of 42 px, and the hairline shows only while it does', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	await page.locator('.main-content .reading-inner a').first().click();
	const head = page.locator('.desk-head');
	await page.evaluate(() => { document.querySelector('.main-content')!.scrollTop = 0; });
	const colours = await page.evaluate(() => ({
		head: getComputedStyle(document.querySelector('.desk-head')!).backgroundColor,
		desk: getComputedStyle(document.querySelector('.app-content')!).backgroundColor,
	}));
	expect(colours.head).toMatch(/^rgb\(/);
	expect(colours.head).toBe(colours.desk);
	await expect(head).not.toHaveClass(/covering/);
	await page.evaluate(() => { document.querySelector('.main-content')!.scrollTop = 1500; });
	await expect(head).toHaveClass(/covering/);
	const box = (await head.boundingBox())!;
	expect(Math.round(box.height)).toBe(42);
	const hit = await page.evaluate(() => {
		const pair = document.querySelector('.desk-head .pair')!.getBoundingClientRect();
		const links = document.querySelector('.desk-head .links')!.getBoundingClientRect();
		const el = document.elementFromPoint((pair.right + links.left) / 2, pair.top + pair.height / 2)!;
		return !!el.closest('.desk-head');
	});
	expect(hit).toBe(true);
});
