/**
 * Must-fix 6 of the 2027a scope review (2026-12-14): the core path from the keyboard.
 * WCAG pass of 2026-11-22, barriers 1, 2, and 4 (`docs/sessions/report-sonnet-wcag-pass_r1_2026-11-22.md`).
 *
 * Without Sun, song 1.
 */
import { test, expect, type Page } from '@playwright/test';

const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';

async function melody(page: Page) {
	await page.goto('/');
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await page.getByRole('tab', { name: 'MELODY' }).click();
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
	await page.waitForTimeout(6_000);
	const asWritten = page.getByRole('button', { name: 'As written' });
	if (await asWritten.count()) await asWritten.first().click();
	await page.locator('.score-page [data-hit][role="button"]').first().waitFor({ state: 'attached' });
}

test.describe('MELODY from the keyboard', () => {
	test.setTimeout(120_000);

	test('the score is one Tab stop; each note is a named button', async ({ page }) => {
		await melody(page);
		const stops = page.locator('.score-page [data-hit][tabindex="0"]');
		await expect(stops).toHaveCount(1);
		const first = page.locator('.score-page [data-hit]').first();
		await expect(first).toHaveAttribute('role', 'button');
		await expect(first).toHaveAttribute('aria-label', /^m\. \d+, ([A-G]( (sharp|flat|double sharp|double flat))? \d|Rest)$/);
	});

	test('arrows move between notes; Enter opens the Loupe and takes focus; Escape brings focus back', async ({ page }) => {
		await melody(page);
		const hits = page.locator('.score-page [data-hit]');
		await hits.first().focus();
		await page.keyboard.press('ArrowRight');
		const second = await hits.nth(1).getAttribute('data-hit');
		await expect(hits.nth(1)).toBeFocused();
		await expect(hits.nth(1)).toHaveAttribute('tabindex', '0');
		await expect(hits.first()).toHaveAttribute('tabindex', '-1');
		await page.keyboard.press('ArrowLeft');
		await expect(hits.first()).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
		await expect(page.locator('.loupe')).toBeVisible();
		await expect(page.locator('.loupe')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.locator('.loupe')).toHaveCount(0);
		await expect(page.locator(`.score-page [data-hit="${second}"]`).first()).toBeFocused();
	});

	/* N.204 unit d, D3: the note stayed chosen after MELODY was left, so the arrow keys were claimed on every page. */
	test('leaving MELODY with the Loupe up lets the note go', async ({ page }) => {
		await melody(page);
		await page.locator('.score-page [data-hit]').nth(1).focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('.loupe')).toBeVisible();
		await expect(page.locator('[data-selection-ring]')).not.toHaveCount(0);
		await page.getByRole('tab', { name: 'TEXT' }).click();
		await expect(page.locator('.loupe')).toHaveCount(0);
		const claimed = await page.evaluate(() => !document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })));
		expect(claimed).toBe(false);
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached' });
		await expect(page.locator('[data-selection-ring]')).toHaveCount(0);
	});

	test('Escape from the Loupe mode pills closes the Loupe and brings focus back to the note (lane 178)', async ({ page }) => {
		await melody(page);
		const hits = page.locator('.score-page [data-hit]');
		await hits.nth(1).focus();
		const id = await hits.nth(1).getAttribute('data-hit');
		await page.keyboard.press('Enter');
		await expect(page.locator('.loupe')).toBeFocused();
		await page.locator('.loupe [role="tablist"] [aria-selected="true"]').first().focus();
		await page.keyboard.press('Escape');
		await expect(page.locator('.loupe')).toHaveCount(0);
		await expect(page.locator(`.score-page [data-hit="${id}"]`).first()).toBeFocused();
	});

	test('a press with no pointer (VoiceOver) opens the Loupe and Escape comes back to the note (lane 178)', async ({ page }) => {
		await melody(page);
		const note = page.locator('.score-page [data-hit][role="button"]').nth(2);
		const id = await note.getAttribute('data-hit');
		await note.focus();
		await note.dispatchEvent('click', { detail: 0 });
		await expect(page.locator('.loupe')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.locator('.loupe')).toHaveCount(0);
		await expect(page.locator(`.score-page [data-hit="${id}"]`).first()).toBeFocused();
	});

	test('the hidden import field is not a Tab stop', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('.binder-input')).toHaveAttribute('tabindex', '-1');
	});
});
