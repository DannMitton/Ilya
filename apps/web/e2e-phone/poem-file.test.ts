/**
 * A POEM SAVED AS A FILE, ON A PHONE (Dann, 2026-12-25). A phone cannot drop, so the picker is its one way in, and it must offer every
 * file (N.70). What it reads is TEXT's, as a paste is.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { raiseControls } from './phone-view';

test('a chosen text file lands in POEM and is transcribed', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
	const picker = page.locator('input.hidden-input[type="file"]');
	await expect(picker).not.toHaveAttribute('accept', /./);
	const poem = 'На севере тихом стоит одиноко\nНа голой вершине берёза';
	await picker.setInputFiles({ name: 'poem.txt', mimeType: 'text/plain', buffer: Buffer.from(poem) });
	await expect(page.locator('[data-word-index="0-0"]').first()).toBeAttached({ timeout: 30_000 });
	await raiseControls(page);
	await expect(page.locator('textarea.text-input')).toHaveValue(poem);
});

test('a chosen Word document lands in POEM', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
	await page.locator('input.hidden-input[type="file"]').setInputFiles({ name: 'poem.docx', mimeType: '', buffer: readFileSync('src/lib/score/ingestion/fixtures/poem/poem.docx') });
	await expect(page.locator('[data-word-index="0-0"]').first()).toBeAttached({ timeout: 30_000 });
	await raiseControls(page);
	await expect(page.locator('textarea.text-input')).toHaveValue(/^Сосна\n\nНа севере/);
});
