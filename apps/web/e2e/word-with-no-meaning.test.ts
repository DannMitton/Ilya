/**
 * A word whose only English was a note in brackets («увоженный», "[измазать]") prints a blank row under it: no bracket, no
 * mark. Its card opens all the same, and takes the singer's own meaning.
 */
import { test, expect } from '@playwright/test';
import { openIlya, transcribe } from './helpers';

test('a word with no English leaves its row blank, and takes a meaning typed in its card', async ({ page }) => {
	await openIlya(page, { language: 'en' });
	await transcribe(page, 'увоженный');
	const word = page.locator('.paper-page [data-word-index="0-0"]').first();
	const row = word.locator('.gloss-row');
	await expect(word.locator('.ipa-row')).not.toHaveText(/^\s*$/, { timeout: 30_000 });
	await expect(row).toHaveText(/^\s*$/);

	await word.click();
	const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
	if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
	await page.locator('.dict-button').click();
	const input = page.locator('.dict-gloss-input');
	await expect(input).toHaveValue('');
	const senses = page.locator('.dict-senses').first();
	await expect(senses).toContainText('to take away', { timeout: 30_000 });
	await expect(senses).not.toContainText(/[[\]]/);

	await input.fill('smeared');
	await expect(row).toHaveText('smeared');
	await expect(row.locator('[data-sigil="own"]')).toHaveCount(1);
	// Emptied again, the row is blank, with no person left beside nothing.
	await input.fill('');
	await expect(row).toHaveText(/^\s*$/);
	await expect(row.locator('[data-sigil]')).toHaveCount(0);
});
