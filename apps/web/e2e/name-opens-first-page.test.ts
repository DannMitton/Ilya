import { expect, test, type Page } from '@playwright/test';
import { openIlya, transcribe } from './helpers';

/* Dann 2026-12-28: Ilya's name in the header opens the first page, from anywhere, and the song stays as it was. */
const POEM = Array(40).fill('Я помню чудное мгновенье').join('\n');
const name = (page: Page) => page.getByRole('banner').getByRole('button', { name: /^Ilya/ });

for (const from of ['text', 'markup', 'insights', 'learn', 'guide']) {
	test(`from ${from}, the name opens the first page, by keyboard too, and closing it leaves everything as it was`, async ({ page }) => {
		await openIlya(page);
		await transcribe(page, POEM);
		const words = await page.locator('[data-word-index]').count();
		await page.locator(`#tab-${from}`).click();
		await expect(page.locator(`.main-content.tab-${from}`)).toBeVisible();
		const entries = await page.evaluate(() => history.length);
		await name(page).focus();
		await page.keyboard.press('Enter');
		await expect(page.getByRole('dialog', { name: 'Ilya: what you can do' })).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.locator(`.main-content.tab-${from}`)).toBeVisible();
		await expect(name(page)).toBeFocused();
		expect(await page.evaluate(() => history.length)).toBe(entries);
		await page.locator('#tab-text').click();
		await expect(page.locator('[data-word-index]')).toHaveCount(words);
		await expect(page.locator('textarea.text-input')).toHaveValue(POEM);
	});
}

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
	await page.keyboard.press('Escape');
	await expect(page.locator('.controls-toggle')).toHaveAttribute('aria-expanded', 'true');
});

test('closed with a mouse, the first page leaves no ring on the name, even once a key goes down; closed from the keyboard, it does', async ({ page }) => {
	await openIlya(page);
	const ringed = () => name(page).evaluate((el) => el.matches(':focus-visible'));
	await name(page).click();
	await page.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(name(page)).toBeFocused();
	await page.keyboard.press('Shift'); // the first key of a screenshot woke the ring (Dann, 2026-12-30)
	expect(await ringed()).toBe(false);
	await page.keyboard.press('Enter');
	await page.getByRole('button', { name: 'Close', exact: true }).focus();
	await page.keyboard.press('Enter');
	await expect(name(page)).toBeFocused();
	expect(await ringed()).toBe(true);
});
