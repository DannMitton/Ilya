/**
 * Strophic lane B on a phone (2026-12-24): a singer taps a word of verse 2, in English and in French, and corrects it there.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=phone strophic-correct
 *
 * Set STROPHIC_SHOTS to a folder to write the pictures there.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { raiseControls } from './phone-view';

const REPEAT = path.resolve(process.cwd(), '../../packages/score-parser/src/fixtures/strophic-repeat.musicxml');
const SHOTS = process.env.STROPHIC_SHOTS;

const count = (page: Page, word: string) =>
	page.evaluate((w) => [...document.querySelectorAll('.score-page text')].filter((t) => t.textContent === w).length, word);
const shot = async (page: Page, name: string) => {
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, animations: 'disabled' });
};

for (const { language, melody, tag, system } of [
	{ language: 'en', melody: 'MELODY', tag: /verse 2/, system: /system 3 of 6/ },
	{ language: 'fr', melody: 'CHANT', tag: /couplet 2/, system: /système 3 sur 6/ },
]) {
	test(`${language}: a tap on verse 2 opens the Loupe there, and a syllable placed there lands on verse 2 alone`, async ({ page }) => {
		test.setTimeout(180_000);
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		await page.locator('input.hidden-input').setInputFiles(REPEAT);
		await expect(page.locator('textarea.text-input')).toHaveValue(/День/, { timeout: 60_000 });
		await page.getByRole('tab', { name: melody }).tap();
		await expect.poll(() => count(page, 'День'), { timeout: 30_000 }).toBe(1);
		await page.waitForTimeout(1_000);
		await shot(page, `${language}-1-melody`);

		const copy = page.locator('.score-page [data-verse-hit="m3-0-1~v2"]').first();
		await copy.scrollIntoViewIfNeeded();
		await copy.tap();
		const loupe = page.locator('.loupe');
		await loupe.locator('.loupe-body').waitFor();
		await page.waitForTimeout(600);
		await shot(page, `${language}-2-loupe`);
		await page.locator('#loupe-mode-syllables').tap();
		await expect(loupe).toContainText(tag);
		await expect(loupe).toContainText(system); // the system the tapped copy stands on, not verse 1's
		await page.waitForTimeout(400);
		await shot(page, `${language}-3-syllables`);

		const slots = loupe.locator('.loupe-syl-slot');
		const words = (await slots.allInnerTexts()).map((s) => s.replace(/[-\s]/g, ''));
		expect(words).toContain('День');
		expect(words).not.toContain('Ночь');
		const wide = await page.evaluate(() => {
			const box = document.querySelector('.loupe')!.getBoundingClientRect();
			return { left: box.left, right: box.right, screen: innerWidth, page: document.documentElement.scrollWidth };
		});
		expect(wide.left).toBeGreaterThanOrEqual(0);
		expect(wide.right).toBeLessThanOrEqual(wide.screen);
		expect(wide.page).toBeLessThanOrEqual(wide.screen);

		const other = words.find((w) => w !== 'День' && w.length > 1)!;
		const [night, before] = [await count(page, 'Ночь'), await count(page, other)];
		const slot = slots.filter({ hasText: other }).first();
		const size = (await slot.boundingBox())!;
		console.log('SLOT', language, JSON.stringify(size), JSON.stringify(words));
		await slot.tap();
		await expect.poll(() => count(page, 'День')).toBe(0);
		expect(await count(page, other)).toBeGreaterThan(before);
		expect(await count(page, 'Ночь')).toBe(night);
		await page.waitForTimeout(400);
		await shot(page, `${language}-4-placed`);
	});
}

test('a word of verse 2 typed over in LYRICS changes on that verse alone', async ({ page }) => {
	test.setTimeout(180_000);
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(REPEAT);
	const field = page.locator('textarea.text-input');
	await expect(field).toHaveValue(/День/, { timeout: 60_000 });
	await page.getByRole('tab', { name: 'MELODY' }).tap();
	await expect.poll(() => count(page, 'День'), { timeout: 30_000 }).toBe(1);
	const night = await count(page, 'Ночь');
	await raiseControls(page);
	await field.scrollIntoViewIfNeeded();
	await field.tap();
	await shot(page, 'en-5-lyrics');
	await field.fill((await field.inputValue()).replace('День', 'Тень'));
	await expect.poll(() => count(page, 'Тень'), { timeout: 20_000 }).toBe(1);
	expect(await count(page, 'День')).toBe(0);
	expect(await count(page, 'Ночь')).toBe(night);
});
