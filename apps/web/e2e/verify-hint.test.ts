/**
 * The card of a word marked "verify" says why it is marked and what to do (row 59; wording ruled by Dann, 2026-12-25 05:13 UTC).
 * WHEN IT FAILS: the card shows the mark alone, or a word whose stress is known carries the hint.
 */
import { test, expect } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

const HINT = {
	en: 'Ilya can’t tell which syllable carries the stress. Please look the word up in a dictionary, ask your coach, or examine where the composer has set the stress rhythmically, then tap the circle under that syllable.',
	fr: 'Ilya ne peut pas déterminer quelle syllabe porte l’accent tonique. Veuillez chercher le mot dans un dictionnaire, consulter votre coach ou examiner où la partition place l’accent rythmique, puis toucher le cercle sous la syllabe accentuée.',
};

for (const language of ['en', 'fr'] as const) {
	test(`${language}: the hint stands on a word to verify, beside its circles, and on no other`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		await transcribe(page, 'бурлакота объять');
		await page.locator('[data-word-index="0-0"]').click();
		const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
		if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
		const hint = page.getByText(HINT[language]);
		await expect(hint).toBeVisible();
		await expect(hint.locator('em')).toHaveText('Ilya');
		await expect(page.locator('.stress-circle').first()).toBeVisible();
		if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/verify-${language}.png` });
		await page.locator('[data-word-index="0-1"]').click();
		await expect(hint).toHaveCount(0);
	});
}
