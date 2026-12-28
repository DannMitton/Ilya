import { test, expect, type Page } from '@playwright/test';
import path from 'path';

/*
 * The closed PIECE line on a phone never cuts a composer's dates in half: they show whole, or not at all. The French
 * « Piotr Tchaïkovski (1840–1893) » beside a title used to end in « (1… ».
 */
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml');

/** How much of the dates shows: their box against the line's own. */
const datesShown = (page: Page) =>
	page.locator('.group-piece .band-state-text').evaluate((line) => {
		const box = line.getBoundingClientRect();
		const dates = line.querySelector('.band-state-dates')!.getBoundingClientRect();
		if (dates.top >= box.bottom - 1) return 'none';
		return dates.right <= box.right + 0.5 && dates.bottom <= box.bottom + 1 ? 'whole' : 'cut';
	});

test('the dates in the closed PIECE line show whole or not at all, at every phone width', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('ilya:welcomeSeen', '1');
		localStorage.setItem('ilya:language', 'fr');
	});
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	const line = page.locator('.group-piece .band-state-text');
	await expect(line).toHaveText(/Piotr Tchaïkovski \(1840–1893\)$/, { timeout: 20_000 });
	const seen = new Set<string>();
	for (let width = 320; width <= 560; width += 12) {
		await page.setViewportSize({ width, height: 844 });
		await page.waitForTimeout(100);
		seen.add(await datesShown(page));
	}
	expect([...seen].sort()).toEqual(['none', 'whole']);
});
