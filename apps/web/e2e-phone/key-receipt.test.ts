/**
 * THE KEY ROW AND THE KEY SIGNATURE'S TAP AT PHONE WIDTH (N.94; QUEUE 223: the ruler opened from the drawer must not open over it).
 */
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const ruler = (page: Page) => page.locator('[data-transposition-ribbon]');

async function load(page: Page, fifths = 2) {
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	const xml = readFileSync(FIXTURE, 'utf8').replace('<fifths>2</fifths>', `<fifths>${fifths}</fifths>`);
	await page.locator('input[type="file"].hidden-input').setInputFiles({ name: 'sunless.musicxml', mimeType: 'application/xml', buffer: Buffer.from(xml) });
	await expect(page.locator('.receipt-score')).toBeAttached({ timeout: 20_000 });
	await page.waitForTimeout(1_000);
}

for (const tab of ['#tab-text', '#tab-markup'] as const) {
	test(`the row, from ${tab}, lowers the drawer and shows MELODY over the docked ruler`, async ({ page }) => {
		await load(page);
		await page.locator(tab).tap();
		await page.waitForTimeout(600);
		await page.locator('.drawer-pull').tap();
		await page.waitForTimeout(700);
		await page.locator('.receipt-key .receipt-btn').tap();
		await expect(ruler(page)).toBeVisible({ timeout: 15_000 });
		await page.waitForTimeout(900);
		await expect(page.locator('#tab-markup')).toHaveAttribute('aria-selected', 'true');
		await expect(ruler(page)).toBeVisible();
		// The page, and not the drawer, is what stands under a finger in the middle of the screen.
		expect(await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight * 0.45)?.closest('.main-content'))).toBe(true);
	});
}

for (const fifths of [1, 2, -4]) {
	test(`the clef, the key signature (${fifths}), and the time signature each keep their own middle`, async ({ page }) => {
		await load(page, fifths);
		await page.locator('#tab-markup').tap();
		await expect(page.locator('[data-key-hit]')).toHaveCount(1, { timeout: 20_000 });
		await page.waitForTimeout(800);
		const own = await page.evaluate(() =>
			(
				[
					['[data-clef-hit]', '.score-page [data-clef]'],
					['[data-key-hit]', '[data-key-hit]'],
					['[data-ts-hit]', '.score-page [data-meter]'],
				] as const
			).map(([hit, mark]) => {
				const m = document.querySelector(mark)!.getBoundingClientRect();
				const el = document.querySelector(hit)!;
				const y = m.top + m.height / 2;
				let n = 0;
				for (let x = 0.5; x < innerWidth; x++) if (document.elementFromPoint(x, y) === el) n++;
				return { middle: document.elementFromPoint(m.left + m.width / 2, y) === el, n };
			}),
		);
		for (const o of own) {
			expect(o.middle).toBe(true);
			expect(o.n).toBeGreaterThanOrEqual(9);
		}
		await page.locator('[data-key-hit]').tap();
		await expect(ruler(page)).toBeVisible({ timeout: 15_000 });
	});
}

for (const language of ['en', 'fr'] as const) {
	for (const width of [390, 360, 320]) {
		test(`every row of INPUT stays inside the drawer, and no figure in it is cut (${language}, ${width} px)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });
			if (language === 'fr') await page.addInitScript(() => localStorage.setItem('ilya:language', 'fr'));
			await load(page);
			await page.locator('.drawer-pull').tap();
			await expect(page.locator('.receipt-poem')).toBeVisible();
			await page.waitForTimeout(700);
			expect(await page.locator('html').getAttribute('lang')).toBe(language);
			const wrong = await page.evaluate(() =>
				[...document.querySelectorAll('.intake-receipt')].flatMap((row) => {
					const edge = row.getBoundingClientRect().right + 0.5;
					return [...row.querySelectorAll('*')]
						// The file name alone may end in an ellipsis: its title holds all of it.
						.filter((e) => e.getBoundingClientRect().right > edge || (!e.closest('.receipt-score') && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1))
						.map((e) => `${row.className}: ${e.textContent?.trim()}`);
				}),
			);
			expect(wrong).toEqual([]);
		});
	}
}
