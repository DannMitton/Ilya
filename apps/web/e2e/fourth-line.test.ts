import { test, expect, type Page } from '@playwright/test';
import { expandStation, waitForDictionary } from './helpers';

/* A library poem gets its prepared translations, in parentheses, and the singer's switch hides them and is remembered. */
const POEM = ['Как над горячею золой', 'Дымится свиток и сгорает', 'И огнь сокрытый и глухой', 'Слова и строки пожирает,'];
const row = (page: Page, line: number) => page.locator('.paper-page:visible .verse-row').nth(line).locator('.translation-row');
const type = (page: Page, lines: string[]) => page.locator('textarea.text-input').fill(lines.join('\n'));

for (const [language, words] of [['en', 'As a scroll smokes and burns away over hot ashes,'], ['fr', 'cendre']] as const) {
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
