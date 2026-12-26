/** The phone's half of `e2e/refused-save.test.ts`: the notice is in reach whether CONTROLS is raised or the page shows. */
import { expect, test } from '@playwright/test';
import { notice, refuseSaves, walkRefusedSave } from '../e2e/refused-save-rig';
import { raiseControls } from './phone-view';

for (const lang of ['en', 'fr'] as const) {
	test(`a refused save is told over CONTROLS and over the page (${lang})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		const field = page.locator('textarea.text-input');
		await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await raiseControls(page);
		const pull = page.locator('.drawer-pull');
		await walkRefusedSave(
			page,
			lang,
			async (words) => {
				if (!(await field.isVisible())) await page.getByRole('button', { name: /^(INPUT|ENTRÉE)$/i }).tap(); // one band is open at a time
				await field.fill(words);
				if ((await notice(page).count()) === 0) return;
				for (let i = 0; i < 2; i++) {
					await pull.tap();
					await expect(notice(page)).toBeInViewport({ ratio: 1 });
				}
			},
			() => page.getByRole('button', { name: /^R[EÉ]PERTOIRE$/i }).tap()
		);
	});
}

/** Most refused saves are syllables placed in the Loupe, which covers most of a phone's screen. */
for (const [lang, melody] of [['en', 'MELODY'], ['fr', 'CHANT']] as const) {
	test(`a syllable placed in the Loupe that can't be saved is told over the Loupe (${lang})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		await expect(page.locator('textarea.text-input')).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await page.locator('input.hidden-input').setInputFiles('src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
		await page.getByRole('tab', { name: melody }).tap();
		const note = page.locator('.score-page [data-hit]').nth(5);
		await note.waitFor({ state: 'attached', timeout: 30_000 });
		await page.waitForTimeout(2500); // the page lays itself out again once its fonts are in
		await note.scrollIntoViewIfNeeded();
		await note.tap();
		await expect(page.locator('.loupe .loupe-body')).toBeVisible();
		await page.waitForTimeout(1500); // the read's own save lands first
		await expect(notice(page)).toHaveCount(0);

		await refuseSaves(page);
		await page.locator('.loupe button[aria-expanded="false"]').last().tap();
		await page.locator('.loupe').getByRole('button', { name: 'ми-', exact: true }).first().tap();
		await expect(notice(page)).toBeInViewport({ ratio: 1 });
		await page.waitForTimeout(1500);
		await expect(notice(page)).toBeInViewport({ ratio: 1 });
		await expect(page.locator('.loupe .loupe-body')).toBeVisible();
		const box = (await notice(page).boundingBox())!;
		const onTop = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.save-notice'), [box.x + box.width / 2, box.y + box.height / 2]);
		expect(onTop, 'nothing is drawn over it').toBe(true);
	});
}
