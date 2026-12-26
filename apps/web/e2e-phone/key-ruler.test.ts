/**
 * The key ruler on a phone (lane 201, fault 11): « Try another key » opened it under CONTROLS, which covers the
 * whole screen, and it had no button that closed it. The button stands in INPUT's KEY row since lane 195. The printed
 * key signature under CONTROLS has the same name, so the row is asked for by its place.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=phone key-ruler
 */
import { test, expect } from '@playwright/test';
import { raiseControls } from './phone-view';

const FIXTURE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';

test('Try another key lowers CONTROLS, shows the ruler, and Close puts it away', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).tap();
	await page.locator('.score-page [data-clef]').first().waitFor({ state: 'attached', timeout: 45_000 });
	await raiseControls(page);
	const row = page.locator('.receipt-key').getByRole('button', { name: 'Try another key' });
	if (!(await row.isVisible())) await page.locator('button.band-toggle', { hasText: /input/i }).tap();
	await row.tap();

	await expect(page.locator('.drawer-pull')).toHaveAttribute('aria-expanded', 'false');
	const close = page.getByRole('dialog', { name: 'Try another key' }).getByRole('button', { name: 'Close', exact: true });
	await expect(close).toBeInViewport();
	await expect(page.locator('.loupe')).toHaveCount(0); // the tap that lowered CONTROLS is not a tap on the page under it
	const box = (await close.boundingBox())!;
	expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
	await close.tap();
	await expect(close).toHaveCount(0);
	await expect(page.locator('.loupe')).toHaveCount(0);
});
