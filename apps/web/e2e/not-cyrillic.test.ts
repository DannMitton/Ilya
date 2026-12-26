/** Text with no Cyrillic letter: the page says what *Ilya* reads. It came out as rows of words with empty IPA and no reason given. */
import { expect, test } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

for (const [language, said] of [
	['en', 'Ilya reads Russian in Cyrillic letters, not in transliteration. Can you paste the original text?'],
	['fr', 'Ilya lit le russe en caractères cyrilliques, et non en translittération. Pouvez-vous coller le texte original?'],
] as const) {
	test(`a transliteration is answered, and Cyrillic in its place is transcribed (${language})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator('textarea.text-input').fill('Ya pomnyu chudnoye mgnovenye');
		const blank = page.locator('[data-blank-state]');
		await expect(blank).toHaveText(said);
		await expect(blank.locator('em')).toHaveText('Ilya');
		await expect(page.locator('[data-word-index]')).toHaveCount(0);
		await transcribe(page, 'Я помню чудное мгновенье');
		await expect(blank).toHaveCount(0);
	});
}
