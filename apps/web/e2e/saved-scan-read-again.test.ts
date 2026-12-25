/**
 * A SONG SAVED FROM A SCAN STAYS ON THE PAGE WHILE A NEWER READER READS IT AGAIN (N.204). The desk opened a beta song on 2026-12-24 and MELODY stood
 * empty for about 80 seconds, as if the song were gone. homr is not run here: its module is replaced by one that waits until the test lets it answer.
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

/** A song saved from a scan by an earlier reader, opened again: the new read is running and has not answered. */
async function openedAgain(page: Page): Promise<void> {
	await page.route(/\/lib\/omr\/homr-reader\.ts/, (route) => route.fulfill({ contentType: 'text/javascript', body: STUB }));
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input.hidden-input').setInputFiles('src/lib/reader/fixtures/staff-page.png');
	await answer(page, ['дом', 'сад', 'мир', 'сон']);
	await melody(page);
	await expect(sung(page, 'сад')).toHaveCount(1);
	await expect.poll(async () => (await stored(page))?.musicXml ?? '').toContain('сад');
	await page.waitForTimeout(1500); // the placements, in their own save
	await stored(page, 'an-earlier-reader');
	await page.reload();
	await waitForDictionary(page);
	await reading(page);
	await melody(page);
}

test('the saved song is on the page while it is read, and the new reading replaces it in one step', async ({ page }) => {
	await openedAgain(page);
	await expect(sung(page, 'сад')).toHaveCount(1, { timeout: 5000 });
	await page.waitForTimeout(2500);
	await expect(page.locator('.reading-wait')).toHaveCount(0); // nothing is drawn over the music
	await expect(page.locator('.status')).toBeVisible(); // and the drawer says what is happening
	await answer(page, ['дом', 'лес', 'мир', 'сон']);
	await expect(sung(page, 'лес')).toHaveCount(1);
	await expect(sung(page, 'сад')).toHaveCount(0);
	await expect.poll(async () => (await stored(page))?.stamp).not.toBe('an-earlier-reader');
	expect((await stored(page))?.musicXml).toContain('лес');
});

test('where the read fails, the saved song and its reading stay, with no error', async ({ page }) => {
	await openedAgain(page);
	await answer(page, 'engine_missing');
	await page.waitForTimeout(1500);
	await expect(sung(page, 'сад')).toHaveCount(1);
	await expect(page.locator('.uploader')).toHaveText('');
	expect((await stored(page))?.musicXml).toContain('сад');
});

test('a page closed halfway keeps the saved song, and the next opening reads it again', async ({ page }) => {
	await openedAgain(page);
	await page.waitForTimeout(1200);
	await page.reload();
	await waitForDictionary(page);
	await reading(page);
	await melody(page);
	await expect(sung(page, 'сад')).toHaveCount(1);
	expect((await stored(page))?.stamp).toBe('an-earlier-reader');
});

test('a read that ends after another song is opened does not land in that song', async ({ page }) => {
	await openedAgain(page);
	const first = await page.evaluate(() => localStorage.getItem('ilya:activeSongId'));
	await page.getByRole('button', { name: 'REPERTOIRE' }).click();
	await page.locator('.new-btn').click();
	await expect.poll(() => page.evaluate(() => localStorage.getItem('ilya:activeSongId'))).not.toBe(first);
	await answer(page, ['дом', 'лес', 'мир', 'сон']);
	await page.waitForTimeout(1500);
	await expect(sung(page, 'лес')).toHaveCount(0);
	await expect(page.locator('textarea.text-input')).toHaveValue('');
	expect(await stored(page)).toBeNull();
});
