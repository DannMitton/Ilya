/**
 * THE ONE-SONG FALLBACK KEEPS THE WHOLE SONG, and the song joins the library afterwards
 * (lane 185). Ilya runs on localStorage when `ilya-library` cannot open. Before this lane
 * it kept LYRICS and dropped POEM and every newer field, and on a browser whose library
 * had opened even once, nothing kept there ever came back. Real Chromium. The unit half
 * is `src/lib/library/fallback-song.test.ts`.
 */
import { expect, test, type Page } from '@playwright/test';

const POEM = 'Средь шумного бала';
const LYRICS = 'Я тебя любил';
const EARLIER = 'Мне грустно';
/** A static file on Ilya's origin: storage with no Ilya code running. */
const BARE = '/manifest.webmanifest';

const field = (page: Page) => page.locator('textarea.text-input');
const view = (page: Page, name: 'POEM' | 'LYRICS') => page.getByRole('tab', { name }).click();
const pastAutosave = (page: Page) => page.waitForTimeout(1500);

async function arrive(page: Page): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toBeEnabled({ timeout: 45_000 });
}

const songs = (page: Page) =>
	page.evaluate(
		() =>
			new Promise<{ poem: string; publishedPoem?: string }[]>((resolve) => {
				const open = indexedDB.open('ilya-library', 1);
				open.onsuccess = () => {
					const all = open.result.transaction('songs').objectStore('songs').getAll();
					all.onsuccess = () => {
						open.result.close();
						resolve(all.result);
					};
				};
			}),
	);

/** Refuse `ilya-library` in this page, as a browser that will not open it does. */
const refuseLibrary = (page: Page) =>
	page.addInitScript(() => {
		if (sessionStorage.getItem('test:allow')) return;
		const { open } = IDBFactory.prototype;
		IDBFactory.prototype.open = function (name: string, version?: number) {
			if (name === 'ilya-library') throw new DOMException('refused', 'UnknownError');
			return open.call(this, name, version);
		};
	});
const allowLibrary = (page: Page) => page.evaluate(() => sessionStorage.setItem('test:allow', '1'));

test('with another tab holding an empty library open, a poem survives a reload and then joins the library', async ({ context, page }) => {
	const holder = await context.newPage();
	await holder.goto(BARE);
	await holder.evaluate(
		() =>
			new Promise<void>((resolve) => {
				const request = indexedDB.open('ilya-library');
				request.onsuccess = () => {
					(window as unknown as { held: IDBDatabase }).held = request.result;
					resolve();
				};
			}),
	);

	await arrive(page);
	await view(page, 'POEM');
	await field(page).fill(POEM);
	await pastAutosave(page);

	await page.reload(); // the library is still held, so this is the fallback again
	await expect(field(page)).toBeEnabled({ timeout: 45_000 });
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue(POEM);

	await holder.close();
	await page.reload();
	await expect(field(page)).toBeEnabled({ timeout: 45_000 });
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue(POEM);
	expect((await songs(page)).map((s) => s.publishedPoem)).toEqual([POEM]);
});

test('on a browser that already has songs, work done while the library is shut joins them', async ({ context, page }) => {
	await arrive(page);
	await view(page, 'LYRICS');
	await field(page).fill(EARLIER);
	await pastAutosave(page);
	await page.close();

	const shut = await context.newPage();
	await refuseLibrary(shut);
	await arrive(shut);
	await expect(shut.getByText('Ilya could not open your song library.')).toBeVisible();
	await view(shut, 'LYRICS');
	await expect(field(shut)).toHaveValue('');
	await field(shut).fill(LYRICS);
	await view(shut, 'POEM');
	await field(shut).fill(POEM);
	await pastAutosave(shut);

	await allowLibrary(shut);
	await shut.reload();
	await expect(field(shut)).toBeEnabled({ timeout: 45_000 });
	await view(shut, 'LYRICS');
	await expect(field(shut)).toHaveValue(LYRICS);
	await view(shut, 'POEM');
	await expect(field(shut)).toHaveValue(POEM);
	const kept = await songs(shut);
	expect(kept.map((s) => s.poem).sort()).toEqual([EARLIER, LYRICS].sort());

	await expect(shut.getByText('Ilya could not open your song library.')).toHaveCount(0);

	await shut.reload(); // and it moves once, not on every arrival
	await expect(field(shut)).toBeEnabled({ timeout: 45_000 });
	expect(await songs(shut)).toHaveLength(2);
});
