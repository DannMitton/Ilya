import { test, expect } from '@playwright/test';
import { waitForDictionary } from './helpers';

/*
 * LANE 171: the TEMPO receipt in INPUT sets its beat note in Finale Maestro. The face was registered only by MELODY, the Loupe, and VOICE,
 * so a browser without the font installed drew "□□ = 60–72" until MELODY was opened (desk's Safari check on N.325). The assertion reads the
 * document's font set, not the pixels: a Mac with Finale installed passes by eye either way.
 */
const TCHAIKOVSKY = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';

const registered = (page: import('@playwright/test').Page) =>
	page.evaluate(() => [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === 'Finale Maestro' && f.status === 'loaded'));

test('the TEMPO receipt registers Finale Maestro without a visit to MELODY', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	expect(await registered(page)).toBe(false); // nothing on the bare app loads it
	await page.locator('input.hidden-input').setInputFiles(TCHAIKOVSKY);
	await expect(page.locator('.receipt-tempo')).toBeVisible({ timeout: 30_000 });
	await expect.poll(() => registered(page), { timeout: 15_000 }).toBe(true);
	// Still on TEXT: MELODY was never opened.
	await expect(page.getByRole('tab', { name: 'TEXT' })).toHaveAttribute('aria-selected', 'true');
});
