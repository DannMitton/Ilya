/**
 * Row 231: a note the singer entered stays when the note it followed is deleted.
 *
 * Two notes are entered in one gap, so the second hangs on the first (`correction.ts`, `applyCorrections`). Deleting the first
 * used to take the second off the page with it, and nothing said so.
 */
import { test, expect, type Page } from '@playwright/test';

const FIXTURE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';
const drawn = (page: Page) => page.locator('.score-page [data-event-id^="hand"], .score-page [data-hit^="hand"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-event-id') ?? e.getAttribute('data-hit')))]);
const press = async (page: Page, key: string) => {
	await page.keyboard.press(key);
	await page.waitForTimeout(500);
};

test('two notes entered in one gap: deleting the first leaves the second on the page', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000); // the page redraws the score once its poem is seated
	const hit = page.locator('.score-page [data-hit]').nth(12);
	await hit.scrollIntoViewIfNeeded();
	await hit.click();
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-corrections').click();
	await page.locator('.loupe [data-loupe-gap]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(800);

	await press(page, 'ArrowRight'); // the gap after the note
	await press(page, '5');
	await press(page, 'ArrowRight');
	await press(page, '4');
	const both = await drawn(page);
	expect(both).toHaveLength(2);

	await press(page, 'ArrowLeft');
	await press(page, 'ArrowLeft'); // back on the first of the two
	await press(page, 'Delete');
	expect(await drawn(page)).toEqual([both[1]]);
});
