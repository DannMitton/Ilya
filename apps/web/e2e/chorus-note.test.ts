/**
 * A scan whose chorus follows the soloist (Dann 2026-12-26 07:07 UTC, "leave the chorus out"): the singer's part ends before it in TEXT and MELODY,
 * a note says so, and one press brings the chorus back. The choice is still there after a reload. The scan is a MusicXML file that names the
 * chorus's first bar as a scan's reading does (`omr/chorus-field.ts`).
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=chromium chorus-note
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const FROM = 12;
const song = readFileSync('src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml', 'utf8');
const scan = song.replace('</encoding>', `</encoding><miscellaneous><miscellaneous-field name="ilya-chorus-from">${FROM}</miscellaneous-field></miscellaneous>`);

/** A word of the soloist's last bar, and one of the chorus's. */
const LAST = 'мгновения';
const CHORUS = 'неподвижный';

async function words(page: Page): Promise<string> {
	await page.getByRole('tab', { name: 'TEXT' }).click();
	return (await page.locator('[data-word-index]').allInnerTexts()).join(' ').toLowerCase();
}

test('the part ends before the chorus, and one press brings the chorus back for good', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input.hidden-input').setInputFiles({ name: 'scan.musicxml', mimeType: 'application/xml', buffer: Buffer.from(scan) });
	await page.waitForSelector('[data-word-index="0-0"]', { timeout: 30_000 });
	const solo = await words(page);
	expect(solo).toContain(LAST);
	expect(solo).not.toContain(CHORUS);

	await page.getByRole('tab', { name: 'MELODY' }).click();
	const card = page.locator('[data-wordless-hint] [data-chorus-note]');
	await expect(card).toContainText(`${FROM}`);
	await card.getByRole('button').click();
	await expect(card).toHaveCount(0);
	expect(await words(page)).toContain(CHORUS);

	await page.waitForTimeout(1500); // the song saves itself
	await page.reload();
	await waitForDictionary(page);
	await page.waitForSelector('[data-word-index="0-0"]', { timeout: 30_000 });
	await expect.poll(() => words(page), { timeout: 30_000 }).toContain(CHORUS);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await expect(card).toHaveCount(0);
});
