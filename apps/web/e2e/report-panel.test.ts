/**
 * Lane 167 (2026-12-18): Report opens the Report panel inside Ilya, not a bare `mailto:`.
 * The writing box has a TRUE placeholder (an empty value), the singer's words lead the email, Copy report fills
 * the clipboard with the address and subject, Escape closes and returns focus, and an unsent draft survives a close.
 *
 *     PW_CHROMIUM_PATH=... pnpm --filter @ilya/web exec playwright test --project=chromium report-panel
 */
import { test, expect } from '@playwright/test';
import { waitForDictionary } from './helpers';

const POEM = 'Средь шумного бала\nслучайно блорфа тайна';

test.describe('the Report panel, desktop', () => {
	test.beforeEach(async ({ page, context }) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator('textarea.text-input').fill(POEM);
		await page.locator('.paper-container [data-word-index="0-1"]').click();
	});

	test('opens a dialog with a real placeholder, and the email leads with the singer’s words', async ({ page }) => {
		const report = page.locator('button[data-report="word"]');
		await expect(report).toHaveText('Report');
		await report.click();
		const dialog = page.getByRole('dialog', { name: 'Report this word' });
		await expect(dialog).toBeVisible();
		const box = dialog.getByLabel('Your message');
		await expect(box).toBeFocused();
		await expect(box).toHaveValue('');
		await expect(box).toHaveAttribute('placeholder', 'Describe what you see and what you expected.');
		// Dann 01:58 UTC: no details list and no address line in the panel.
		await expect(dialog.locator('[data-report-details], [data-report-address]')).toHaveCount(0);
		// Lane 212: Chrome on a computer offers to take the screenshot (`report-screenshot.test.ts`).
		await expect(dialog.getByRole('button', { name: 'Take a screenshot' })).toBeVisible();
		// Dann's order: box, screenshot hint, the two buttons side by side.
		const y = async (sel: string) => (await dialog.locator(sel).first().boundingBox())!.y;
		const order = [await y('[data-report-words]'), await y('[data-report-picture-offer]'), await y('[data-report-send]')];
		expect([...order].sort((a, b) => a - b)).toEqual(order);
		expect(await y('[data-report-copy]')).toBe(await y('[data-report-send]'));

		await box.fill('The second vowel looks wrong to me.');
		const href = await dialog.locator('a[data-report-send]').getAttribute('href');
		expect(href!.startsWith('mailto:ilya.feedback@proton.me?subject=')).toBe(true);
		const body = decodeURIComponent(href!.split('&body=')[1]);
		expect(body.startsWith('The second vowel looks wrong to me.\r\n\r\nDetails from Ilya:')).toBe(true);
		expect(body).toContain('Word: шумного');
		expect(body).not.toContain('Write what you see');
	});

	test('a browser that cannot take a screenshot keeps the line about taking one by hand', async ({ page }) => {
		await page.evaluate(() => Object.defineProperty(navigator, 'userAgentData', { value: undefined, configurable: true }));
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog');
		await expect(dialog.locator('[data-report-screenshot]')).toHaveText('A screenshot helps. Take it before you open the email. Or share the screenshot by email, then paste the copied report into it.');
		await expect(dialog.locator('[data-report-picture-offer]')).toHaveCount(0);

		// Show my page clears the panel away for a screenshot; Escape and a click each bring it back, words kept.
		await dialog.getByLabel('Your message').fill('Half a thought');
		const show = dialog.getByRole('button', { name: 'Show my page' });
		const overlay = page.locator('.report-overlay');
		await show.click();
		await expect(overlay).toHaveCSS('opacity', '0');
		await page.keyboard.press('Tab');
		await expect(page.getByRole('button', { name: 'Back to your report' })).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(overlay).toHaveCSS('opacity', '1');
		await expect(show).toBeFocused();
		await show.click();
		// Where Close stands: the click must only bring the panel back.
		const close = (await dialog.getByRole('button', { name: 'Close' }).boundingBox())!;
		await page.mouse.click(close.x + close.width / 2, close.y + close.height / 2);
		await expect(overlay).toHaveCSS('opacity', '1');
		await expect(dialog.getByLabel('Your message')).toHaveValue('Half a thought');
	});

	test('Copy report fills the clipboard and says so', async ({ page }) => {
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog');
		await dialog.getByLabel('Your message').fill('Hello');
		await dialog.getByRole('button', { name: 'Copy report' }).click();
		await expect(dialog.getByRole('status')).toHaveText('Report copied. Paste it into a new email to ilya.feedback@proton.me.');
		const copied = await page.evaluate(() => navigator.clipboard.readText());
		expect(copied.split('\n').slice(0, 4)).toEqual(['To: ilya.feedback@proton.me', 'Subject: Ilya report: шумного', '', 'Hello']);
		expect(copied).toContain('Details from Ilya:');
	});

	test('Escape closes, focus returns to Report, and the unsent words are still there', async ({ page }) => {
		const report = page.locator('button[data-report="word"]');
		await report.click();
		const dialog = page.getByRole('dialog');
		await dialog.getByLabel('Your message').fill('Half a thought');
		await page.keyboard.press('Escape');
		await expect(dialog).toHaveCount(0);
		await expect(report).toBeFocused();
		await report.click();
		await expect(page.getByRole('dialog').getByLabel('Your message')).toHaveValue('Half a thought');
	});

	test('keeps Tab inside the panel and the app behind it inert', async ({ page }) => {
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog');
		for (let i = 0; i < 8; i++) {
			await page.keyboard.press('Tab');
			expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
		}
		expect(await page.locator('.app-shell').getAttribute('inert')).not.toBeNull();
		await dialog.getByRole('button', { name: 'Close' }).click();
		expect(await page.locator('.app-shell').getAttribute('inert')).toBeNull();
	});

	test('a long Cyrillic message points to Copy report instead of email', async ({ page }) => {
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog');
		await dialog.getByLabel('Your message').fill('ж'.repeat(400));
		await expect(dialog.locator('button[data-report-send]')).toBeDisabled();
		await expect(dialog.locator('.report-hint')).toHaveText('This message is too long to open in email. Choose Copy report instead.');
	});

	test('when the browser blocks copying, the report appears selected for copying by hand', async ({ page }) => {
		await page.evaluate(() => {
			Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) }, configurable: true });
			document.execCommand = () => false;
		});
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog');
		await dialog.getByLabel('Your message').fill('Hello');
		await dialog.getByRole('button', { name: 'Copy report' }).click();
		await expect(dialog.getByRole('status')).toHaveText('Your browser didn’t let Ilya copy the report. Please select the text below, then copy it.');
		const box = dialog.locator('[data-report-fallback]');
		await expect(box).toBeFocused();
		expect(await box.inputValue()).toContain('To: ilya.feedback@proton.me');
	});

	test('in French, the panel speaks French', async ({ page }) => {
		await page.getByRole('button', { name: /Français/ }).first().click();
		await page.locator('button[data-report="word"]').click();
		const dialog = page.getByRole('dialog', { name: 'Signaler ce mot' });
		await expect(dialog.getByLabel('Votre message')).toHaveAttribute('placeholder', 'Décrivez ce que vous voyez et ce à quoi vous vous attendiez.');
		await expect(dialog.locator('a[data-report-send]')).toHaveText('Ouvrir dans un courriel');
		await expect(dialog.getByRole('button', { name: 'Copier le signalement' })).toBeVisible();
	});
});

