/** Words typed just before the page is reloaded or closed are there when it opens again (`unsaved.ts`). */
import path from 'path';
import { expect, test, type Page } from '@playwright/test';
import { expandStation } from './helpers';

const field = (page: Page) => page.locator('textarea.text-input');
const left = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith('ilya:unsaved:')));

async function open(page: Page): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
}
async function type(page: Page, words: string): Promise<void> {
	await field(page).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type(words, { delay: 40 });
}

test.beforeEach(({ context }) => context.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1')));

for (const wait of [0, 100, 300, 600]) {
	test(`the last word is kept by a reload ${wait} ms after it`, async ({ page }) => {
		await open(page);
		await type(page, 'На заре');
		await page.waitForTimeout(2500);
		await type(page, ' ты');
		await page.waitForTimeout(wait);
		await page.reload();
		await expect(field(page)).toHaveValue('На заре ты', { timeout: 45_000 });
		expect(await left(page)).toEqual([]);
		await expandStation(page, 'Repertoire');
		await expect(page.locator('.song-row')).toHaveCount(1);
	});
}

test('the first words of a new library are kept, and so is unbroken typing', async ({ page }) => {
	await open(page);
	await type(page, 'На заре ты её не буди, на заре она сладко так спит');
	await page.reload();
	await expect(field(page)).toHaveValue('На заре ты её не буди, на заре она сладко так спит', { timeout: 45_000 });
	expect(await left(page)).toEqual([]);
});

test('a tab closed straight after the last key keeps the word for the next one', async ({ page, context }) => {
	await open(page);
	await type(page, 'На заре');
	await page.waitForTimeout(2500);
	await type(page, ' ты');
	await page.close({ runBeforeUnload: true });
	const next = await context.newPage();
	await open(next);
	await expect(field(next)).toHaveValue('На заре ты');
});

test('with the same song open in a second tab, a quick reload keeps the word in both', async ({ page, context }) => {
	await open(page);
	await type(page, 'На заре');
	await page.waitForTimeout(2500);
	const other = await context.newPage();
	await open(other);
	await expect(field(other)).toHaveValue('На заре');
	await page.bringToFront();
	await type(page, ' ты');
	await page.reload();
	await expect(field(page)).toHaveValue('На заре ты', { timeout: 45_000 });
	await expect(field(other)).toHaveValue('На заре ты');
	expect(await left(page)).toEqual([]);
});

/** What the library holds, read past the app: each song's title, words, placements, and score file, with the size of its bytes. */
const held = (page: Page) =>
	page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((done) => { const q = indexedDB.open('ilya-library'); q.onsuccess = () => done(q.result); });
		const all = <T>(name: string) => new Promise<T[]>((done) => { const q = db.transaction(name).objectStore(name).getAll(); q.onsuccess = () => done(q.result as T[]); });
		const songs = await all<{ id: string; metadata: { title: string }; poem: string; publishedPoem?: string; pairings: object; source: { fileName: string } | null }>('songs');
		const sources = await all<{ songId: string; fileName: string; bytes: ArrayBuffer }>('sources');
		db.close();
		return songs.map((song) => {
			const score = sources.find((source) => source.songId === song.id);
			return { title: song.metadata.title, poem: song.poem || song.publishedPoem, pairings: JSON.stringify(song.pairings), file: song.source?.fileName ?? null, bytesOf: score?.fileName ?? null, size: score?.bytes.byteLength ?? 0 };
		});
	});

test('a second score put over the first, then a quick reload: no words stand on the other score’s music', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	const pick = page.locator('input[type="file"].hidden-input');
	await pick.setInputFiles(path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml'));
	await expect(page.locator('.receipt-score')).toContainText('sunless-01', { timeout: 20_000 });
	await page.waitForTimeout(3000);
	const [first, ...none] = await held(page);
	expect(none).toEqual([]);
	expect(first).toMatchObject({ file: 'sunless-01-engraved.musicxml', bytesOf: 'sunless-01-engraved.musicxml' });

	await pick.setInputFiles(path.resolve(process.cwd(), 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml'));
	const replace = page.getByRole('button', { name: 'Replace this song' });
	await expect(replace.or(page.locator('.receipt-score', { hasText: 'tchaikovsky' })).first()).toBeVisible({ timeout: 20_000 });
	if (await replace.isVisible()) await replace.click();
	await expect(page.locator('.receipt-score')).toContainText('tchaikovsky', { timeout: 20_000 });
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });

	const after = await held(page);
	expect(after).toContainEqual(first);
	for (const song of after) if (song.file !== first.file) expect(song).toMatchObject({ file: null, bytesOf: null });
	expect(after).toHaveLength(2);
	await expect(page.locator('.receipt-score')).toContainText('sunless-01', { timeout: 20_000 });
	expect(await left(page)).toEqual([]);
});

test('a deleted song does not come back, though the browser had refused to save it', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page);
	await type(page, 'На заре');
	await page.waitForTimeout(2500);
	const id = await page.evaluate(() => localStorage.getItem('ilya:activeSongId'));
	await page.evaluate((songId) => {
		const record = { schema: 1, id: songId, name: 'На заре', createdAt: '', updatedAt: '', poem: '', publishedPoem: 'На заре ты', metadata: {}, fromScore: [], glosses: [], openSyllabification: false, pairings: {}, corrections: {}, source: null };
		localStorage.setItem('ilya:unsaved:refused', JSON.stringify({ record, after: [] }));
	}, id);
	await expandStation(page, 'Repertoire');
	await page.getByRole('button', { name: 'New song' }).click();
	await expect(field(page)).toHaveValue('');
	await expandStation(page, 'Input');
	await type(page, 'Белеет парус');
	await page.waitForTimeout(1500);
	await expandStation(page, 'Repertoire');
	await page.locator('.song-open', { hasText: 'На заре' }).click();
	await expect(field(page)).toHaveValue('На заре');
	await expandStation(page, 'Repertoire');
	await page.locator('.song-row.is-open .song-btn', { hasText: 'Delete' }).click();
	await page.getByRole('button', { name: 'Delete this song' }).click();
	await expect.poll(async () => (await held(page)).map((song) => song.poem)).toEqual(['Белеет парус']);
	await page.reload();
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	expect((await held(page)).map((song) => song.poem)).toEqual(['Белеет парус']);
});
