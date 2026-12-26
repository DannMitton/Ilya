import { test, expect, type Page } from '@playwright/test';

/** The song store and the browser's own storage both refuse: the notice still shows with VOICE closed, and never prints. `refused-save.test.ts` walks what the singer does next. */
async function refuseSaves(page: Page) {
	await page.evaluate(() => {
		const refuse = () => { throw new DOMException('refused by the test', 'QuotaExceededError'); };
		IDBObjectStore.prototype.put = refuse as never;
		Storage.prototype.setItem = refuse as never;
	});
}

for (const [language, words] of [['en', 'Ilya could not save'], ['fr', 'Ilya n’a pas pu enregistrer']] as const) {
	test(`a refused save is said over the page, with VOICE closed (${language})`, async ({ page }) => {
		await page.addInitScript((l) => { localStorage.setItem('ilya:language', l); localStorage.setItem('ilya:welcomeSeen', '1'); }, language);
		await page.goto('/');
		const field = page.locator('textarea.text-input');
		await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
		await refuseSaves(page);
		await field.fill('Средь шумного бала');
		await field.blur();
		await expect(page.locator('#band-scoreMarkup')).toHaveCount(0);
		const notice = page.locator('.save-notice');
		await expect(notice).toContainText(words, { timeout: 20_000 });
		await expect(notice).toBeInViewport();
		if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/save-${language}.png` });
		await page.emulateMedia({ media: 'print' });
		await expect(notice).toBeHidden();
	});
}
