/**
 * Lane 181 (2026-12-22): the singer chooses a reading in the word card and the page follows it.
 * вина́ is two words on one stress ("wine", genitive, and "guilt"); муки is two words on two stresses.
 */
import { test, expect, type Page } from '@playwright/test';
import { transcribe, waitForDictionary } from './helpers';

async function open(page: Page, language: 'en' | 'fr', text: string) {
	await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
	await page.goto('/');
	await waitForDictionary(page);
	await transcribe(page, text);
	await page.locator('[data-word-index="0-0"]').click();
	const station = page.getByRole('button', { name: /^(Analysis|Analyse)$/i });
	if ((await station.getAttribute('aria-expanded')) !== 'true') await station.click();
	await page.locator('.dict-button').click();
}
/** Choosing a reading closes the list; this opens it again. */
const reopen = (page: Page) => page.locator('.dict-button').click();
const gloss = (page: Page, i = 0) => page.locator(`[data-word-index="0-${i}"] .gloss-row`);
const reading = (page: Page, text: string | RegExp) => page.locator('.dict-entry-option').filter({ hasText: text });

test('муки: a reading with another stress brings its stress and its gloss', async ({ page }) => {
	await open(page, 'en', 'муки');
	// The library's default: torment. Then the other stress, and back.
	await expect(gloss(page)).toContainText('pain, anguish');
	const other = page.locator('.dict-entry-option:not(.stress-matched)').first();
	await other.click();
	await expect(gloss(page)).toContainText('flour, fine meal');
	await reopen(page);
	await other.click();
	await expect(gloss(page)).toContainText('pain, anguish');
});

test('вина: a reading on the same stress can be chosen, on this word alone, and undone', async ({ page }) => {
	await open(page, 'en', 'вина вина');
	await reading(page, 'guilt, fault; blame').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await expect(gloss(page, 1)).toContainText('wine');
	await reopen(page);
	await expect(reading(page, 'guilt, fault; blame')).toHaveAttribute('aria-current', 'true');
	await expect(page.locator('.dict-entry-option[aria-current="true"]')).toHaveCount(1);
	// The other word on that stress, and back.
	await reading(page, /вино́ \(vinó\)/).click();
	await expect(gloss(page)).toContainText('wine');
	await reopen(page);
	await reading(page, 'guilt, fault; blame').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await page.getByRole('button', { name: /^Reset/ }).click();
	await expect(gloss(page)).toContainText('wine');
});

test('вина, chosen as guilt, survives a reload', async ({ page }) => {
	await open(page, 'en', 'вина');
	await reading(page, 'guilt, fault; blame').click();
	await expect(gloss(page)).toContainText('guilt, fault');
	await page.waitForTimeout(1500); // the song saves after a quiet pause
	await page.reload();
	await waitForDictionary(page);
	await expect(gloss(page)).toContainText('guilt, fault');
});

test('French: a reading with no French of its own prints a blank, not the other word’s', async ({ page }) => {
	await open(page, 'fr', 'вина');
	await reading(page, 'guilt, fault; blame').click();
	await expect(page.locator('[data-word-index="0-0"]')).toBeVisible();
	await expect(gloss(page)).not.toContainText(/vin|guilt/);
});
