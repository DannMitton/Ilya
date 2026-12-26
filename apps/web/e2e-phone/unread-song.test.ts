/** On a phone CONTROLS is lowered at a visit, so a song Ilya can't read, whose edits are not saved, raises it: the line stands in REPERTOIRE. */
import { expect, test } from '@playwright/test';

test('a song Ilya can’t read raises CONTROLS, with the way back in sight', async ({ page }) => {
	await page.goto('/');
	const field = page.locator('textarea.text-input');
	await expect(field).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await page.locator('.drawer-pull').tap();
	await field.fill('Я тебя любил');
	await expect.poll(() => page.evaluate(() => localStorage.getItem('ilya:activeSongId'))).not.toBeNull();
	await page.waitForTimeout(1500); // that save lands
	const damaged = await page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((done) => {
			const request = indexedDB.open('ilya-library');
			request.onsuccess = () => done(request.result);
		});
		const work = db.transaction('songs', 'readwrite');
		const all = work.objectStore('songs').getAll();
		all.onsuccess = () => all.result.forEach((song) => work.objectStore('songs').put({ ...song, poem: 5 }));
		await new Promise((done) => (work.oncomplete = done));
		db.close();
		return all.result.length;
	});
	expect(damaged).toBe(1);
	await page.reload();
	await expect(page.getByText('If you exported it earlier, please import that file to bring it back.')).toBeInViewport({ ratio: 1, timeout: 45_000 });
});
