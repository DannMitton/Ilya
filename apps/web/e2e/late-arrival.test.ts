/**
 * WHAT IS DROPPED INTO A SONG LANDS IN THAT SONG (N.204), whichever song is open when its reading ends (`late-arrival.ts`). homr is not run here: its
 * module is replaced by one that waits until the test lets it answer, as in `saved-scan-read-again.test.ts`.
 */
import { expect, test, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const STUB = `
export const OMR_MODELS_BASE = ''; export const ORT_WASM_BASE = '';
const note = (step, text) => '<note><pitch><step>' + step + '</step><octave>4</octave></pitch><duration>4</duration><voice>1</voice><type>quarter</type><staff>1</staff><lyric number="1"><syllabic>single</syllabic><text>' + text + '</text></lyric></note>';
const xml = (words) => '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><identification><encoding><software>homr</software></encoding></identification><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>4</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>' + words.map((w, i) => note('CDEF'[i], w)).join('') + '</measure></part></score-partwise>';
export async function readScanPages(pages, onProgress) {
	onProgress?.({ stage: 'recognizing', page: 1, pages: 1 });
	const answer = await new Promise((resolve) => { window.answerRead = resolve; });
	return Array.isArray(answer) ? { ok: true, musicXml: xml(answer), pagesRead: 1, pages: 1, backend: 'stub', durationMs: 1 } : { ok: false, error: answer, log: '' };
}
`;
const answer = async (page: Page, words: string[] | string) => {
	await page.waitForFunction(() => 'answerRead' in window && !!(window as never as { answerRead: unknown }).answerRead, null, { timeout: 30_000 });
	await page.evaluate((w) => {
		const win = window as never as { answerRead: ((w: unknown) => void) | null };
		win.answerRead!(w);
		win.answerRead = null;
	}, words);
};
const reading = (page: Page) => page.waitForFunction(() => !!(window as never as { answerRead: unknown }).answerRead, null, { timeout: 30_000 });
const melody = (page: Page) => page.getByRole('tab', { name: 'MELODY' }).click();
const sung = (page: Page, word: string) => page.locator('.main-content svg text', { hasText: new RegExp(`^${word}$`) });
/** The open song's stored reading: read, and set back to an earlier reader's stamp where asked. */
const stored = (page: Page, stamp?: string) =>
	page.evaluate(
		(old: string | null) =>
			new Promise<{ stamp: string; musicXml: string } | null>((resolve, reject) => {
				const open = indexedDB.open('ilya-library');
				open.onerror = () => reject(open.error);
				open.onsuccess = () => {
					const tx = open.result.transaction('sources', old ? 'readwrite' : 'readonly');
					const store = tx.objectStore('sources');
					let reading: { stamp: string; musicXml: string } | null = null;
					const get = store.get(localStorage.getItem('ilya:activeSongId') ?? '');
					get.onsuccess = () => {
						reading = get.result?.reading ?? null;
						if (reading && old) store.put({ ...get.result, reading: { ...reading, stamp: old } });
					};
					tx.onabort = () => reject(tx.error);
					tx.oncomplete = () => {
						open.result.close();
						resolve(reading);
					};
				};
			}),
		stamp ?? null,
	);

/** What waits for a song that isn't open (`late-arrival.ts`), by key. Never creates the database, which is the app's to make. */
const putBy = (page: Page) =>
	page.evaluate(async () => {
		if (!(await indexedDB.databases()).some((d) => d.name === 'ilya-arrivals')) return [];
		return new Promise<string[]>((resolve, reject) => {
			const open = indexedDB.open('ilya-arrivals');
			open.onerror = () => reject(open.error);
			open.onsuccess = () => {
				const get = open.result.transaction('arrivals').objectStore('arrivals').getAllKeys();
				get.onsuccess = () => (open.result.close(), resolve(get.result.map(String)));
				get.onerror = () => reject(get.error);
			};
		});
	});

const active = (page: Page) => page.evaluate(() => localStorage.getItem('ilya:activeSongId'));
const lyrics = (page: Page) => page.locator('textarea.text-input');
const repertoire = async (page: Page) => {
	const band = page.getByRole('button', { name: 'REPERTOIRE' });
	if ((await band.getAttribute('aria-expanded')) !== 'true') await band.click();
	await expect(page.locator('.new-btn')).toBeVisible();
};

/** A scan is dropped into a song with no score, and another song is opened while it is read. Returns the first song's id. */
async function leftReading(page: Page, file = 'src/lib/reader/fixtures/staff-page.png', started: () => Promise<unknown> = () => reading(page)): Promise<string> {
	await page.route(/\/lib\/omr\/homr-reader\.ts/, (route) => route.fulfill({ contentType: 'text/javascript', body: STUB }));
	await page.goto('/');
	await waitForDictionary(page);
	await repertoire(page);
	await page.locator('.new-btn').click(); // a song that is in the list
	await expect.poll(() => active(page)).not.toBeNull();
	await page.waitForTimeout(500);
	const first = (await active(page))!;
	await page.locator('input.hidden-input').setInputFiles(file);
	await started();
	await repertoire(page);
	await page.locator('.new-btn').click();
	await expect.poll(() => active(page)).not.toBe(first);
	return first;
}
/** Opens the song with this id. */
async function openSong(page: Page, id: string): Promise<void> {
	await repertoire(page);
	const rows = page.locator('button.song-open');
	await expect(rows).not.toHaveCount(0);
	for (let i = (await rows.count()) - 1; i >= 0 && (await active(page)) !== id; i--) {
		const from = await active(page);
		if ((await rows.nth(i).getAttribute('aria-current')) === 'true') continue;
		await rows.nth(i).click();
		await expect.poll(() => active(page)).not.toBe(from);
	}
	expect(await active(page)).toBe(id);
}
/** One song goes by this name in the list, whether its reading still waits for it or has landed. */
async function inList(page: Page, name: string): Promise<void> {
	await repertoire(page);
	await expect(page.locator('button.song-open', { hasText: name })).toHaveCount(1);
}
async function landed(page: Page): Promise<void> {
	await melody(page);
	await expect(sung(page, 'лес')).toHaveCount(1);
	await expect(lyrics(page)).toHaveValue(/лес/);
	await expect.poll(async () => (await stored(page))?.musicXml ?? '').toContain('лес');
}

test('the reading waits for its song, through a closed page, and leaves the open one alone', async ({ page }) => {
	const first = await leftReading(page);
	await answer(page, ['дом', 'лес', 'мир', 'сон']);
	await page.waitForTimeout(1500);
	await expect(lyrics(page)).toHaveValue('');
	expect(await stored(page)).toBeNull();
	await inList(page, 'staff-page');
	await page.reload();
	await waitForDictionary(page);
	await page.waitForTimeout(1000);
	await expect(lyrics(page)).toHaveValue('');
	await inList(page, 'staff-page');
	await openSong(page, first);
	await landed(page);
	await inList(page, 'staff-page');
	await page.waitForTimeout(1500);
	await page.reload(); // once only: it is the song's own now
	await waitForDictionary(page);
	await landed(page);
	await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('a singer who comes back before it ends sees it still being read, and then sees it land', async ({ page }) => {
	const first = await leftReading(page);
	await page.waitForTimeout(1200);
	await expect(page.locator('.status')).toHaveCount(0); // the other song is not being read
	await openSong(page, first);
	await expect(page.locator('.status')).toBeVisible();
	await answer(page, ['дом', 'лес', 'мир', 'сон']);
	await landed(page);
	await expect(page.locator('.status')).toHaveCount(0);
});

test('where the reader could not start, its own song says so', async ({ page }) => {
	const first = await leftReading(page);
	await answer(page, 'engine_missing');
	await page.waitForTimeout(1500);
	await expect(page.locator('.uploader')).toHaveText('');
	await openSong(page, first);
	await expect(page.locator('.uploader')).not.toHaveText('');
});

/** The refusal of a PDF whose signs could not be drawn (`reader/pdf-fonts-drawn.ts`): said in the song it was dropped into, once, and nowhere else. */
const SIGNS = 'Your browser can’t draw some of the musical symbols in this PDF';
async function refusedInItsOwnSong(page: Page, first: string): Promise<void> {
	const other = (await active(page))!;
	// The refusal is put by for its song. A reload before then loses the read, by design (`late-arrival.ts`), and a slow machine needs longer than any fixed wait.
	await expect.poll(() => putBy(page), { timeout: 30_000 }).toContain(`${first}|refused`);
	await expect(page.locator('.uploader')).toHaveText('');
	await page.reload();
	await waitForDictionary(page);
	await page.waitForTimeout(1000);
	expect(await active(page)).toBe(other);
	await expect(page.locator('.uploader')).toHaveText('');
	await openSong(page, first);
	await expect(page.locator('.uploader')).toContainText(SIGNS);
	expect(await stored(page)).toBeNull();
	await openSong(page, other);
	await expect(page.locator('.uploader')).toHaveText('');
	await openSong(page, first);
	await page.waitForTimeout(1000);
	await expect(page.locator('.uploader')).toHaveText('');
}

test('a PDF refused before it is read, because its signs were not drawn, says so in its own song', async ({ page }) => {
	let letGo = () => {};
	const left = new Promise<void>((resolve) => (letGo = resolve));
	let asked = () => {};
	const opening = new Promise<void>((resolve) => (asked = resolve));
	// pdf.js's worker answers only once the other song is open, and then cannot build a font.
	await page.route(/\/lib\/reader\/pdf-worker\.ts/, async (route) => {
		asked();
		await left;
		const response = await route.fetch();
		await route.fulfill({ response, body: `${await response.text()}\nMath.sumPrecise = () => { throw new Error('no fonts today'); };` });
	});
	const first = await leftReading(page, 'e2e/fixtures/typeset-staves.pdf', () => opening);
	letGo();
	await refusedInItsOwnSong(page, first);
});

test('a PDF refused at a later page, while it is being read, says so in its own song', async ({ page }) => {
	const first = await leftReading(page, 'e2e/fixtures/typeset-staves.pdf');
	await answer(page, 'signs_undrawn');
	await refusedInItsOwnSong(page, first);
});
