/**
 * `song.unreadable` sends the singer to an earlier export, so importing that file has to bring the song back, open or not, with no
 * question about which copy to keep. The stored record is damaged by hand: its poem is a number, which fails `validateRecord`.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expandStation, waitForDictionary } from './helpers';

const POEM = 'Я тебя любил';
const row = (page: Page) => page.locator('.song-open').filter({ hasText: POEM });

/** Damage the song named after `POEM`, and say how many were. */
const damage = (page: Page) =>
	page.evaluate(async (name) => {
		const db = await new Promise<IDBDatabase>((done, failed) => {
			const request = indexedDB.open('ilya-library');
			request.onsuccess = () => done(request.result);
			request.onerror = () => failed(request.error);
		});
		const work = db.transaction('songs', 'readwrite');
		let damaged = 0;
		const all = work.objectStore('songs').getAll();
		all.onsuccess = () => {
			for (const song of all.result.filter((s) => s.name === name)) {
				work.objectStore('songs').put({ ...song, poem: 5, publishedPoem: 5 });
				damaged++;
			}
		};
		await new Promise((done) => (work.oncomplete = done));
		db.close();
		return damaged;
	}, POEM);

/** The poems of the songs set aside: the damaged copy has to outlive the import. */
const setAside = (page: Page) =>
	page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((done, failed) => {
			const request = indexedDB.open('ilya-library');
			request.onsuccess = () => done(request.result);
			request.onerror = () => failed(request.error);
		});
		const all = db.transaction('meta').objectStore('meta').getAll();
		await new Promise((done) => (all.onsuccess = done));
		db.close();
		return all.result.flatMap((kept) => (kept.record ? [kept.record.poem] : []));
	});

const openExports = async (page: Page) => {
	await expandStation(page, 'Repertoire');
	await expandStation(page, 'Export and import');
};

for (const open of [true, false]) {
	test(`an earlier export brings back a song Ilya can’t read (${open ? 'the open song' : 'another song'})`, async ({ page }) => {
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator('textarea.text-input').fill(POEM);
		await openExports(page);
		await expect(row(page)).toHaveCount(1);
		const download = page.waitForEvent('download');
		await page.getByRole('button', { name: 'Export this song', exact: true }).click();
		const file = readFileSync(await (await download).path());
		if (!open) {
			await page.locator('.new-btn').click();
			await expect(page.locator('textarea.text-input')).toHaveValue('');
		}
		await expect.poll(() => damage(page)).toBe(1);

		await page.reload();
		await waitForDictionary(page);
		await openExports(page);
		const cannotRead = page.locator('.song-note').filter({ hasText: 'If you exported it earlier, please import that file' });
		await expect(cannotRead).toHaveCount(1);
		if (open) await expect(page.locator('textarea.text-input')).toHaveValue('');

		await page.locator('input.binder-input').setInputFiles({ name: 'song.ilya', mimeType: 'application/zip', buffer: file });
		if (open) await expect(page.locator('textarea.text-input')).toHaveValue(POEM);
		else await expect(page.locator('#station-binder [role="status"]').getByText('added one song to REPERTOIRE')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(0);
		expect(await setAside(page)).toEqual([5]);
		await expandStation(page, 'Repertoire');
		await expect(cannotRead).toHaveCount(0);
		await row(page).click();
		await expect(page.locator('textarea.text-input')).toHaveValue(POEM);
	});
}
