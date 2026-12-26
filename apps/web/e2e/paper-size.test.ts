import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { waitForDictionary } from './helpers';

/* THE PAPER SIZE IS THE SINGER'S (Dann 2026-11-21 22:26; QUEUE row 203): it opens on her locale, all three documents and their prints follow it, and it is remembered. */
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
const SHEET = { a4: { px: [794, 1123], pt: [595, 842] }, letter: { px: [816, 1056], pt: [612, 792] } } as const;

async function open(page: Page) {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 10_000 });
	await page.waitForSelector('[data-word-index="0-0"]', { timeout: 10_000 });
}

async function expectSheets(page: Page, size: keyof typeof SHEET) {
	for (const tab of ['text', 'markup', 'insights']) {
		await page.locator(`#tab-${tab}`).click();
		await page.waitForTimeout(2_500);
		const sheets = await page.locator('.paper-page:visible').evaluateAll((all) => all.map((e) => [(e as HTMLElement).offsetWidth, (e as HTMLElement).offsetHeight]));
		expect(sheets.length).toBeGreaterThan(0);
		for (const s of sheets) expect(s, `${tab} on ${size}`).toEqual([...SHEET[size].px]);
		const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
		const boxes = [...pdf.matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => [Math.round(Number(m[1])), Math.round(Number(m[2]))]);
		expect(boxes.length, `${tab}: pages printed`).toBe(sheets.length);
		for (const b of boxes) expect(b, `${tab} printed on ${size}`).toEqual([...SHEET[size].pt]);
	}
}

test.describe('a browser in Europe', () => {
	test.use({ locale: 'fr-FR' });
	test('opens on A4, prints A4, and remembers Letter once she chooses it', async ({ page }) => {
		await open(page);
		await expectSheets(page, 'a4');
		// The row that offers the choice waits for its words (`MetadataFields.svelte`), so the choice is made where the row keeps it.
		await page.evaluate(() => localStorage.setItem('ilya:paperSize', 'letter'));
		await page.reload();
		await waitForDictionary(page);
		await page.locator('#tab-text').click(); // a reload keeps the last tab
		await page.waitForSelector('[data-word-index="0-0"]', { timeout: 10_000 });
		await expectSheets(page, 'letter');
		await expect.poll(() => page.evaluate(() => document.getElementById('ilya-print-page')?.textContent)).toContain('8.5in 11in');
	});
});

test.describe('a browser in Canada', () => {
	test.use({ locale: 'fr-CA' });
	test('opens on Letter', async ({ page }) => {
		await page.goto('/');
		await expect.poll(() => page.evaluate(() => document.getElementById('ilya-print-page')?.textContent)).toContain('8.5in 11in');
	});
});
