/**
 * Lane 163 (2026-12-17): on a phone, a letter card shows its whole note and its Grayson citation without a scroll
 * of its own. The card was capped at 200 px, so the longer French note pushed « (Grayson 2012, pp. 145, 324) » below
 * the card's own fold, inside a nested scroll. On a phone the card now grows and the drawer scrolls.
 */
import { test, expect } from '@playwright/test';
import { choosePage } from './phone-view';

for (const lang of ['en', 'fr']) {
	test(`the г → [v] card in шумного shows its citation in full (${lang})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		await expect(page.locator('.drawer-pull')).toBeVisible({ timeout: 45_000 });
		await page.locator('.drawer-pull').click();
		const ta = page.locator('textarea.text-input');
		await expect(ta).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await ta.fill('Средь шумного бала');
		await page.locator('.paper-container [data-word-index="0-1"]').waitFor({ state: 'attached' });
		await page.locator('.drawer-pull').click();
		await choosePage(page);
		await page.locator('.paper-container [data-word-index="0-1"]').click();
		await page.locator('[data-cell-id="0-1-5"]').click();
		const box = page.locator('.blurb-box');
		await expect(box.locator('.blurb-citation')).toHaveText('(Grayson 2012, pp. 145, 324)');
		const { sh, ch } = await box.evaluate((el) => ({ sh: el.scrollHeight, ch: el.clientHeight }));
		expect(sh).toBeLessThanOrEqual(ch + 1);
	});
}
