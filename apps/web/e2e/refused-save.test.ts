/**
 * A SONG WHOSE LAST SAVE WAS REFUSED STAYS OPEN when the singer picks another song, with the real autosave effect,
 * which vitest cannot run (`src/lib/library/kept-work.test.ts` has the rest). Before lane 199 the page moved on and
 * the words were gone, with nothing said (N.204 unit m, D6). The refusal is injected: writes to the song store throw.
 */
import { expect, test, type Page } from '@playwright/test';
import { walkRefusedSave } from './refused-save-rig';

const field = (page: Page) => page.locator('textarea.text-input');
const pointer = (page: Page) => page.evaluate(() => localStorage.getItem('ilya:activeSongId'));

test('unsaved words stay on the page, and the song can be left once they are saved', async ({ page }) => {
	await page.goto('/');
	await field(page).fill('Я тебя любил');
	await expect.poll(() => pointer(page)).not.toBeNull();
	const first = await pointer(page);
	const repertoire = page.getByRole('button', { name: 'REPERTOIRE' });
	await repertoire.click();
	await page.locator('.new-btn').click();
	await expect.poll(() => pointer(page)).not.toBe(first);
	const second = await pointer(page);

	await page.evaluate(() => {
		const real = IDBObjectStore.prototype.put;
		(window as unknown as { heal: () => void }).heal = () => (IDBObjectStore.prototype.put = real);
		IDBObjectStore.prototype.put = function (...args) {
			if (this.name === 'songs') throw new DOMException('full', 'QuotaExceededError');
			return real.apply(this, args);
		};
	});
	await field(page).fill('Средь шумного бала');
	const other = page.locator('.song-open').filter({ hasText: 'Я тебя любил' });
	await repertoire.click();
	await other.click();

	await expect(page.locator('.song-error')).toBeVisible();
	await expect(field(page)).toHaveValue('Средь шумного бала');
	expect(await pointer(page)).toBe(second);

	await page.evaluate(() => (window as unknown as { heal: () => void }).heal());
	await other.click();
	await expect.poll(() => pointer(page)).toBe(first);
	await expect(field(page)).toHaveValue('Я тебя любил');
});

for (const lang of ['en', 'fr'] as const) {
	test(`with VOICE closed, the singer is told, can export, and is told no more once a save lands (${lang})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), lang);
		await page.goto('/');
		await walkRefusedSave(page, lang, (words) => field(page).fill(words), () => page.getByRole('button', { name: /^R[eé]pertoire$/i }).click());
	});
}
