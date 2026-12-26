import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

/*
 * A TEXT PASTED WHOLE KEEPS ITS RUSSIAN (Dann, 2026-12-25). The page is set out as lieder.net sets its own, with Lermontov's «На севере
 * диком» (1841), public domain; its two changed words keep the poem library's card out of the way. Real pastes, through the clipboard.
 */
test.use({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });

const PINE = 'На севере тихом стоит одиноко\nНа голой вершине берёза,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.';
const PALM = 'И снится ей всё, что в пустыне далёкой,\nВ том крае, где солнца восход,\nОдна и грустна на утёсе горючем\nПрекрасная пальма растёт.';
const webPage = (poem: string, composers: string[]) =>
	`Home | Introduction\nComposers (21,418)\n\nby Mikhail Yur'yevich Lermontov (1814 - 1841)\nНа севере тихом\nLanguage: Russian (Русский)\n\n${poem}\n\nText Authorship:\nby Mikhail Yur'yevich Lermontov (1814 - 1841)\n\nMusical settings, listed by composer:\n${composers.map((c) => `by ${c}, "Сосна = Sosna"`).join('\n')}\n\nResearcher for this page: Somebody\nWe use cookies. © 1995`;
const RIMSKY = 'Nikolai Andreyevich Rimsky-Korsakov (1844 - 1908)';
const OTHER = 'Ivan Ivanovich Neizvestny (1870 - 1921)';

const field = (page: Page) => page.locator('textarea.text-input');
const card = (page: Page) => page.getByTestId('brought-text-card');
async function open(page: Page): Promise<void> {
	await page.goto('/');
	await waitForDictionary(page);
}
async function paste(page: Page, text: string): Promise<void> {
	await page.evaluate((t) => navigator.clipboard.writeText(t), text);
	await field(page).focus();
	await page.keyboard.press('ControlOrMeta+V');
}

test('a whole page keeps its Russian, its poem alone at one press, and comes back whole', async ({ page }) => {
	await open(page);
	const whole = webPage(`${PINE}\n\n${PALM}`, [RIMSKY]);
	await paste(page, whole);
	await expect(field(page)).toHaveValue(`На севере тихом\n\n${PINE}\n\n${PALM}\n\n"Сосна"`);
	await expect(card(page)).toContainText('Ilya keeps all Russian text, including titles and names.');
	await expect(page.getByTestId('brought-text-names')).toContainText('Nikolai Rimsky-Korsakov (1844–1908)');
	await card(page).getByRole('button', { name: /На севере тихом стоит/ }).click();
	await expect(field(page)).toHaveValue(`${PINE}\n\n${PALM}`);
	await expect(page.locator('[data-word-index="0-1"]').first()).toContainText('севере');
	await expect(page.getByRole('group', { name: 'POEM' }).and(card(page))).toHaveText(/^\s*Keep all the Russian/);
	await card(page).getByRole('button', { name: 'Put everything back' }).click();
	await expect(field(page)).toHaveValue(whole);
	await card(page).getByRole('button', { name: 'Keep all the Russian' }).click();
	await expect(field(page)).toHaveValue(/^На севере тихом\n\nНа севере/);
	// An edit is the singer's own, and ends the card.
	await field(page).press('End');
	await field(page).pressSequentially('!');
	await expect(card(page)).toHaveCount(0);
});

test('a page with two poems and two composers lets the singer choose', async ({ page }) => {
	await open(page);
	await paste(page, webPage(`${PINE}\n\nThe Palm Tree\n\n${PALM}`, [RIMSKY, OTHER]));
	await expect(card(page).locator('.poem')).toHaveCount(2);
	await card(page).getByRole('button', { name: /И снится ей/ }).click();
	await expect(field(page)).toHaveValue(PALM);
	const composers = page.getByTestId('brought-text-composer');
	await expect(composers.getByRole('button')).toHaveCount(2);
	await composers.getByRole('button', { name: /Rimsky/ }).click();
	await expect(composers).toHaveCount(0);
	await expect(page.getByTestId('brought-text-names')).toContainText('Rimsky-Korsakov');
});

test('a composer who wrote the words is named once, and the card stands', async ({ page }) => {
	await open(page);
	const own = 'Modest Petrovich Musorgsky (1839 - 1881)';
	await paste(page, webPage(PINE, [own]).replaceAll("Mikhail Yur'yevich Lermontov (1814 - 1841)", own));
	await expect(page.getByTestId('brought-text-names').getByRole('listitem')).toHaveText(['На севере тихом', 'Modest Mussorgsky (1839–1881)']);
	await expect(card(page).locator('.poem')).toHaveCount(1);
});

test('a link alone stays out of the field, and the card says what to do', async ({ page }) => {
	await open(page);
	await paste(page, 'https://www.lieder.net/lieder/get_text.html?TextId=67');
	await expect(field(page)).toHaveValue('');
	await expect(card(page).getByRole('link', { name: 'Open www.lieder.net' })).toHaveAttribute('href', /TextId=67$/);
	await paste(page, PINE);
	await expect(field(page)).toHaveValue(PINE);
	await expect(card(page)).toHaveCount(0);
});

test('a stress mark on a Latin letter reads as the stress, and typed text is left alone', async ({ page }) => {
	await open(page);
	await paste(page, 'замóк, Визáнтию');
	await expect(field(page)).toHaveValue('замо\u0301к, Виза\u0301нтию');
	await expect(page.locator('[data-word-index="0-0"]').first()).toContainText('zɑ');
	await field(page).fill('');
	await field(page).pressSequentially('дом house');
	await expect(field(page)).toHaveValue('дом house');
	await expect(card(page)).toHaveCount(0);
});

test('an opened page keeps its Russian too', async ({ page }) => {
	await open(page);
	const html = `<html><body><p>Home | Introduction</p><p>${PINE.replaceAll('\n', '<br>')}</p><p>The Pine Tree, a poem</p></body></html>`;
	await page.locator('input.hidden-input[type="file"]').setInputFiles({ name: 'page.html', mimeType: 'text/html', buffer: Buffer.from(html) });
	await expect(field(page)).toHaveValue(PINE);
	await expect(card(page)).toBeVisible();
});
