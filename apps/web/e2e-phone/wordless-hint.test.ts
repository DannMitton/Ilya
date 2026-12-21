/**
 * Lane 180 (2026-12-21): after a score read with no words, MELODY shows the next step at phone width (390 px). The hint sits
 * inside the screen, clear of CONTROLS' pull, and its Open POEM button opens CONTROLS on POEM.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=phone wordless-hint
 */
import { test, expect } from '@playwright/test';

const FIXTURE = 'src/lib/omr/fixtures/tch-1.musicxml';

test('a score with no words: the hint fits the phone, clear of CONTROLS, and opens POEM', async ({ page }) => {
	test.setTimeout(120_000);
	await page.addInitScript(() => localStorage.setItem('ilya:language', 'en'));
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	const hint = page.locator('[data-wordless-hint]');
	await expect(hint).toBeVisible({ timeout: 30_000 });
	await page.waitForTimeout(1_000);
	const box = (await hint.boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(0);
	expect(box.x + box.width).toBeLessThanOrEqual(390);
	expect(box.y + box.height).toBeLessThanOrEqual(844);
	const pull = page.locator('.drawer-pull');
	if (await pull.isVisible()) {
		const p = (await pull.boundingBox())!;
		const overlaps = !(box.y + box.height <= p.y || p.y + p.height <= box.y || box.x + box.width <= p.x || p.x + p.width <= box.x);
		expect(overlaps).toBe(false);
	}
	await page.screenshot({ path: test.info().outputPath('wordless-hint-phone.png') });
	await hint.getByRole('button', { name: 'Open POEM' }).tap();
	await expect(page.locator('#intake-tab-poem')).toHaveAttribute('aria-selected', 'true');
	await expect(page.locator('#intake-tab-poem')).toBeInViewport();
});
