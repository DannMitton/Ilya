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
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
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
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue(POEM);

	await holder.close();
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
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
	await expect(field(shut)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await view(shut, 'LYRICS');
	await expect(field(shut)).toHaveValue(LYRICS);
	await view(shut, 'POEM');
	await expect(field(shut)).toHaveValue(POEM);
	const kept = await songs(shut);
	expect(kept.map((s) => s.poem).sort()).toEqual([EARLIER, LYRICS].sort());

	await expect(shut.getByText('Ilya could not open your song library.')).toHaveCount(0);

	await shut.reload(); // and it moves once, not on every arrival
	await expect(field(shut)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect(await songs(shut)).toHaveLength(2);
});

/** The desk's run (lane 204): the refused tab stays open and keeps saving while a normal tab loads and reloads. */
test('one poem stays one song while the refused tab keeps saving, and that tab reopens its own song', async ({ context, page }) => {
	const refused = await context.newPage();
	await refuseLibrary(refused);
	await arrive(refused);
	await view(refused, 'POEM');
	await field(refused).fill('Белеет парус');
	await pastAutosave(refused);

	await arrive(page);
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue('Белеет парус');
	await pastAutosave(page);

	await refused.reload(); // the song has moved out from under it
	await expect(field(refused)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await view(refused, 'POEM');
	await expect(field(refused)).toHaveValue('Белеет парус');

	await field(refused).fill('Белеет парус одинокой');
	await pastAutosave(refused);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue('Белеет парус одинокой');
	expect((await songs(page)).map((s) => s.publishedPoem)).toEqual(['Белеет парус одинокой']);

	// Edited in both places: both are kept, and the refused tab's next edit follows its own copy.
	await field(page).fill('Белеет парус одинокой в тумане');
	await pastAutosave(page);
	await field(refused).fill('Белеет парус одинокой, играют волны');
	await pastAutosave(refused);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await pastAutosave(page);
	await field(refused).fill('Белеет парус одинокой, играют волны, ветер свищет');
	await pastAutosave(refused);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect((await songs(page)).map((s) => s.publishedPoem).sort()).toEqual(
		['Белеет парус одинокой в тумане', 'Белеет парус одинокой, играют волны, ветер свищет'].sort(),
	);
});

test('a song open in another normal tab is not changed under it: the refused tab’s version waits', async ({ context, page }) => {
	const refused = await context.newPage();
	await refuseLibrary(refused);
	await arrive(refused);
	await view(refused, 'POEM');
	await field(refused).fill('Белеет парус');
	await pastAutosave(refused);
	await arrive(page);
	await view(page, 'POEM');
	await expect(field(page)).toHaveValue('Белеет парус');

	await field(refused).fill('Белеет парус одинокой');
	await pastAutosave(refused);
	const second = await context.newPage();
	await arrive(second);
	expect(await songs(second)).toHaveLength(1);
	await field(page).fill('Белеет парус в тумане');
	await pastAutosave(page);
	await second.close();
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect((await songs(page)).map((s) => s.publishedPoem).sort()).toEqual(['Белеет парус в тумане', 'Белеет парус одинокой'].sort());
});