test.describe('the Report panel, INSIGHTS', () => {
	test('an observation’s Report opens the panel with its place and words', async ({ page }) => {
		test.setTimeout(90_000);
		const NOW = '2026-11-01T10:00:00.000Z';
		const R = (f1: number, f2: number) => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' });
		const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: NOW, updatedAt: NOW, calibratedAt: NOW, formants: { i: R(296, 1705), e: R(381, 1532), u: R(346, 804), a: R(600, 1250) }, voiceType: 'bass' }] };
		await page.addInitScript((s) => localStorage.setItem('shane.profiles.v2', s), JSON.stringify(store));
		await page.goto('/?capture=stub');
		await expect(page.locator('textarea.text-input')).toBeEnabled({ timeout: 45_000 });
		const path = await import('path');
		await page.locator('input[type="file"].hidden-input').setInputFiles(path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml'));
		await expect(page.locator('.receipt-score')).toBeVisible({ timeout: 20_000 });
		await page.locator('#tab-insights').click();
		const report = page.locator('.insights-container button[data-report="claim"]').first();
		await expect(report).toBeAttached({ timeout: 20_000 });
		await report.scrollIntoViewIfNeeded();
		await report.click();
		const dialog = page.getByRole('dialog', { name: 'Report this observation' });
		await expect(dialog).toBeVisible();
		const href = await dialog.locator('a[data-report-send]').getAttribute('href');
		expect(decodeURIComponent(href!)).toContain('Observation:');
		await expect(dialog.getByLabel('Your message')).toHaveValue('');
		await page.screenshot({ path: test.info().outputPath('report-insights.png') });
	});
});
