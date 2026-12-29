/** A poem in the old spelling, pasted on a phone (Dann 2026-12-29): modern at once, and its own spelling one tap away, on the page too. */
import { test, expect } from '@playwright/test';
import { raiseControls } from './phone-view';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('the field and the page are modern, one tap shows the letters it came with in both', async ({ page }) => {
	const field = page.locator('textarea.text-input');
	const word = page.locator('[data-word-index="0-0"] .cyrillic-row').first();
	await page.goto('/');
	await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
	await raiseControls(page);
	await page.locator('#intake-tab-poem').click();
	await page.evaluate((t) => navigator.clipboard.writeText(t), 'Гдѣ ты, звѣздочка?');
	await field.focus();
	await page.keyboard.press('ControlOrMeta+V');
	await expect(field).toHaveValue('Где ты, звездочка?');
	await expect(word).toHaveText('Где');
	await raiseControls(page);
	await page.getByRole('button', { name: 'Show original spelling' }).tap();
	await expect(field).toHaveValue('Гдѣ ты, звѣздочка?');
	await expect(word).toHaveText('Гдѣ');
	await page.getByRole('button', { name: 'Show modern spelling' }).tap();
	await expect(field).toHaveValue('Где ты, звездочка?');
});
