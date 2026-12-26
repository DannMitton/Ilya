/**
 * CONTROLS, by hand and by ear (N.204 unit g, 4.1, 4.5, 4.9, and 4.10; 4.9 never happened: a new word already clears the card).
 *
 *     pnpm --filter @ilya/web exec playwright test --project=chromium controls-faults
 */
import { test, expect, type Page } from '@playwright/test';
import { expandStation } from './helpers';

async function open(page: Page, poem = '') {
	await page.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1'));
	await page.goto('/');
	await page.locator('.drawer .band-toggle').first().waitFor();
	if (poem) {
		await page.locator('textarea').first().fill(poem);
		await page.locator('.word-stack').first().waitFor({ timeout: 60_000 });
	}
}

test.describe('CONTROLS', () => {
	test.setTimeout(120_000);

	test('the translator list hangs past the PIECE card, and its fourth name can be pressed', async ({ page }) => {
		await open(page);
		const piece = page.locator('.band-toggle', { hasText: 'PIECE' });
		if ((await piece.getAttribute('aria-expanded')) !== 'true') await piece.click();
		await page.locator('.select-trigger').last().click();
		const fourth = page.locator('.select-option').nth(3);
		await expect(fourth).toBeVisible();
		const box = (await fourth.boundingBox())!;
		expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.select-option'), [box.x + 20, box.y + box.height / 2])).toBe(true);
	});

	test('the same spelling elsewhere is another word: an open dictionary panel does not follow it', async ({ page }) => {
		await open(page, 'весна\nвесна');
		const words = page.locator('.word-stack');
		await words.nth(0).click();
		await page.locator('.inspector-panel .word-cyrillic').first().waitFor();
		await page.locator('.inspector-panel .atom').first().click();
		await expect(page.locator('.blurb-container')).toHaveCount(1);
		await words.nth(1).click();
		await expect(page.locator('.blurb-container')).toHaveCount(0);
	});

	test('a long word leaves the whole sheet on a 1440 px desk', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await open(page, 'достопримечательностями');
		await page.locator('.word-stack').first().click();
		await page.locator('.inspector-panel .word-cyrillic').first().waitFor();
		await page.waitForTimeout(400);
		expect(await page.locator('.main-content').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
	});

	test('each NOTATION switch is named by the reading it turns on', async ({ page }) => {
		await open(page, 'весна');
		await expandStation(page, 'IPA');
		const rows = page.locator('.toggle-switch[role="switch"]');
		await rows.first().waitFor();
		const rights = await page.locator('.cosmetic-label-right').evaluateAll((els) => els.map((e) => {
			const label = e.cloneNode(true) as HTMLElement;
			for (const ipa of label.querySelectorAll('[data-said]')) ipa.replaceWith(ipa.getAttribute('data-said')!); // the IPA, as a screen reader says it
			return label.textContent!.trim();
		}));
		expect(rights).toContain('Display schwa instead');
		const said = await rows.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
		expect(said).toEqual(rights);
	});
});
