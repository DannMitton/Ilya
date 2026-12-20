import { test, expect } from '@playwright/test';
import path from 'path';
import { waitForDictionary } from './helpers';

/*
 * LANE 171: PIECE's closed line names the composer in the reader's own spelling, as the title page and the page's file name do.
 * Storage keeps the English form (N.78); a language switch, with no reload, changes the line and nothing stored.
 */
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');

test('the closed PIECE line follows the language: Mussorgsky in English, Moussorgski in French', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	const line = page.locator('.group-piece .band-state-text');
	await expect(line).toContainText('Mussorgsky');
	await page.locator('.lang-pill').click();
	await expect(line).toContainText('Moussorgski');
	await expect(line).not.toContainText('Mussorgsky');
	await page.locator('.lang-pill').click();
	await expect(line).toContainText('Mussorgsky');
});
