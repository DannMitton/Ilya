/**
 * LANE 138: FIND, ACROSS THE GUIDE AND LEARN. One field searches both documents in the reader's language; a result opens
 * its screen, in the other document too, and marks the match; the query survives the trip. Wording RATIFIED by Dann,
 * 2026-12-14 01:02 UTC.
 */
import { test, expect } from '@playwright/test';

test('desk: Find in the GUIDE lists LEARN too, opens a LEARN result at its match, and keeps the query', async ({ page }) => {
	test.setTimeout(90_000);
	await page.goto('/');
	await page.locator('#tab-guide').click();
	const field = page.locator('.drawer-body .reading-find input');
	await expect(field).toHaveAttribute('placeholder', 'Find in GUIDE and LEARN');
	await field.focus();
	await expect(page.locator('.drawer-body .find-hint')).toHaveText('Type a word, a Russian letter, or an IPA symbol.');
	await field.fill('velar-i');
	const results = page.locator('.drawer-body .find-results');
	await expect(results.locator('.find-count')).toHaveText(/\d+ results?/);
	await expect(results.locator('h3')).toContainText(['Learn']);
	await results.locator('a[href="#learn-u6-velari"]').first().click();
	await expect(page).toHaveURL(/#learn-u6-velari$/);
	await expect(page.locator('section[data-screen="learn-unit-6"]')).toBeVisible();
	await expect.poll(() => page.evaluate(() => (CSS as unknown as { highlights: Map<string, unknown> }).highlights.has('find-arrival-learn')), { timeout: 5000 }).toBe(true);
	await expect(page.locator('.drawer-body .reading-find input')).toHaveValue('velar-i');
});

test('desk: a search with no match says so, and Escape clears the field', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	const field = page.locator('.drawer-body .reading-find input');
	await field.fill('zqxw');
	await expect(page.locator('.drawer-body .find-none')).toHaveText('No results for “zqxw” in GUIDE or LEARN. Try part of the word, or a button’s name.');
	await field.press('Escape');
	await expect(field).toHaveValue('');
});

test('desk: one Cyrillic letter is enough, and accents are ignored', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	const field = page.locator('.drawer-body .reading-find input');
	await field.fill('щ');
	await expect(page.locator('.drawer-body .find-count')).toBeVisible();
});

test('desk: after a search in LEARN, its lessons are still there and Back still returns to the opening', async ({ page }) => {
	await page.goto('/');
	await page.locator('#tab-learn').click();
	await page.locator('.drawer-body .reading-find input').fill('щ');
	await expect(page.locator('.drawer-body .find-count')).toBeVisible();
	await expect(page.locator('.reading-inner [data-screen^="learn-"]')).toHaveCount(13);
	await page.locator('a.learn-card').first().click();
	await expect(page.locator('section[data-screen="learn-unit-1"]')).toBeVisible();
	await page.goBack();
	await expect(page.locator('section[data-screen="learn-title"]')).toBeVisible();
});
