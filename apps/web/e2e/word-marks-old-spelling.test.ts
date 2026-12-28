/**
 * A SONG IN THE OLD SPELLING KEEPS ITS MARKS (2026-12-28). A song opens before the dictionary is in, and «рѣшеткой» then reads otherwise than it does
 * after it, so every mark on such a word was lost with a reload, and a mark made after a reload was not stored at all. A letter is moved to another
 * syllable here, by hand, on Lyrics and on Poem.
 */
import { test, expect, type Page } from '@playwright/test';
import { expandStation, waitForDictionary } from './helpers';

const LINE = 'Сижу за рѣшеткой въ темницѣ сырой';
const word = (page: Page, i: number) => page.locator(`.paper-container [data-word-index="0-${i}"]`);
const sounds = (page: Page, i: number) => word(page, i).locator('.ipa-row').textContent();

/** Drags a letter of the word's second syllable to its first, in ANALYSIS, and waits until the page shows it. */
async function moveLeft(page: Page, i: number, letter: string): Promise<string> {
	const before = await sounds(page, i);
	await word(page, i).click();
	await expandStation(page, 'Analysis');
	const atom = page.locator('.syllable-column').nth(1).locator('.atom').filter({ has: page.getByText(letter, { exact: true }) }).first();
	await atom.scrollIntoViewIfNeeded();
	const box = (await atom.boundingBox())!;
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x - 60, y, { steps: 8 });
	await page.mouse.up();
	await expect(word(page, i).locator('.ipa-row')).not.toHaveText(before!);
	return (await sounds(page, i))!;
}

async function reload(page: Page): Promise<void> {
	await page.waitForTimeout(3000); // the save has its pause
	await page.reload();
	await waitForDictionary(page);
	await expect(word(page, 5)).toBeVisible();
	await page.waitForTimeout(1500);
}

for (const tab of ['lyrics', 'poem'] as const) {
	test(`letters moved in «рѣшеткой» and «темницѣ» stay moved over two reloads, and one without the dictionary (${tab})`, async ({ page }) => {
		test.setTimeout(150_000);
		await page.goto('/');
		await waitForDictionary(page);
		await page.locator(`#intake-tab-${tab}`).click();
		await page.locator('textarea.text-input').fill(LINE);
		await expect(word(page, 5)).toBeVisible();
		await page.waitForTimeout(1500); // typed text transcribes after its pause, which lets any chosen word go
		const first = await moveLeft(page, 2, 'ш');
		await reload(page);
		await expect(word(page, 2).locator('.ipa-row')).toHaveText(first);

		// Made after the song reopened.
		const second = await moveLeft(page, 4, 'н');
		await reload(page);
		await expect(word(page, 2).locator('.ipa-row')).toHaveText(first);
		await expect(word(page, 4).locator('.ipa-row')).toHaveText(second);

		// A visit where the dictionary does not load, and the song is saved all the same.
		const files = /\/data\/dictionary/;
		await page.evaluate(async () => {
			const db = await new Promise<IDBDatabase>((done) => Object.assign(indexedDB.open('ilya-data'), { onsuccess: (e: Event) => done((e.target as IDBOpenDBRequest).result) }));
			const names = [...db.objectStoreNames];
			const clearing = db.transaction(names, 'readwrite');
			for (const name of names) clearing.objectStore(name).clear();
			await new Promise((done) => (clearing.oncomplete = done));
			db.close();
		});
		await page.route(files, (route) => route.abort());
		const failed = page.waitForEvent('console', { predicate: (m) => m.text().includes('Dictionary loading failed') });
		await page.reload();
		await failed;
		await expandStation(page, 'Piece');
		await page.locator('input.meta-input').first().fill('Узник');
		await page.waitForTimeout(3000);
		await page.unroute(files);
		await page.reload();
		await waitForDictionary(page);
		await expect(word(page, 2).locator('.ipa-row')).toHaveText(first);
		await expect(word(page, 4).locator('.ipa-row')).toHaveText(second);
	});
}
