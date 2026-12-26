/**
 * A LIBRARY DATABASE WITH NO STORES IN IT, as found in Dann's Chrome on 2026-12-23:
 * version 1, nothing inside, so every read and every save failed. Real Chromium, since
 * the two-tab cases turn on real connections, deletes, and locks. The unit half is
 * `src/lib/library/empty-database.test.ts`.
 */
import { expect, test, type Page } from '@playwright/test';

const WORDS = 'Я тебя любил';
const OTHER_WORDS = 'Средь шумного бала';
/** A static file on Ilya's origin: storage with no Ilya code running. */
const BARE = '/manifest.webmanifest';

/** Open with no version, which creates the empty database; `stay` keeps the connection. */
const makeShell = (page: Page, stay = false) =>
	page.evaluate(
		(open) =>
			new Promise<number>((resolve) => {
				const request = indexedDB.open('ilya-library');
				request.onsuccess = () => {
					const count = request.result.objectStoreNames.length;
					if (open) (window as unknown as { held: IDBDatabase }).held = request.result;
					else request.result.close();
					resolve(count);
				};
			}),
		stay,
	);

/** What the library holds, opened at version 1 as an older Ilya would open it. */
const storedWords = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<string[]>((resolve) => {
				const open = indexedDB.open('ilya-library', 1);
				open.onsuccess = () => {
					const all = open.result.transaction('songs').objectStore('songs').getAll();
					all.onsuccess = () => {
						open.result.close();
						resolve(all.result.map((song) => song.publishedPoem || song.poem));
					};
				};
			}),
	);

const field = (page: Page) => page.locator('textarea.text-input');

/** POEM in the one-song fallback is `fallback-song.test.ts`'s. */
const lyrics = (page: Page) => page.getByRole('tab', { name: 'LYRICS' }).click();

test('the library is rebuilt on arrival, and the song typed next is there after a reload', async ({ page }) => {
	await page.goto(BARE);
	expect(await makeShell(page)).toBe(0);

	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await expect(page.locator('.song-note')).toHaveCount(0);
	await field(page).fill(WORDS);
	await page.waitForTimeout(1500); // past the 800 ms autosave pause
	await page.reload();

	await expect(field(page)).toHaveValue(WORDS);
	expect(await page.evaluate(async () => (await indexedDB.databases()).find((d) => d.name === 'ilya-library')?.version)).toBe(1);
});

test('two tabs arriving together both open, and both songs are kept', async ({ context, page }) => {
	await page.goto(BARE);
	await makeShell(page);
	const other = await context.newPage();

	await Promise.all([page.goto('/'), other.goto('/')]);
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await expect(field(other)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await field(page).fill(WORDS);
	await expect.poll(() => storedWords(page)).toContain(WORDS);

	// The second tab starts another song before it types. The reload puts it in the first tab's
	// song, so that an empty field below can only mean that the new song has opened.
	await other.reload();
	await expect(field(other)).toHaveValue(WORDS, { timeout: 45_000 });
	await other.getByRole('button', { name: 'REPERTOIRE' }).click();
	await other.locator('.new-btn').click();
	await expect(field(other)).toHaveValue('');
	await field(other).fill(OTHER_WORDS);

	await expect.poll(() => storedWords(page)).toEqual(expect.arrayContaining([WORDS, OTHER_WORDS]));
});

test('with another tab still holding the empty library, the lyrics are kept and move in afterwards', async ({ context, page }) => {
	const holder = await context.newPage();
	await holder.goto(BARE);
	await makeShell(holder, true);

	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await lyrics(page);
	await field(page).fill(WORDS);
	await page.waitForTimeout(1500);

	await holder.close();
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await lyrics(page);
	await expect(field(page)).toHaveValue(WORDS);
	expect(await storedWords(page)).toContain(WORDS); // in the library again, not the one-song fallback
});
