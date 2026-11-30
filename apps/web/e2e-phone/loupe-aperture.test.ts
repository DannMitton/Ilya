/**
 * Lane A step 6 at phone width, on real touch events (CDP `Input.dispatchTouchEvent`, so `touch-action` and the swipe that dismisses the Loupe
 * are both live): a finger dragged down 90 px inside the aperture pans the page and does NOT close the Loupe, and the hand-built handle
 * stretches the window. This is Chromium's emulation, so it cannot show WebKit's behaviour (`brief-code-loupe-aperture-lane-a_r2`, the test
 * harness); the scan is synthetic (`e2e/loupe-aperture-rig.ts`).
 *
 *     pnpm --filter @ilya/web exec playwright test --project=phone loupe-aperture
 */
import { test, expect, type CDPSession, type Page } from '@playwright/test';
import { FIXTURE, attachSyntheticScan } from '../e2e/loupe-aperture-rig';

async function raise(page: Page) {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).tap();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().tap();
	const hit = page.locator('.score-page [data-hit]').first();
	await hit.scrollIntoViewIfNeeded();
	await hit.tap();
	await page.locator('.loupe .loupe-header').waitFor();
	await attachSyntheticScan(page);
	await page.getByRole('button', { name: 'Close', exact: true }).tap();
	await expect(page.locator('.loupe')).toHaveCount(0);
	await hit.tap();
	await page.locator('.loupe .loupe-header').waitFor();
	await page.locator('.print .strip img').waitFor();
	await page.waitForTimeout(600);
}

/** One finger down at `from`, dragged to `to` in `steps`, and up: real touch, so the page's own pointer logic and the browser's `touch-action` both run. */
async function drag(cdp: CDPSession, from: { x: number; y: number }, to: { x: number; y: number }, steps = 10): Promise<void> {
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
	for (let i = 1; i <= steps; i++) {
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps }] });
	}
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const offset = async (page: Page) => {
	const img = (await page.locator('.print .strip img').boundingBox())!;
	const win = (await page.locator('.print .strip').boundingBox())!;
	return { x: img.x - win.x, y: img.y - win.y };
};

test.describe('the Loupe aperture on a phone', () => {
	test.setTimeout(120_000);

	test('a finger dragged down inside it pans the page and never closes the Loupe', async ({ page }) => {
		await raise(page);
		const cdp = await page.context().newCDPSession(page);
		const win = (await page.locator('.print .strip').boundingBox())!;
		const before = await offset(page);
		const from = { x: win.x + win.width / 2, y: win.y + 20 };
		await drag(cdp, from, { x: from.x - 40, y: from.y + 90 });
		await page.waitForTimeout(300);
		await expect(page.locator('.loupe')).toHaveCount(1);
		const after = await offset(page);
		// Pulled down 90 px, the page sits further down in the window than before (it was opened at the top of the ink, so it may already be at its edge: it moved or held at the edge, never closed).
		expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeGreaterThan(0);
	});

	test('the handle stretches the window under a finger, and the Loupe stays open', async ({ page }) => {
		await raise(page);
		const cdp = await page.context().newCDPSession(page);
		const h0 = (await page.locator('.print .strip').boundingBox())!.height;
		const grip = (await page.locator('.print .handle').boundingBox())!;
		const at = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };
		await drag(cdp, at, { x: at.x, y: at.y + 90 });
		await page.waitForTimeout(300);
		await expect(page.locator('.loupe')).toHaveCount(1);
		const h1 = (await page.locator('.print .strip').boundingBox())!.height;
		expect(Math.round(h1 - h0)).toBe(90);
	});
});
