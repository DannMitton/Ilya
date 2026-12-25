/**
 * Lane 180 (2026-12-21): the last look's errors, seen in the app (desktop, 1440 px).
 * - A bass voice type with no range reads Tchaikovsky op. 38 no. 3's treble part an octave lower, and INSIGHTS says why.
 * - INSIGHTS never says "near the top of your range" while it does not know the range.
 * - The score's own «въ моемъ сердцѣ» reads моём in TEXT.
 * - The word card's DICTIONARY list gives за́мок "castle" in English, never a French gloss of the other reading.
 */
import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { waitForDictionary } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

const NOW = '2026-11-01T10:00:00.000Z';
const FIXTURE = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml');

async function openWithBass(page: Page) {
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, formants: {}, voiceType: 'bass' }] };
	await page.addInitScript((s) => { localStorage.setItem('ilya:language', 'en'); localStorage.setItem('shane.profiles.v2', s); }, JSON.stringify(store));
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(FIXTURE);
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
}

test('a bass with no range: INSIGHTS reads the treble part an octave lower, says so, and claims nothing about the range', async ({ page }) => {
	test.setTimeout(120_000);
	await openWithBass(page);
	await page.locator('#tab-insights').click();
	const pane = page.locator('.insights-container');
	await expect(pane).toBeVisible({ timeout: 20_000 });
	await expect(pane.getByText('These notes sit an octave below the printed page, where your voice type sings them.', { exact: false }).first()).toBeVisible({ timeout: 20_000 });
	await expect(pane).not.toContainText('near the top of your range');
	// Paper has no As written button (coordinator, 2026-12-21): the printed note leaves out its last sentence.
	const line = pane.locator('[data-octave-line]').first();
	await expect(line).toContainText('To see the notes as printed, choose As written.');
	await page.emulateMedia({ media: 'print' });
	await expect(line).toContainText('Ilya places them there so that what it tells you matches your voice.');
	expect(await line.innerText()).not.toContain('choose As written');
	await page.emulateMedia({ media: 'screen' });
});

test('TEXT reads the score\'s «въ моемъ сердцѣ» as моём', async ({ page }) => {
	test.setTimeout(120_000);
	await openWithBass(page);
	await page.locator('#tab-text').click();
	await expect(page.locator('.paper-container')).toContainText('моём', { timeout: 20_000 });
	await expect(page.locator('.paper-container')).toContainText('vmɑ ˈjom');
});

test('the word card\'s DICTIONARY list gives за́мок "castle" in English', async ({ page }) => {
	test.setTimeout(120_000);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('textarea.text-input').fill('замок');
	const w = page.locator('.paper-container [data-word-index="0-0"]');
	await w.waitFor();
	await w.click();
	await page.getByRole('button', { name: 'DICTIONARY', exact: true }).click();
	await expect.poll(async () => (await page.locator('.dict-entry-cell .dict-senses').allTextContents()).join(' | '), { timeout: 30_000 }).toContain('castle');
	const senses = await page.locator('.dict-entry-cell .dict-senses').allTextContents();
	expect(senses.join(' | ')).not.toMatch(/FR|serrure/i);
});

test('a page of staves whose reader cannot load says so, and never lands in POEM', async ({ page }) => {
	test.setTimeout(240_000);
	// The reader's models blocked, as on a network that cannot reach them. The underlay (words) worker stays reachable.
	await page.route(/\/omr\/models\/(?!underlay)|huggingface\.co/, (r) => r.abort());
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
	await page.locator('input[type="file"].hidden-input').setInputFiles(path.resolve(process.cwd(), 'src/lib/reader/fixtures/staff-page.png'));
	await expect(page.getByText('Ilya can’t load its score reader. Please check your connection, then add the file again.')).toBeVisible({ timeout: 180_000 });
	await expect(page.locator('textarea.text-input')).toHaveValue('');
});

test('a score with no words: MELODY shows the next step, and one paste into POEM puts the words under the notes', async ({ page, context }) => {
	test.setTimeout(180_000);
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(path.resolve(process.cwd(), 'src/lib/omr/fixtures/tch-1.musicxml'));
	await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
	await page.locator('#tab-markup').click();
	const hint = page.locator('[data-wordless-hint]');
	await expect(hint).toBeVisible({ timeout: 20_000 });
	await expect(hint).toContainText('Paste the poem into POEM, and Ilya places its words under the notes.');
	// Desk review: at 1440 px the card sits over the page, clear of CONTROLS, centred on the page.
	await page.waitForTimeout(500);
	const h = (await hint.boundingBox())!;
	const sheet = (await page.locator('.score-page').first().boundingBox())!;
	const drawer = (await page.locator('.drawer').boundingBox())!;
	expect(h.x).toBeGreaterThanOrEqual(drawer.x + drawer.width);
	expect(Math.abs(h.x + h.width / 2 - (sheet.x + sheet.width / 2))).toBeLessThan(4);
	await page.emulateMedia({ media: 'print' });
	await expect(hint).toBeHidden();
	await page.emulateMedia({ media: 'screen' });
	await hint.getByRole('button', { name: 'Open POEM' }).click();
	await expect(page.locator('#intake-tab-poem')).toHaveAttribute('aria-selected', 'true');
	const ta = page.locator('textarea.text-input');
	await ta.focus();
	await page.evaluate((t) => navigator.clipboard.writeText(t), 'Средь шумного бала, случайно,\nВ тревоге мирской суеты,');
	await page.keyboard.press('ControlOrMeta+V');
	await expect(hint).toBeHidden();
	await expect(page.locator('#intake-tab-lyrics')).toBeVisible();
	await page.locator('#intake-tab-lyrics').click();
	await expect(ta).toHaveValue(/Средь шумного бала/);
});
