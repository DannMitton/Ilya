import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { waitForDictionary } from './helpers';

/*
 * THE NAME A SAVED OR PRINTED PAGE TAKES (QUEUE row 137, `docs/sessions/brief-code-row137-page-name_r5_2026-12-03.md`,
 * done-when 1, 2, 3, 4 and 6). Reads `document.title` in the running page, which is what a browser proposes as a file
 * name. The print dialogue itself is NOT READ here: whether a lane can read a native dialogue is NOT ESTABLISHED.
 */

const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
const STATIC = 'Ilya: sung Russian made easier';
const SONG = 'Without Sun, no. 1 Within Four Walls';

const title = (page: Page) => page.evaluate(() => document.title);

async function openWithScore(page: Page) {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
}

test('with a song open the three documents take three names, and tabs and language change them without a reload', async ({ page }) => {
	await openWithScore(page);
	const seen: Record<string, string> = {};
	for (const tab of ['TEXT', 'MELODY', 'INSIGHTS']) {
		await page.getByRole('tab', { name: tab }).click();
		await expect.poll(() => title(page)).toBe(`Mussorgsky - ${SONG} - ${tab}`);
		seen[tab] = await title(page);
	}
	expect(new Set(Object.values(seen)).size).toBe(3);

	// One document re-read after a language switch with no reload: the composer follows the page, the song's words do not.
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.lang-pill').click();
	await expect.poll(() => title(page)).toBe(`Moussorgski - ${SONG} - CHANT`);
	await page.getByRole('tab', { name: 'TEXTE' }).click();
	await expect.poll(() => title(page)).toBe(`Moussorgski - ${SONG} - TEXTE`);
	await page.getByRole('tab', { name: 'APERÇUS' }).click();
	await expect.poll(() => title(page)).toBe(`Moussorgski - ${SONG} - APERÇUS`);
});

test('off the studio the title is the static one, and it comes back on return', async ({ page }) => {
	await openWithScore(page);
	await page.getByRole('button', { name: 'LEARN', exact: true }).click();
	await expect.poll(() => title(page)).toBe(STATIC);
	await page.getByRole('button', { name: 'GUIDE', exact: true }).click();
	await expect.poll(() => title(page)).toBe(STATIC);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await expect.poll(() => title(page)).toBe(`Mussorgsky - ${SONG} - MELODY`);
});

test('with no song at all the name is built, not left to the static title', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	const names: string[] = [];
	for (const tab of ['TEXT', 'MELODY', 'INSIGHTS']) {
		await page.getByRole('tab', { name: tab }).click();
		await expect.poll(() => title(page)).toMatch(new RegExp(`^Untitled, \\d{4}-\\d{2}-\\d{2} - ${tab}$`));
		names.push(await title(page));
	}
	expect(new Set(names).size).toBe(3);
});

test('a pasted poem with neither title nor composer is named from its words, on all three documents', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('textarea.text-input').fill('Я помню чудное мгновенье передо мной');
	await page.waitForSelector('[data-word-index="0-0"]', { timeout: 10_000 });
	for (const tab of ['TEXT', 'MELODY', 'INSIGHTS']) {
		await page.getByRole('tab', { name: tab }).click();
		await expect.poll(() => title(page)).toBe(`Я помню чудное мгновенье - ${tab}`);
	}
});
