/**
 * Lane 167 (2026-12-18), phone: Report opens a bottom sheet that fits the screen, focus lands on its heading so the
 * keyboard does not rise at once, and every button is reachable.
 */
import { test, expect } from '@playwright/test';
import { choosePage } from './phone-view';

const POEM = 'Средь шумного бала\nслучайно блорфа тайна';

test('Report opens a bottom sheet on a phone', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
	await page.locator('.drawer-pull').click();
	const ta = page.locator('textarea.text-input');
	await expect(ta).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await ta.fill(POEM);
	await page.locator('.paper-container [data-word-index="1-1"]').waitFor({ state: 'attached' });
	await page.locator('.drawer-pull').click();
	await choosePage(page);
	await page.locator('.paper-container [data-word-index="0-1"]').click();
	const report = page.locator('button[data-report="word"]');
	await report.scrollIntoViewIfNeeded();
	await report.click();
	const dialog = page.getByRole('dialog', { name: 'Report this word' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('heading', { name: 'Report this word' })).toBeFocused();
	const box = (await dialog.boundingBox())!;
	expect(box.x).toBe(0);
	expect(Math.round(box.width)).toBe(390);
	expect(box.y + box.height).toBeLessThanOrEqual(844.5);
	for (const name of ['Copy report', 'Close']) {
		const b = dialog.getByRole('button', { name });
		await b.scrollIntoViewIfNeeded();
		const bb = (await b.boundingBox())!;
		expect(bb.height).toBeGreaterThanOrEqual(44);
	}
	await page.screenshot({ path: test.info().outputPath('report-phone.png') });
});
