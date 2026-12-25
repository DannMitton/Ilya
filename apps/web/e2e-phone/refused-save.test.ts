/** The phone's half of `e2e/refused-save.test.ts`: the notice is in reach whether CONTROLS is raised or the page shows. */
import { expect, test } from '@playwright/test';
import { notice, walkRefusedSave } from '../e2e/refused-save-rig';
import { raiseControls } from './phone-view';

for (const lang of ['en', 'fr'] as const) {
	test(`a refused save is told over CONTROLS and over the page (${lang})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		const field = page.locator('textarea.text-input');
		await expect(field).toBeEnabled({ timeout: 45_000 });
		await raiseControls(page);
		const pull = page.locator('.drawer-pull');
		await walkRefusedSave(
			page,
			lang,
			async (words) => {
				if (!(await field.isVisible())) await page.getByRole('button', { name: /^(INPUT|ENTRÉE)$/ }).tap(); // one band is open at a time
				await field.fill(words);
				if ((await notice(page).count()) === 0) return;
				for (let i = 0; i < 2; i++) {
					await pull.tap();
					await expect(notice(page)).toBeInViewport({ ratio: 1 });
				}
			},
			() => page.getByRole('button', { name: /^R[EÉ]PERTOIRE$/ }).tap()
		);
	});
}
