/**
 * Playback of the page at phone width: the player fits the window, clears the CONTROLS pull, and keeps targets of 44 px,
 * in both languages. See `e2e/playback.test.ts` for what it does.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=phone playback
 */
import { test, expect } from '@playwright/test';
import path from 'node:path';

const SUNLESS = path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');

for (const width of [320, 390]) {
	test(`the player fits a phone ${width} px wide, in English and French`, async ({ page }) => {
		await page.setViewportSize({ width, height: 700 });
		await page.goto('/');
		await page.locator('input.hidden-input').setInputFiles(SUNLESS);
		await page.getByRole('tab', { name: 'MELODY' }).click();
		await page.locator('.playback .pill').tap();
		await page.locator('.playback .key').first().tap();
		for (const language of ['en', 'fr']) {
			if (language === 'fr') await page.locator('.lang-pill').tap();
			await expect(page.locator('.rests')).toHaveText(language === 'fr' ? 'La voix entre à la mesure 2.' : 'The voice enters in measure 2.');
			const player = (await page.locator('.player').boundingBox())!;
			expect(player.x).toBeGreaterThanOrEqual(0);
			expect(player.x + player.width).toBeLessThanOrEqual(width);
			const pull = (await page.getByRole('button', { name: /controls|commandes/i }).first().boundingBox())!;
			expect(player.y + player.height, 'above the CONTROLS pull').toBeLessThanOrEqual(pull.y);
			for (const el of await page.locator('.player button, .player input').all()) {
				const box = (await el.boundingBox())!;
				expect(box.height).toBeGreaterThanOrEqual(44);
				expect(box.width).toBeGreaterThanOrEqual(44);
			}
			// Two rows at most: the buttons, then the measure with the two switches.
			const tops = await page.locator('.player button, .player input').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
			expect(tops).toBe(2);
		}
	});
}
