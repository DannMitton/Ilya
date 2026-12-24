/**
 * THE KEY ROW IN INPUT AND THE TAP ON THE PRINTED KEY SIGNATURE (N.94, transposition on demand; Dann 2026-11-25 01:45, strings
 * 2026-11-26 09:35). At the desk; `e2e-phone/key-receipt.test.ts` holds the phone's half.
 */
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const row = (page: Page) => page.locator('.receipt-key');
const ruler = (page: Page) => page.locator('[data-transposition-ribbon]');

async function load(page: Page, { lang = 'en', fifths = 2, mode = true }: { lang?: 'en' | 'fr'; fifths?: number; mode?: boolean } = {}) {
	await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	let xml = readFileSync(FIXTURE, 'utf8').replace('<fifths>2</fifths>', `<fifths>${fifths}</fifths>`);
	if (!mode) xml = xml.replace(/<mode>.*?<\/mode>/g, '');
	await page.locator('input[type="file"].hidden-input').setInputFiles({ name: 'sunless.musicxml', mimeType: 'application/xml', buffer: Buffer.from(xml) });
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
}

test('the row stands in INPUT under CLEF, PIECE carries no key line, and the way back is one press', async ({ page }) => {
	await load(page);
	await expect(row(page).locator('.tag')).toHaveText('KEY');
	await expect(row(page).locator('.line')).toHaveText('D major printed');
	await expect(page.locator('.receipt-clef + .receipt-key')).toBeVisible();
	await expect(page.locator('.piece-key')).toHaveCount(0);
	await row(page).getByRole('button', { name: 'Try another key' }).click();
	await ruler(page).locator('.node-hit[data-semitones="-2"]').click();
	await expect(row(page).locator('.line')).toHaveText('C major transposed');
	// Ruling 22: transposed, the row offers the way back and nothing else.
	await expect(row(page).getByRole('button')).toHaveText(['As printed']);
	await row(page).getByRole('button', { name: 'As printed' }).click();
	await expect(row(page).locator('.line')).toHaveText('D major printed');
	await expect(ruler(page)).toHaveCount(0);
});

test('a score that states no mode names its signature, and French says « Armure »', async ({ page }) => {
	await load(page, { lang: 'fr', fifths: 1, mode: false });
	await expect(row(page).locator('.tag')).toHaveText('ARMURE');
	await expect(row(page).locator('.line')).toHaveText('1 dièse imprimée');
	await row(page).getByRole('button', { name: 'Essayer une autre tonalité' }).click();
	await expect(ruler(page)).toBeVisible({ timeout: 15_000 });
});

test('a tap on the printed key signature opens the ruler, and the tap area leaves while it is open', async ({ page }) => {
	await load(page);
	await page.locator('#tab-markup').click();
	const hit = page.locator('[data-key-hit]');
	await expect(hit).toHaveCount(1, { timeout: 20_000 });
	await expect(hit).toHaveAccessibleName('Try another key');
	await hit.click();
	await expect(ruler(page)).toBeVisible({ timeout: 15_000 });
	await expect(hit).toHaveCount(0);
});

test('a key with no sharps or flats draws nothing to tap, and the row still opens the ruler', async ({ page }) => {
	await load(page, { fifths: 0, mode: false });
	await page.locator('#tab-markup').click();
	await expect(page.locator('[data-clef-hit]').first()).toBeAttached({ timeout: 20_000 });
	await page.waitForTimeout(500);
	await expect(page.locator('[data-key-hit]')).toHaveCount(0);
	await expect(row(page).locator('.line')).toHaveText('no sharps or flats printed');
	await row(page).getByRole('button', { name: 'Try another key' }).click();
	await expect(ruler(page)).toBeVisible({ timeout: 15_000 });
});
