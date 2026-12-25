/**
 * A SONG THE BROWSER CANNOT READ IS NOT SAVED OVER, with a real keyboard and the real
 * autosave effect, which vitest cannot run (`src/lib/library/failed-read.test.ts` has
 * the rest). Dann met this in Chrome on 2026-12-23. The refusal is injected in the page:
 * reads of that one record throw, and so does reading the whole store at once.
 */
import { expect, test, type Page } from '@playwright/test';

const WORDS = 'Я тебя любил';

/** The active song's stored lyrics or poem, read around the injected refusal. */
const storedText = (page: Page, id: string) =>
	page.evaluate(
		(songId) =>
			new Promise<string>((resolve, reject) => {
				const open = indexedDB.open('ilya-library');
				open.onerror = () => reject(open.error);
				open.onsuccess = () => {
					const store = open.result.transaction('songs').objectStore('songs');
					const get = (window as unknown as { realGet?: IDBObjectStore['get'] }).realGet ?? IDBObjectStore.prototype.get;
					const request = get.call(store, songId);
					request.onsuccess = () => {
						open.result.close();
						resolve(`${request.result?.publishedPoem ?? ''}${request.result?.poem ?? ''}`);
					};
				};
			}),
		id,
	);

test('typing on the empty page leaves the stored song alone, and New song still saves', async ({ page }) => {
	await page.goto('/');
	const field = page.locator('textarea.text-input');
	await field.fill(WORDS);
	// The pointer is written with the song's first save.
	await expect.poll(() => page.evaluate(() => localStorage.getItem('ilya:activeSongId'))).not.toBeNull();
	const id = await page.evaluate(() => localStorage.getItem('ilya:activeSongId')!);
	await expect.poll(() => storedText(page, id)).toContain(WORDS);

	await page.addInitScript((songId) => {
		const { get, getAll } = IDBObjectStore.prototype;
		(window as unknown as { realGet: IDBObjectStore['get'] }).realGet = get;
		const refused = () => new DOMException('Failed to read large IndexedDB value', 'DataError');
		IDBObjectStore.prototype.get = function (key) {
			if (this.name === 'songs' && key === songId) throw refused();
			return get.call(this, key);
		};
		IDBObjectStore.prototype.getAll = function (...args) {
			if (this.name === 'songs') throw refused();
			return getAll.apply(this, args);
		};
	}, id);
	await page.reload();

	await expect(field).toHaveValue('');
	await expect(page.locator('.song-note')).toHaveCount(2);
	await expect(page.locator('.song-note').first()).toBeVisible();
	await field.fill('typed on the empty page');
	await page.waitForTimeout(2000); // past the 800 ms autosave pause
	expect(await storedText(page, id)).toContain(WORDS);

	await page.locator('.new-btn').click();
	await expect.poll(() => page.evaluate(() => localStorage.getItem('ilya:activeSongId'))).not.toBe(id);
	const next = await page.evaluate(() => localStorage.getItem('ilya:activeSongId')!);
	await field.fill('Средь шумного бала');
	await expect.poll(() => storedText(page, next)).toContain('Средь шумного бала');
	expect(await storedText(page, id)).toContain(WORDS);
});
