/** On a phone a paste lowers CONTROLS, where the question about another song's poem stands. CONTROLS stays up until the singer answers (Dann 2026-12-26). */
import { expect, test } from '@playwright/test';
import { declineLibraryPoem } from './phone-view';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const POEM = 'На севере диком стоит одиноко\nНа голой вершине сосна,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.\nИ снится ей всё, что в пустыне далёкой,\nВ том крае, где солнца восход';

for (const [language, chosen] of [['en', 'New song'], ['fr', 'Conserver ce poème']] as const)
	test(`CONTROLS waits for the answer, then lowers (${language}: ${chosen})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		const field = page.locator('textarea.text-input');
		await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
		await page.locator('input[type="file"].hidden-input').setInputFiles('src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml');
		await declineLibraryPoem(page);
		await page.locator('#intake-tab-poem').tap();
		await field.focus();
		await page.evaluate((t) => navigator.clipboard.writeText(t), POEM);
		await page.keyboard.press('ControlOrMeta+V');

		const card = page.getByTestId('poem-question-card');
		const pull = page.locator('.drawer-pull');
		await expect(card).toBeInViewport({ ratio: 1 });
		await page.waitForTimeout(500);
		await expect(pull).toHaveAttribute('aria-expanded', 'true');
		for (const button of await card.getByRole('button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
		await card.getByRole('button', { name: chosen }).tap();
		await expect(pull).toHaveAttribute('aria-expanded', 'false');
		await expect(card).toHaveCount(0);
		await expect(page.locator('.stage-aid .aid-line').first()).toContainText('севере', { timeout: 30_000 });
	});
