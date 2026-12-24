/**
 * Lane 186: «Все та же ль» reads всё, "still", on the page, and the ⟨ё⟩ on the letter row switches it to все and back.
 * The rule itself is pinned in `src/lib/vse-yo.test.ts`.
 */
import { test, expect } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

test('a restored всё prints, switches to все, and switches back', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1'));
	await page.goto('/');
	await waitForDictionary(page);
	await transcribe(page, 'Все та же ль дивная истома');
	const word = page.locator('.paper-page [data-word-index="0-0"]').first();
	await expect(word).toContainText('всё', { ignoreCase: true });
	await expect(word).toContainText('ˈfʲsʲo');
	await expect(word.locator('.gloss-row')).toHaveText('still');
	await word.click();
	await expect(page.locator('.yo-sigla').first()).toBeVisible();
	if (process.env.VSE_SHOT) await page.waitForTimeout(800).then(() => page.screenshot({ path: process.env.VSE_SHOT }));
	await page.locator('.yo-sigla').first().click();
	await page.locator('.yo-chooser .provenance-choice').last().click();
	await expect(word).toContainText('ˈfʲsʲɛ');
	await expect(word.locator('.gloss-row')).toHaveText('everyone');
	await page.locator('.yo-sigla').first().click();
	await expect(word).toContainText('ˈfʲsʲo');
	await expect(word.locator('.gloss-row')).toHaveText('still');
});
