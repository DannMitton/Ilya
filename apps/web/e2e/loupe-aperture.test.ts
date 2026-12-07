/**
 * Lane A step 6 on the desk: a drag inside the aperture pans the page and never closes the Loupe; the hand-built handle stretches it.
 * The scan is synthetic (`loupe-aperture-rig.ts`). The phone project runs the same on touch, in `e2e-phone/loupe-aperture.test.ts`.
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium loupe-aperture
 */
import { test, expect, type Page } from '@playwright/test';
import { FIXTURE, attachSyntheticScan } from './loupe-aperture-rig';

async function raise(page: Page, withExtents = true, firstBar = 1) {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().click();
	const hit = page.locator('.score-page [data-hit]').first();
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-header').waitFor();
	// The synthetic scan goes in after the page has attached its own; the Loupe is raised again so the strip meets it.
	await attachSyntheticScan(page, withExtents, firstBar);
	await page.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(page.locator('.loupe')).toHaveCount(0);
	await hit.click();
	await page.locator('.loupe .loupe-header').waitFor();
	await page.locator('.print .strip img').waitFor();
	await page.waitForTimeout(600); // the card's 180 ms rise has ended
}

/** The page's top-left corner inside the window: the image's box less the window's. */
const offset = async (page: Page) => {
	const img = (await page.locator('.print .strip img').boundingBox())!;
	const win = (await page.locator('.print .strip').boundingBox())!;
	return { x: img.x - win.x, y: img.y - win.y };
};

test.describe('the Loupe aperture on the desk', () => {
	test.setTimeout(120_000);

	test('a bar before every kept system opens on the first one, unmarked, with the line that says it could not be placed (step 4 row 3)', async ({ page }) => {
		await raise(page, true, 100);
		await expect(page.locator('.print .strip img')).toHaveCount(1);
		await expect(page.locator('.print .strip .wash')).toHaveCount(0);
		await expect(page.locator('.print .unplaced')).toHaveText('Ilya could not place this bar on the print.');
	});

	test('tapping the bar line puts the print back where it opened, after she has dragged away (step 4)', async ({ page }) => {
		await raise(page);
		const strip = (await page.locator('.print .strip').boundingBox())!;
		const opened = await offset(page);
		const from = { x: strip.x + strip.width / 2, y: strip.y + strip.height / 2 };
		await page.mouse.move(from.x, from.y);
		await page.mouse.down();
		await page.mouse.move(from.x - 150, from.y - 60, { steps: 6 });
		await page.mouse.up();
		const away = await offset(page);
		expect(Math.round(opened.x - away.x)).toBe(150);
		await page.locator('.loupe-tag .again').click();
		const back = await offset(page);
		expect(Math.round(back.x)).toBe(Math.round(opened.x));
		expect(Math.round(back.y)).toBe(Math.round(opened.y));
	});

	test('the arrows are there on a Loupe opened by tapping, a bar the banner does not list, and step to the adjacent bars (step 8)', async ({ page }) => {
		await raise(page);
		const prev = page.getByRole('button', { name: 'Previous bar', exact: true });
		const next = page.getByRole('button', { name: 'Next bar', exact: true });
		await expect(prev).toBeVisible();
		await expect(next).toBeVisible();
		const tag = (await page.locator('.loupe-tag').innerText()).match(/\d+/)![0];
		const held = Number(tag);
		await expect(next).toBeEnabled();
		await next.click();
		await expect(prev).toBeEnabled();
		await prev.click();
		expect(await page.evaluate(() => (window as unknown as { __opened: number[] }).__opened)).toEqual([held + 1, held - 1]);
	});

	test('a soft wash marks the notes of a bar whose extent was kept, and none marks a bar with no extent of its own (step 7)', async ({ page }) => {
		await raise(page);
		const wash = page.locator('.print .strip .wash');
		await expect(wash).toHaveCount(1);
		// No hard edge: the wash is a gradient that is transparent at both of its ends.
		const bg = await wash.evaluate((el) => getComputedStyle(el).backgroundImage);
		expect(bg).toContain('linear-gradient');
		expect(bg).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
		await raise(page, false);
		await expect(page.locator('.print .strip .wash')).toHaveCount(0);
	});

	test('a click-drag inside it pans the page in both axes and the Loupe stays open', async ({ page }) => {
		await raise(page);
		const strip = (await page.locator('.print .strip').boundingBox())!;
		const before = await offset(page);
		const from = { x: strip.x + strip.width / 2, y: strip.y + strip.height / 2 };
		await page.mouse.move(from.x, from.y);
		await page.mouse.down();
		await page.mouse.move(from.x - 90, from.y - 40, { steps: 8 });
		await page.mouse.up();
		const after = await offset(page);
		expect(Math.round(before.x - after.x)).toBe(90);
		expect(Math.round(before.y - after.y)).toBeGreaterThan(0);
		await expect(page.locator('.loupe')).toHaveCount(1);
	});

	test('the handle stretches the window, and the height holds when she steps to another note', async ({ page }) => {
		await raise(page);
		const h0 = (await page.locator('.print .strip').boundingBox())!.height;
		const grip = (await page.locator('.print .handle').boundingBox())!;
		const at = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };
		await page.mouse.move(at.x, at.y);
		await page.mouse.down();
		await page.mouse.move(at.x, at.y + 56, { steps: 8 });
		await page.mouse.up();
		const h1 = (await page.locator('.print .strip').boundingBox())!.height;
		expect(Math.round(h1 - h0)).toBe(56);
		await expect(page.locator('.loupe')).toHaveCount(1);
		await page.keyboard.press('ArrowRight');
		await page.waitForTimeout(600);
		expect(Math.round((await page.locator('.print .strip').boundingBox())!.height)).toBe(Math.round(h1));
	});
});
