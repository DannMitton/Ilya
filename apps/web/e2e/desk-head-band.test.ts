/**
 * LANE 153: THE QUIET BAND. The switch above the page (TEXT, MELODY, INSIGHTS, LEARN, GUIDE) is sticky, and until this lane
 * its fill was `inherit` from a parent that N.108 made transparent, so every page scrolled visibly through it. Ruled by Dann
 * 2026-12-14 16:17 UTC (option 1 of `docs/sessions/proposal-view-switch-overprint_r1_2026-12-14.md`): the band is painted
 * in the desk's own colour, and a hairline shows only while page content is beneath it.
 */
import { test, expect, type Page } from '@playwright/test';
import { showTab } from './helpers';

const fill = (page: Page) =>
	page.evaluate(() => {
		const head = document.querySelector('.desk-head')!;
		const desk = getComputedStyle(document.querySelector('.app-content')!).backgroundColor;
		return { head: getComputedStyle(head).backgroundColor, desk };
	});

for (const tab of ['text', 'learn', 'guide'] as const) {
	test(`desk: on ${tab.toUpperCase()} the band is opaque and is the desk's own colour`, async ({ page }) => {
		await page.goto('/');
		await showTab(page, tab);
		await expect.poll(async () => (await fill(page)).head).not.toMatch(/^rgba\(.*,\s*0\)$|transparent/);
		const { head, desk } = await fill(page);
		expect(head).toMatch(/^rgb\(/); // `rgb(...)`, never `rgba(...)`: alpha 1
		expect(head).toBe(desk);
	});
}

test('desk: LEARN text scrolls under the band, not through it, and the hairline shows only while it does', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	await page.locator('.main-content .reading-inner a').first().click();
	const head = page.locator('.desk-head');
	// The LEARN link scrolls the page a little after the click; let that settle (two reads 300 ms apart agree) before going to the top.
	await expect
		.poll(async () => {
			const a = await page.evaluate(() => document.querySelector('.main-content')!.scrollTop);
			await page.waitForTimeout(300);
			return a === (await page.evaluate(() => document.querySelector('.main-content')!.scrollTop));
		})
		.toBe(true);
	await expect
		.poll(async () => {
			await page.evaluate(() => { document.querySelector('.main-content')!.scrollTop = 0; });
			return (await head.getAttribute('class')) ?? '';
		})
		.not.toMatch(/covering/);
	// Scroll inside the poll: on a cold first load the LEARN screen can still be settling (and resetting its scroll) after the click.
	await expect
		.poll(async () => {
			await page.evaluate(() => { document.querySelector('.main-content')!.scrollTop = 1200; });
			return (await head.getAttribute('class')) ?? '';
		})
		.toMatch(/covering/);
	// The space between the pair and the links belongs to the band: a tap there reaches the band, not the text beneath it.
	const hit = await page.evaluate(() => {
		const pair = document.querySelector('.desk-head .pair')!.getBoundingClientRect();
		const links = document.querySelector('.desk-head .links')!.getBoundingClientRect();
		const el = document.elementFromPoint((pair.right + links.left) / 2, pair.top + pair.height / 2)!;
		return !!el.closest('.desk-head');
	});
	expect(hit).toBe(true);
	// The band and its line reach the page area's edges without widening it: no sideways scroll.
	expect(await page.evaluate(() => { const m = document.querySelector('.main-content')!; return m.scrollWidth - m.clientWidth; })).toBe(0);
	await expect
		.poll(async () => {
			await page.evaluate(() => { document.querySelector('.main-content')!.scrollTop = 0; });
			return (await head.getAttribute('class')) ?? '';
		})
		.not.toMatch(/covering/);
});
