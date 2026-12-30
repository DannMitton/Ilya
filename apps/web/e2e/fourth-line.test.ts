import { test, expect, type Page } from '@playwright/test';
import { ACCENTED, FRAMED, frameClearsTranslation } from './frame-over-translation';
import { expandStation, waitForDictionary } from './helpers';

/* A library poem gets its prepared translations, in parentheses, and the singer's switch hides them and is remembered. */
const POEM = ['Как над горячею золой', 'Дымится свиток и сгорает', 'И огнь сокрытый и глухой', 'Слова и строки пожирает,'];
const row = (page: Page, line: number) => page.locator('.paper-page:visible .verse-row').nth(line).locator('.translation-row');
const type = (page: Page, lines: string[]) => page.locator('textarea.text-input').fill(lines.join('\n'));

for (const [language, words] of [['en', 'As a scroll smokes and burns away over hot ashes)'], ['fr', 'cendre']] as const) {
	test(`${language}: a library poem's sentences stand under their last lines, and a changed line shows none`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		await type(page, POEM);
		await expect(row(page, 1)).toContainText(words, { timeout: 20_000 });
		await expect(row(page, 1)).toContainText(/^\s*\(.*\)\s*$/);
		await expect(row(page, 3)).toContainText('(');
		await expect(row(page, 0)).toHaveCount(0);

		await type(page, [POEM[0], POEM[1].replace('свиток', 'листок'), POEM[2], POEM[3]]);
		await expect(row(page, 1)).toHaveCount(0);
		await expect(row(page, 3)).toContainText('(');
	});
}

test('the translations show at rest, and the switch hides them and is remembered', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await type(page, POEM);
	await expect(row(page, 1)).toContainText('(As a scroll', { timeout: 20_000 });
	await expandStation(page, 'IPA');
	const toggle = page.locator('#notation-toggles [role="switch"]').last();
	await expect(toggle).not.toBeChecked();
	await toggle.click();
	await expect(toggle).toHaveAccessibleName('Hide poetic translation');
	await expect(toggle).toBeChecked();
	await expect(row(page, 1)).toBeHidden();
	await page.reload();
	await waitForDictionary(page);
	await expect(page.locator('.paper-page:visible .verse-row')).toHaveCount(POEM.length);
	await expect(row(page, 1)).toBeHidden();
});

test('no translation closes on a comma, a semicolon, or a colon: ";)" and ":)" would read as faces', async ({ page }) => {
	for (const language of ['en', 'fr']) {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		await type(page, ['Свеж и душист твой роскошный венок,', 'Всех в нём цветов благовония слышны,', 'Кудри твои так обильны и пышны,', 'Свеж и душист твой роскошный венок.', 'Свеж и душист твой роскошный венок,', 'Ясного взора губительна сила,', 'Нет, я не верю, чтоб ты не любила:', 'Свеж и душист твой роскошный венок.']);
		await expect(row(page, 5)).toContainText(language === 'en' ? 'is deadly)' : 'est funeste)', { timeout: 20_000 });
		await expect(row(page, 6)).toContainText(language === 'en' ? 'do not love)' : 'n’aimes pas)');
		for (const text of await page.locator('.paper-page:visible .translation-row').allTextContents()) expect(text).not.toMatch(/[\s,;:]\)$/);
	}
});

for (const language of ['en', 'fr']) {
	test(`${language}: the frame of a tapped word stays clear of the translation, a VERIFY word's too, and no row moves for it`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await waitForDictionary(page);
		for (const [poem, key] of [[FRAMED, '7-1'], [ACCENTED, '0-0']]) {
			await page.locator('textarea.text-input').fill(poem);
			const word = page.locator(`.paper-page:visible [data-word-index="${key}"]`);
			const under = page.locator('.paper-page:visible .verse-row').nth(Number(key[0])).locator('.translation-row');
			await expect(under).toContainText('(', { timeout: 20_000 });
			const top = () => under.evaluate((el) => el.getBoundingClientRect().top - el.closest('.paper-page')!.getBoundingClientRect().top);
			const before = await top();
			await word.click();
			await expect(word).toHaveClass(/selected/);
			await frameClearsTranslation(word);
			expect(await top()).toBe(before);
		}
	});
}
