/**
 * MELODY keeps its last layouts (row 56, `melody-keep.ts`), and a kept layout must never be an old one. In the running app, each
 * change is made, the singer leaves for TEXT and returns, and the page must be the changed one. Then the app is loaded again, which
 * empties what was kept, and the same page must come back. Size has no control in the app (the page is always letter); its proof is
 * `src/lib/melody/melody-keep.test.ts`.
 *
 *     PW_CHROMIUM_PATH=/opt/pw-browsers/chromium pnpm --filter @ilya/web exec playwright test --project=chromium melody-keep
 */
import { test, expect, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const FIXTURE = '../../packages/score-parser/src/fixtures/strophic-repeat.musicxml';

/** The drawn pages, once two looks agree, without the marks for the selected note, which the pane adds afterwards. */
async function drawn(page: Page): Promise<string> {
	await page.locator('.score-page [data-hit]').first().waitFor({ state: 'attached', timeout: 30_000 });
	const look = () => page.evaluate(() => [...document.querySelectorAll('.score-page svg[data-system], .score-page svg[data-verse-system]')].map((s) => s.outerHTML).join('').replace(/<rect data-selection-ring[^>]*><\/rect>| (data-note-selected|tabindex)="[^"]*"/g, ''));
	let last = '';
	await expect.poll(async () => { const now = await look(); const same = now === last && now.length > 1000; last = now; return same; }, { intervals: [700], timeout: 20_000 }).toBe(true);
	return last;
}
const tab = (page: Page, id: 'text' | 'markup') => page.locator(`#tab-${id}`).click();
async function comeBack(page: Page): Promise<string> {
	await tab(page, 'text');
	await page.locator('.score-page').first().waitFor({ state: 'detached' });
	await tab(page, 'markup');
	return drawn(page);
}

test.describe('MELODY never comes back to an old page', () => {
	test.setTimeout(180_000);
	test.use({ viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000 });

	test('a changed note, clef, key, and language each show on return, and after a fresh load', async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator('input.hidden-input').setInputFiles(FIXTURE);
		await tab(page, 'markup');
		let before = await drawn(page);
		expect(await comeBack(page)).toBe(before);

		const changes: Record<string, () => Promise<void>> = {
			note: async () => {
				await page.locator('.score-page [data-hit="m3-0-1"]').first().click();
				await page.locator('.loupe .loupe-body').waitFor();
				await page.locator('#loupe-mode-corrections').click();
				await page.keyboard.press('ArrowUp');
			},
			clef: async () => {
				await page.locator('[data-clef-hit]').first().click();
				await page.locator('[data-clef-menu="menu"] [data-clef-choice="bass"]').click();
			},
			key: async () => {
				await page.getByRole('button', { name: 'Try another key' }).first().click();
				await page.locator('.node-hit[data-semitones="2"]').click();
			},
			language: async () => { await page.locator('.lang-pill').click(); },
		};
		for (const [name, change] of Object.entries(changes)) {
			await change();
			const after = await drawn(page);
			expect(after, `${name}: the page is redrawn`).not.toBe(before);
			if (name === 'note') await page.keyboard.press('Escape');
			expect(await comeBack(page), `${name}: the return shows the change`).toBe(after);
			await page.reload();
			await waitForDictionary(page);
			await tab(page, 'markup');
			expect(await drawn(page), `${name}: a fresh load draws the same page`).toBe(after);
			before = after;
		}
	});
});
