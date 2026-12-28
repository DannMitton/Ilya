import { expect, test, type Page } from '@playwright/test';
import { openIlya, transcribe } from './helpers';

/* Dann 2026-12-28: Ilya's name in the header opens TEXT at the top of the page, with the same song. */
const POEM = Array(40).fill('Я помню чудное мгновенье').join('\n');
const name = (page: Page) => page.getByRole('banner').getByRole('button', { name: /^Ilya/ });
const top = (page: Page) => page.locator('.main-content').evaluate((e) => e.scrollTop);
const scrollDown = async (page: Page) => {
	await expect
		.poll(async () => {
			await page.locator('.main-content').evaluate((e) => (e.scrollTop = 900));
			return top(page);
		})
		.toBeGreaterThan(100);
};

for (const from of ['markup', 'insights', 'learn', 'guide']) {
	test(`from ${from}, the name opens TEXT at its top, and the song is untouched`, async ({ page }) => {
		await openIlya(page);
		await transcribe(page, POEM);
		const words = await page.locator('[data-word-index]').count();
		await scrollDown(page);
		await page.locator(`#tab-${from}`).click();
		await expect(page.locator(`.main-content.tab-${from}`)).toBeVisible();
		if (from === 'learn' || from === 'guide') await scrollDown(page);
		await name(page).click();
		await expect(page.locator('#tab-text')).toHaveAttribute('aria-selected', 'true');
		await expect.poll(() => top(page)).toBe(0);
		await expect(page.locator('[data-word-index]')).toHaveCount(words);
		await expect(page.locator('textarea.text-input')).toHaveValue(POEM);
	});
}

test('in TEXT the name goes to the top, from the keyboard too, and leaves Back as it was', async ({ page }) => {
	await openIlya(page);
	await transcribe(page, POEM);
	const entries = await page.evaluate(() => history.length);
	await scrollDown(page);
	await name(page).focus();
	await page.keyboard.press('Enter');
	await expect.poll(() => top(page)).toBe(0);
	await expect(name(page)).toBeFocused();
	expect(await page.evaluate(() => history.length)).toBe(entries);
});

test('the name takes a press anywhere in the header’s height, and none beyond its bracket', async ({ page }) => {
	await openIlya(page, { language: 'fr' });
	const box = (await name(page).boundingBox())!;
	const onName = (x: number, y: number) => page.evaluate(([a, b]) => !!document.elementFromPoint(a!, b!)?.closest('.sigil'), [x, y]);
	const middle = box.y + box.height / 2;
	expect(await onName(2, middle)).toBe(true);
	expect(await onName(box.x + box.width / 2, middle - 21)).toBe(true);
	expect(await onName(box.x + box.width / 2, middle + 21)).toBe(true);
	expect(await onName(box.x + box.width + 1, middle)).toBe(false);
});

test('the name and the CONTROLS button stand apart: neither takes the other’s press', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 768 });
	await openIlya(page);
	const mine = (await name(page).boundingBox())!;
	const controls = (await page.locator('.controls-toggle').boundingBox())!;
	expect(controls.x - (mine.x + mine.width)).toBeGreaterThanOrEqual(12);
	await name(page).click();
	await expect(page.locator('.controls-toggle')).toHaveAttribute('aria-expanded', 'true');
});
