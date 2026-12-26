/** A text pasted whole on a phone (Dann, 2026-12-25). A paste closes CONTROLS, but not where the card in it has something to say. */
import { test, expect } from '@playwright/test';
import { raiseControls } from './phone-view';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

for (const language of ['en', 'fr'] as const) {
	test(`the card stands over the field, within the screen, with targets for a thumb (${language})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await page.goto('/');
		const field = page.locator('textarea.text-input');
		await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 60_000 });
		
		await raiseControls(page);
		const poem = 'На севере тихом стоит одиноко\nНа голой вершине берёза,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.';
		await page.evaluate((t) => navigator.clipboard.writeText(t), `Home | Introduction\nСосна (The Pine)\n\n${poem}\n\nWe use cookies.`);
		await field.focus();
		await page.keyboard.press('ControlOrMeta+V');
		const card = page.getByTestId('brought-text-card');
		await expect(card).toBeVisible();
		await expect(field).toHaveValue(`Сосна\n\n${poem}`);
		for (const button of await card.getByRole('button').all()) {
			const box = (await button.boundingBox())!;
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.x + box.width).toBeLessThanOrEqual(390);
		}
		await page.screenshot({ path: `/tmp/phone-${language}.png` });
		await card.locator('.poem').click();
		await expect(field).toHaveValue(poem);
	});
}
