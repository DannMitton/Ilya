/**
 * Strophic lane B (2026-12-24): a singer corrects a word of a later verse, in LYRICS and in the Loupe.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=chromium strophic-correct
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';

const REPEAT = path.resolve(process.cwd(), '../../packages/score-parser/src/fixtures/strophic-repeat.musicxml');

const field = (page: Page) => page.locator('textarea.text-input');
const count = (page: Page, word: string) =>
	page.evaluate((w) => [...document.querySelectorAll('.score-page text')].filter((t) => t.textContent === w).length, word);

async function drop(page: Page) {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(REPEAT);
	await expect(field(page)).toHaveValue(/День/, { timeout: 60_000 });
}

async function melody(page: Page) {
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 30_000 });
	await expect.poll(() => count(page, 'День')).toBe(1);
}

/** Opens the Loupe on verse 2's copy of a note, SYLLABLES showing. */
async function openOnVerse2(page: Page) {
	const copy = page.locator('.score-page [data-verse-hit="m3-0-1~v2"]').first();
	await copy.scrollIntoViewIfNeeded();
	await copy.click();
	await page.locator('.loupe .loupe-body').waitFor();
	await page.locator('#loupe-mode-syllables').click();
}

test.describe('a later verse is corrected as the first is', () => {
	test.setTimeout(180_000);

	test('LYRICS holds every verse, and a word changed there changes on that verse alone', async ({ page }) => {
		await drop(page);
		const text = await field(page).inputValue();
		for (const word of ['Ночь', 'День', 'Мгла']) expect(text).toContain(word);
		await melody(page);
		const night = await count(page, 'Ночь');
		await page.getByRole('tab', { name: 'TEXT' }).click();
		await field(page).fill(text.replace('День', 'Тень'));
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await expect.poll(() => count(page, 'Тень'), { timeout: 20_000 }).toBe(1);
		expect(await count(page, 'День')).toBe(0);
		expect(await count(page, 'Ночь')).toBe(night);
	});

	test('a tap on verse 2 opens the Loupe on verse 2, and a syllable placed there lands on verse 2', async ({ page }) => {
		await drop(page);
		await melody(page);
		await openOnVerse2(page);
		const loupe = page.locator('.loupe');
		await expect(loupe).toContainText(/verse 2/);
		await expect(loupe.locator('.loupe-body')).toContainText('День');
		const slots = await loupe.locator('.loupe-syl-slot').allInnerTexts();
		expect(slots.join(' ')).toContain('День');
		expect(slots.join(' ')).not.toContain('Ночь');
		// the page's ring stands on the copy that was tapped
		expect(await page.locator('.score-page [data-verse-event-id="m3-0-1~v2"][data-note-selected]').count()).toBe(1);

		const night = await count(page, 'Ночь');
		const other = slots.map((s) => s.replace(/[-\s]/g, '')).find((s) => s !== 'День' && s.length > 1)!;
		const before = await count(page, other);
		await loupe.locator('.loupe-syl-slot', { hasText: other }).first().click();
		await expect.poll(() => count(page, 'День')).toBe(0);
		expect(await count(page, other)).toBeGreaterThan(before);
		expect(await count(page, 'Ночь')).toBe(night);
	});

	test('the correction is there after a reload', async ({ page }) => {
		await drop(page);
		const text = await field(page).inputValue();
		await field(page).fill(text.replace('Мгла', 'Тьма'));
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await expect.poll(() => count(page, 'Тьма'), { timeout: 20_000 }).toBe(1);
		await page.waitForTimeout(2_500);
		await page.reload();
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await expect.poll(() => count(page, 'Тьма'), { timeout: 30_000 }).toBe(1);
		expect(await count(page, 'Мгла')).toBe(0);
		expect(await count(page, 'День')).toBe(1);
	});
});
