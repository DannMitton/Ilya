import { test, expect } from '@playwright/test';
import { waitForDictionary } from './helpers';

/*
 * A POEM WITH NO TITLE IS NAMED BY ITS FIRST WORDS (beta check, 2026-12-17, item 8). The page used to head such a poem
 * "Aria or song title" while the browser's tab already gave its first words. An empty page keeps the prompt, a typed title
 * replaces the stand-in, and print still leaves the stand-in out.
 */
test('the page heads an untitled poem with its first words, on screen only', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	const heading = page.locator('.paper-page:visible .song-title');
	await expect(heading).toHaveText('Aria or song title');

	await page.locator('#intake-tab-poem').click();
	await page.locator('textarea.text-input').focus();
	await page.keyboard.type('Комнатка тесная, тихая, милая,\nТень непроглядная');
	await expect(heading).toHaveText('Комнатка тесная, тихая, милая', { timeout: 15_000 });
	await expect(heading.locator('[lang="ru"]')).toHaveCount(1);
	await expect(page).toHaveTitle(/^Комнатка тесная, тихая, милая/);

	await page.emulateMedia({ media: 'print' });
	await expect(heading.locator('.placeholder-text')).toBeHidden();
});
