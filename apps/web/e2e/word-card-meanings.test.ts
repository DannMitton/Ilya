/**
 * Lane 183 (1b, 1c): what the word card's DICTIONARY list says, in both languages. The page's glosses do not move.
 */
import { test, expect, type Page } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

async function card(page: Page, language: 'en' | 'fr', text: string) {
	await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
	await page.goto('/');
	await waitForDictionary(page);
	await transcribe(page, text);
	await page.locator('[data-word-index="0-0"]').click();
	const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
	if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
	await page.locator('.dict-button').click();
	return page.locator('.dict-entry-cell .dict-senses');
}

for (const [language, word, meaning] of [['en', 'мне', 'to me'], ['fr', 'мне', 'à moi'], ['en', 'в', 'in/into'], ['fr', 'в', 'dans/en'], ['fr', 'окном', 'fenêtre']] as const) {
	test(`${language}: the card of «${word}» says "${meaning}", as the page does`, async ({ page }) => {
		const senses = await card(page, language, word);
		await expect(senses.first()).toContainText(meaning, { timeout: 30_000 });
		await expect(page.locator('[data-word-index="0-0"] .gloss-row')).toContainText(meaning);
	});
}

test('French: the EN tag stands apart from the word it marks', async ({ page }) => {
	const senses = await card(page, 'fr', 'вина');
	await expect(senses.filter({ hasText: 'veena' })).toHaveText(/^\s*EN\s+veena\s*$/, { timeout: 30_000 });
});
