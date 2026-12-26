/** A poem whose words are not the score's (Dann 2026-12-26, row 57, "Ask"). The poems are Lermontov's, public domain. The phone's part is `e2e-phone/poem-question.test.ts`. */
import { expect, test, type Page } from '@playwright/test';
import { expandStation, waitForDictionary } from './helpers';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const SCORE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const PINE = 'На севере диком стоит одиноко\nНа голой вершине сосна,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.\nИ снится ей всё, что в пустыне далёкой,\nВ том крае, где солнца восход';
const field = (page: Page) => page.locator('textarea.text-input');
const question = (page: Page) => page.getByTestId('poem-question-card');
const answer = (page: Page, name: string) => question(page).getByRole('button', { name });
const lyrics = async (page: Page) => {
	await page.locator('#intake-tab-lyrics').click();
	return field(page).inputValue();
};

async function paste(page: Page, text: string): Promise<void> {
	await page.locator('#intake-tab-poem').click();
	await field(page).focus();
	await page.keyboard.press('ControlOrMeta+A');
	await page.evaluate((t) => navigator.clipboard.writeText(t), text);
	await page.keyboard.press('ControlOrMeta+V');
}

/** A song that holds Sunless 1 and the poem that Ilya's library found for it. */
async function song(page: Page): Promise<string> {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(SCORE);
	const card = page.getByTestId('poem-library-card');
	await expect(card).toBeVisible({ timeout: 30_000 });
	await card.getByRole('button', { name: 'Keep this poem' }).click();
	return lyrics(page);
}

test('New song: the poem has a song of its own, and the first song is as it was, also after a reload', async ({ page }) => {
	const words = await song(page);
	await paste(page, PINE);
	await expect(question(page)).toContainText('Few words in this poem match the words in your score.');
	await expect(field(page)).toBeFocused();
	await answer(page, 'New song').click();
	await expect(question(page)).toBeHidden();
	await expect(page.locator('.receipt-score')).toBeHidden();
	await expect(page.locator('#intake-tab-poem')).toHaveAttribute('aria-selected', 'true');
	await expect(field(page)).toHaveValue(PINE);
	await expect(page.locator('[data-word-index="0-1"]')).toContainText('севере');
	expect(await lyrics(page)).toBe('');

	await page.waitForTimeout(2500);
	await page.reload();
	await waitForDictionary(page);
	await expect(question(page)).toBeHidden();
	await page.locator('.song-row').filter({ hasText: /Without Sun|Within Four Walls/ }).first().click();
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	expect(await lyrics(page)).toBe(words);
	await page.locator('#intake-tab-poem').click();
	await expect(field(page)).toHaveValue(/^Комнатка тесная/);
});

test('a poem copied with the rest of its page: the names go with it, and the rest is spoken of after the answer', async ({ page }) => {
	await song(page);
	await page.locator('#intake-tab-poem').click();
	const own = await field(page).inputValue();
	await expandStation(page, 'Piece');
	const piece = () => page.locator('#station-metadata').evaluate((el) => el.textContent + [...el.querySelectorAll('input')].map((input) => input.value).join());
	const before = await piece();
	expect(before).not.toContain('Lermontov');
	await paste(page, `Home | Poems\nМихаил Лермонтов\n\n${PINE}\n\nWe use cookies.`);
	const rest = page.getByTestId('brought-text-card');
	await expect(question(page)).toBeVisible();
	await expect(rest).toBeHidden();
	await expect.poll(piece).toContain('Lermontov');
	await answer(page, 'New song').click();
	await expect(rest).toBeVisible();
	await expect.poll(piece).toContain('Lermontov');
	await expect(field(page)).toHaveValue(/На севере диком/);
	await expandStation(page, 'Repertoire');
	await page.locator('.song-row').filter({ hasText: /Without Sun|Within Four Walls/ }).first().click();
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await expect.poll(piece).toBe(before);
	await page.locator('#intake-tab-poem').click();
	await expect(field(page)).toHaveValue(own);
});

test('Keep this poem: it stays, and pasting it again asks nothing', async ({ page }) => {
	const words = await song(page);
	await paste(page, PINE);
	await answer(page, 'Keep this poem').click();
	await expect(question(page)).toBeHidden();
	await expect(page.locator('#intake-tab-poem')).toBeFocused();
	await paste(page, PINE);
	await expect(field(page)).toHaveValue(PINE);
	await expect(question(page)).toBeHidden();
	expect(await lyrics(page)).toBe(words);
});

test('a poem from a file is asked about too, and the song’s own poem is not', async ({ page }) => {
	await song(page);
	await page.locator('#intake-tab-poem').click();
	const own = await field(page).inputValue();
	await page.locator('input[type="file"].hidden-input').setInputFiles({ name: 'poem.txt', mimeType: 'text/plain', buffer: Buffer.from(PINE) });
	await expect(question(page)).toBeVisible();
	await paste(page, own);
	await expect(field(page)).toHaveValue(own);
	await expect(question(page)).toBeHidden();
});
