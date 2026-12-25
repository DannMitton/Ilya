/** Words typed just before the page is reloaded or closed are there when it opens again (`unsaved.ts`). */
import { expect, test, type Page } from '@playwright/test';
import { expandStation } from './helpers';

const field = (page: Page) => page.locator('textarea.text-input');
const left = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('ilya:unsaved:')));

async function open(page: Page): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toBeEnabled({ timeout: 45_000 });
}
async function type(page: Page, words: string): Promise<void> {
	await field(page).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type(words, { delay: 40 });
}

test.beforeEach(({ context }) => context.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1')));

for (const wait of [0, 100, 300, 600]) {
	test(`the last word is kept by a reload ${wait} ms after it`, async ({ page }) => {
		await open(page);
		await type(page, 'На заре');
		await page.waitForTimeout(2500);
		await type(page, ' ты');
		await page.waitForTimeout(wait);
		await page.reload();
		await expect(field(page)).toHaveValue('На заре ты', { timeout: 45_000 });
		expect(await left(page)).toEqual([]);
		await expandStation(page, 'Repertoire');
		await expect(page.locator('.song-row')).toHaveCount(1);
	});
}

test('the first words of a new library are kept, and so is unbroken typing', async ({ page }) => {
	await open(page);
	await type(page, 'На заре ты её не буди, на заре она сладко так спит');
	await page.reload();
	await expect(field(page)).toHaveValue('На заре ты её не буди, на заре она сладко так спит', { timeout: 45_000 });
	expect(await left(page)).toEqual([]);
});

test('a tab closed straight after the last key keeps the word for the next one', async ({ page, context }) => {
	await open(page);
	await type(page, 'На заре');
	await page.waitForTimeout(2500);
	await type(page, ' ты');
	await page.close({ runBeforeUnload: true });
	const next = await context.newPage();
	await open(next);
	await expect(field(next)).toHaveValue('На заре ты');
});

test('with the same song open in a second tab, a quick reload keeps the word in both', async ({ page, context }) => {
	await open(page);
	await type(page, 'На заре');
	await page.waitForTimeout(2500);
	const other = await context.newPage();
	await open(other);
	await expect(field(other)).toHaveValue('На заре');
	await page.bringToFront();
	await type(page, ' ты');
	await page.reload();
	await expect(field(page)).toHaveValue('На заре ты', { timeout: 45_000 });
	await expect(field(other)).toHaveValue('На заре ты');
	expect(await left(page)).toEqual([]);
});
