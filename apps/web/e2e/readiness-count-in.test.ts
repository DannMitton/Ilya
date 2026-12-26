/**
 * Lane 170 (Dann 2026-12-19 19:03 UTC): the test fry's start, on `StubCaptureSession` (`?capture=stub`). Quiet's part fills while Ilya listens to the
 * room (it no longer pulses an empty fill); Breathe shows three dots above its part, lit one a second, with the count-in cue; the dots leave when
 * Fry begins, so the Fry moment looks as it did (the GUIDE picture qs-profile-3-testline). Screenshots go to test-results/ for the lane's report.
 */
import { test, expect, type Page } from '@playwright/test';

async function toReadiness(page: Page, lang: 'en' | 'fr') {
	const now = new Date().toISOString();
	const store = { version: 2, activeId: 'v', voices: [{ id: 'v', name: 'Dann', createdAt: now, updatedAt: now, calibratedAt: now, formants: {}, voiceType: 'bass' }] };
	await page.addInitScript(([s, l]) => {
		localStorage.setItem('ilya:language', l);
		localStorage.setItem('shane.profiles.v2', s);
	}, [JSON.stringify(store), lang] as const);
	await page.goto('/?capture=stub');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	if ((page.viewportSize()?.width ?? 1440) < 1400) await page.getByRole('button', { name: /^(controls|les commandes)$/i }).first().click();
	await page.getByRole('button', { name: /^(voice|voix)$/i }).click();
	await page.getByRole('button', { name: /^(record your vowels|capter vos voyelles)$/i }).click();
	await page.getByRole('button', { name: /^(begin|commencer)$/i }).click();
}
const fill = (page: Page, part: string) => page.locator(`.take-line .part[data-part="${part}"] .fill`).evaluate((el) => parseFloat((el as HTMLElement).style.width));
const lit = (page: Page) => page.locator('.take-line .beat.lit').count();

test('the test fry counts the singer in', async ({ page }) => {
	test.setTimeout(90_000);
	await toReadiness(page, 'en');
	await page.getByRole('button', { name: /^start$/i }).click();
	const lede = page.locator('.wizard-phase .wizard-lede');
	await expect(lede).toHaveText('Stay silent.');
	await page.waitForTimeout(600);
	expect(await fill(page, 'quiet')).toBeGreaterThan(0); // the line moves while Ilya listens
	await page.screenshot({ path: 'test-results/lane170-quiet.png' });

	await expect(lede).toHaveText('Breathe in on the third click, then begin.', { timeout: 5_000 });
	await expect(page.locator('.take-line .beat')).toHaveCount(3);
	expect(await page.locator('.take-line .beats').getAttribute('aria-hidden')).toBe('true');
	expect(await lit(page)).toBe(1);
	await page.screenshot({ path: 'test-results/lane170-breathe-1.png' });
	await expect.poll(() => lit(page), { timeout: 2_500, intervals: [50] }).toBe(3);
	await page.screenshot({ path: 'test-results/lane170-breathe-3.png' });

	await expect(lede).toHaveText('Fry now, until the line fills.', { timeout: 3_000 });
	await expect(page.locator('.take-line .beat')).toHaveCount(0);
	await page.waitForTimeout(700);
	await page.screenshot({ path: 'test-results/lane170-fry.png' });
	await expect(page.getByRole('button', { name: /^continue$/i })).toBeVisible({ timeout: 10_000 });
});

test('French: the count-in cue', async ({ page }) => {
	test.setTimeout(90_000);
	await toReadiness(page, 'fr');
	await page.getByRole('button', { name: /^commencer$/i }).click();
	await expect(page.locator('.wizard-phase .wizard-lede')).toHaveText('Inspirez au troisième clic, puis commencez.', { timeout: 6_000 });
	await page.screenshot({ path: 'test-results/lane170-breathe-fr.png' });
});
