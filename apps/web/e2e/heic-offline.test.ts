/**
 * WHAT ILYA PROMISES OFFLINE. The install card says "It works offline too", and the GUIDE says "Ilya works offline either way". So one
 * visit online, with nothing opened, is enough for every part of Ilya to open with the connection gone. The one exception is the first
 * score read from a photo or a PDF, whose reader is too large to download unasked: Ilya says so. A phone or a tablet keeps the page, the
 * words, and the engraving, and each other part once it has been used, unless its browser says that it is on wifi.
 *
 * Row 113 (Dann 2026-10-27 14:58, singers with no data plan or wifi) promised this for a HEIC, and this file is named for it. The test
 * failed or was skipped while GUIDE, LEARN, PDFs, Finale files, MuseScore files, and photos failed in silence.
 */
import { readFileSync } from 'node:fs';
import { test, expect, devices, type BrowserContext, type Page } from '@playwright/test';
import { serveBuiltIlya, type BuiltIlya } from './built-ilya';

const FIXTURES = 'src/lib/reader/fixtures';
const POEM_PDF = `${FIXTURES}/two-lines-of-a-poem.pdf`;
/** A scanned page, whose picture needs pdf.js's own decoder. */
const SCORE_PDF = '../../tools/e16-harness/scans/sunless-01-v-chetyryokh-stenakh_lamm-scan.pdf';
let ilya: BuiltIlya;
test.afterEach(() => ilya?.stop());

/** The files the worker promises to keep from the first visit, and has not kept yet. */
const missing = (page: Page): Promise<string[]> =>
	page.evaluate(async () => {
		const list = await caches.match('/offline-files.json');
		if (!list) return ['/offline-files.json'];
		const { files } = (await list.json()) as { files: Record<string, string> };
		const held = await Promise.all(Object.keys(files).map(async (url) => ((await caches.match(url)) ? '' : url)));
		return held.filter(Boolean);
	});
const intake = (page: Page) => page.locator('input.hidden-input');

async function open(page: Page) {
	await page.goto(ilya.url);
	await intake(page).waitFor({ state: 'attached', timeout: 60_000 });
}
/** One visit with a connection: nothing is opened. It ends when the worker has kept its files, all but those in `never`. */
async function visitOnce(context: BrowserContext, language: 'en' | 'fr' = 'en', never: string[] = []): Promise<Page> {
	await context.addInitScript((lang) => {
		localStorage.setItem('ilya:welcomeSeen', '1');
		localStorage.setItem('ilya:firstPageSeen', '1');
		localStorage.setItem('ilya:language', lang);
	}, language);
	const page = await context.newPage();
	await open(page);
	await expect.poll(() => missing(page), { timeout: 120_000 }).toEqual(never);
	return page;
}
/** No connection for the page, and no host for the worker, whose requests Playwright may not cut. */
async function goOffline(context: BrowserContext, page: Page) {
	await context.setOffline(true);
	await ilya.stop();
	await open(page);
}
/** Take the stored songs away and load again. With a poem already there, Ilya asks before it puts another in its place. */
async function emptyLibrary(page: Page) {
	await page.evaluate(
		() =>
			new Promise<void>((resolve, reject) => {
				const ask = indexedDB.open('ilya-library');
				ask.onerror = () => reject(ask.error);
				ask.onsuccess = () => {
					const clear = ask.result.transaction(['songs', 'sources'], 'readwrite');
					clear.objectStore('songs').clear();
					clear.objectStore('sources').clear();
					clear.oncomplete = () => (ask.result.close(), localStorage.removeItem('ilya:activeSongId'), resolve());
					clear.onerror = () => reject(clear.error);
				};
			}),
	);
	await open(page);
	await expect(page.locator('textarea').first()).toHaveValue('');
}
const answer = (page: Page) => page.locator('.uploader');

/** A ZIP that holds no Finale score: the converter's own refusal shows that it loaded and ran. */
const NOT_FINALE = Buffer.from(
	'UEsDBBQAAAAAAAy5mF1g+bApJQAAACUAAAAKAAAAc2NvcmUubXNjeDxtdXNlU2NvcmUgdmVyc2lvbj0iNC4wIj48L211c2VTY29yZT5QSwMEFAAAAAAADLmYXYMW3IwBAAAAAQAAAAkAAABzY29yZS5kYXR4UEsDBBQAAAAAAAy5mF3UHNEBBAAAAAQAAAAUAAAATm90YXRpb25NZXRhZGF0YS54bWw8YS8+UEsBAhQDFAAAAAAADLmYXWD5sCklAAAAJQAAAAoAAAAAAAAAAAAAAIABAAAAAHNjb3JlLm1zY3hQSwECFAMUAAAAAAAMuZhdgxbcjAEAAAABAAAACQAAAAAAAAAAAAAAgAFNAAAAc2NvcmUuZGF0UEsBAhQDFAAAAAAADLmYXdQc0QEEAAAABAAAABQAAAAAAAAAAAAAAIABdQAAAE5vdGF0aW9uTWV0YWRhdGEueG1sUEsFBgAAAAADAAMAsQAAAKsAAAAAAA==',
	'base64'
);

test('after one visit online, every part of Ilya opens offline', async ({ context }) => {
	test.setTimeout(300_000);
	ilya = await serveBuiltIlya();
	const page = await visitOnce(context);
	await goOffline(context, page);

	await test.step('a poem in a PDF', async () => {
		await intake(page).setInputFiles(`${FIXTURES}/two-lines-of-a-poem.pdf`);
		await expect(page.locator('textarea').first()).toHaveValue(/мгновенье/, { timeout: 60_000 });
	});
	await test.step('an iPhone photo of a poem', async () => {
		await page.locator('textarea').first().fill('');
		await intake(page).setInputFiles(`${FIXTURES}/poem-page.heic`);
		await expect(page.locator('textarea').first()).toHaveValue(/[а-я]{4}/, { timeout: 120_000 });
	});
	await test.step('a MuseScore file', async () => {
		await intake(page).setInputFiles(`${FIXTURES}/one-bar.mscz`);
		await expect(answer(page)).toContainText('Format: MuseScore', { timeout: 60_000 });
	});
	await test.step('a Finale file', async () => {
		await intake(page).setInputFiles({ name: 'song.musx', mimeType: 'application/zip', buffer: NOT_FINALE });
		await expect(answer(page)).toContainText('Ilya can usually read .musx files, but it can’t read this one.', { timeout: 60_000 });
	});
	await test.step('the first score from a photo: Ilya says what it needs', async () => {
		await intake(page).setInputFiles(`${FIXTURES}/staff-page.heic`);
		await expect(answer(page)).toContainText('Ilya needs the internet to read your first photo or PDF on this device.', { timeout: 60_000 });
	});
	// The broken PDF stands between the two that get the same answer, so each answer is known for the file it belongs to.
	await test.step('a PDF that is broken, and the first score from a PDF', async () => {
		await intake(page).setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\nnothing') });
		await expect(answer(page)).toContainText('could not open that PDF', { timeout: 60_000 });
		await intake(page).setInputFiles(SCORE_PDF);
		await expect(answer(page)).toContainText('Ilya needs the internet to read your first photo or PDF on this device.', { timeout: 60_000 });
	});
	await test.step('GUIDE and LEARN', async () => {
		for (const [name, first] of [[/^guide$/i, 'guide-start'], [/^learn$/i, 'learn-title']] as const) {
			await page.getByRole('button', { name }).or(page.getByRole('tab', { name })).or(page.getByRole('link', { name })).first().click();
			await expect(page.locator(`[data-screen="${first}"]`)).toBeVisible();
		}
	});
});

test('a part that never arrived says so, in French, and the page stays', async ({ context }) => {
	test.setTimeout(240_000);
	ilya = await serveBuiltIlya(/^\/heif\/libheif\.wasm$|^\/denigma_wasm_mnx\.js$/);
	const page = await visitOnce(context, 'fr', ['/denigma_wasm_mnx.js', '/heif/libheif.wasm']);
	await goOffline(context, page);
	let loads = 0;
	page.on('load', () => loads++);
	for (const file of [`${FIXTURES}/staff-page.heic`, { name: 'song.musx', mimeType: 'application/zip', buffer: NOT_FINALE }]) {
		await intake(page).setInputFiles(file);
		await expect(answer(page)).toContainText('Cette partie d’Ilya n’est pas encore sur votre appareil.', { timeout: 60_000 });
		await answer(page).getByRole('button').click();
	}
	expect(loads, 'a page that loads again drops the singer’s file').toBe(0);
});

test('a photo of a poem says so where neither model that reads it arrived, and does not wait for ever', async ({ context }) => {
	test.setTimeout(240_000);
	ilya = await serveBuiltIlya(/\.traineddata(\.gz)?$/);
	const page = await visitOnce(context, 'en', ['/omr/models/underlay/rus.traineddata.gz', '/omr/models/underlay/rus_prereform_r2_29000.traineddata']);
	await goOffline(context, page);
	await intake(page).setInputFiles(`${FIXTURES}/poem-page.heic`);
	await expect(answer(page)).toContainText('Ilya needs the internet to read your first photo or PDF on this device.', { timeout: 60_000 });
});

// The PDF was blamed: "could not open that PDF", with a word about passwords, or "consider printing it".
for (const [part, withheld, pdfs] of [
	['worker', /\/workers\/pdf-worker-/, [POEM_PDF, SCORE_PDF]],
	['picture decoders', /^\/pdfjs-wasm\//, [SCORE_PDF]],
] as const)
	test(`offline before the PDF reader’s ${part} arrived, Ilya does not blame the PDF`, async ({ context }) => {
		test.setTimeout(240_000);
		ilya = await serveBuiltIlya(withheld);
		const list = JSON.parse(readFileSync('build/offline-files.json', 'utf8')) as { files: Record<string, string> };
		const page = await visitOnce(context, 'en', Object.keys(list.files).filter((url) => withheld.test(url)));
		await goOffline(context, page);
		for (const pdf of pdfs) {
			await intake(page).setInputFiles(pdf);
			await expect(answer(page)).toContainText('This part of Ilya isn’t on your device yet.', { timeout: 60_000 });
			await answer(page).getByRole('button').click();
		}
	});

test('on a cellular connection, Ilya keeps words and music, and leaves the rest for wifi', async ({ context }) => {
	test.setTimeout(240_000);
	ilya = await serveBuiltIlya();
	await context.addInitScript(() => {
		const link = Object.assign(new EventTarget(), { type: 'cellular', effectiveType: '4g', saveData: false });
		Object.defineProperty(navigator, 'connection', { get: () => link });
	});
	const page = await context.newPage();
	await page.addInitScript(() => localStorage.setItem('ilya:welcomeSeen', '1'));
	await page.addInitScript(() => localStorage.setItem('ilya:firstPageSeen', '1'));
	await open(page);
	const kept = (url: string) => page.evaluate(async (u) => !!(await caches.match(u)), url);
	const light = () =>
		page.evaluate(async () => {
			const list = await caches.match('/offline-files.json');
			const { light } = (await list?.json()) ?? { light: [''] };
			return Promise.all((light as string[]).map((u) => caches.match(u))).then((all) => all.every(Boolean));
		});
	await expect.poll(light, { timeout: 60_000 }).toBe(true);
	await page.waitForTimeout(1500);
	for (const url of ['/heif/libheif.wasm', '/denigma_wasm_mnx.wasm', '/omr/models/underlay/rus.traineddata.gz']) expect(await kept(url), url).toBe(false);

	await context.setOffline(true);
	await ilya.stop();
	await open(page);
	await intake(page).setInputFiles('../../packages/score-parser/src/fixtures/row126-song1-bars-9-10.musicxml');
	await expect(answer(page)).toContainText('Format: MusicXML', { timeout: 60_000 });
	// Bravura is loaded first and Finale Maestro after it: without either, the page falls back to drawn shapes.
	await expect.poll(() => page.evaluate(() => [...document.fonts].filter((f) => /Bravura|Maestro/.test(f.family)).map((f) => f.status))).toEqual(['loaded', 'loaded']);
});

test('on an iPhone, which never names its connection, Ilya keeps what the singer has used', async ({ browser }) => {
	test.setTimeout(300_000);
	ilya = await serveBuiltIlya();
	const { defaultBrowserType: _, ...iPhone } = devices['iPhone 13'];
	const context = await browser.newContext(iPhone);
	await context.addInitScript(() => {
		Object.defineProperty(navigator, 'connection', { get: () => undefined });
		localStorage.setItem('ilya:welcomeSeen', '1');
		localStorage.setItem('ilya:firstPageSeen', '1');
		localStorage.setItem('ilya:language', 'en');
	});
	const page = await context.newPage();
	await open(page);
	// The one visit with a connection: a poem in a PDF and a MuseScore file, and nothing else.
	await intake(page).setInputFiles(`${FIXTURES}/two-lines-of-a-poem.pdf`);
	await expect(page.locator('textarea').first()).toHaveValue(/мгновенье/, { timeout: 60_000 });
	await intake(page).setInputFiles(`${FIXTURES}/one-bar.mscz`);
	await expect(answer(page)).toContainText('Format: MuseScore', { timeout: 60_000 });
	await expect.poll(() => missing(page).then((m) => m.some((url) => /webmscore/.test(url))), { timeout: 60_000 }).toBe(false);
	expect(await missing(page)).toEqual(expect.arrayContaining(['/heif/libheif.wasm', '/denigma_wasm_mnx.wasm', '/omr/models/underlay/rus.traineddata.gz']));

	await goOffline(context, page);
	await emptyLibrary(page);
	await intake(page).setInputFiles(`${FIXTURES}/two-lines-of-a-poem.pdf`);
	await expect(page.locator('textarea').first()).toHaveValue(/мгновенье/, { timeout: 60_000 });
	await intake(page).setInputFiles(`${FIXTURES}/one-bar.mscz`);
	await expect(answer(page)).toContainText('Format: MuseScore', { timeout: 60_000 });
	await intake(page).setInputFiles({ name: 'song.musx', mimeType: 'application/zip', buffer: NOT_FINALE });
	await expect(answer(page)).toContainText('This part of Ilya isn’t on your device yet.', { timeout: 60_000 });
	await context.close();
});

test('the rest arrives once the singer is on wifi', async ({ context }) => {
	test.setTimeout(240_000);
	ilya = await serveBuiltIlya();
	await context.addInitScript(() => {
		const link = Object.assign(new EventTarget(), { type: 'cellular' });
		Object.defineProperty(navigator, 'connection', { get: () => link });
	});
	const page = await context.newPage();
	await open(page);
	await expect.poll(() => missing(page).then((m) => m.length > 0 && m[0] !== '/offline-files.json'), { timeout: 60_000 }).toBe(true);
	await page.evaluate(() => {
		const link = (navigator as unknown as { connection: EventTarget }).connection;
		Object.assign(link, { type: 'wifi' }).dispatchEvent(new Event('change'));
	});
	await expect.poll(() => missing(page), { timeout: 120_000 }).toEqual([]);
});

test('Refresh empties the stored files, and the next load keeps them again', async ({ context }) => {
	test.setTimeout(240_000);
	ilya = await serveBuiltIlya();
	const page = await visitOnce(context);
	await page.evaluate(async () => { for (const key of await caches.keys()) await caches.delete(key); }); // as refreshToNewVersion does
	await open(page);
	await expect.poll(() => missing(page), { timeout: 120_000 }).toEqual([]);
});

for (const language of ['en', 'fr'] as const) {
	test(`GUIDE says so when it does not arrive (${language})`, async ({ context }) => {
		ilya = await serveBuiltIlya(/GuideContent/); // one file of the shell: the worker does not install, so nothing is kept
		await context.addInitScript((lang) => {
			localStorage.setItem('ilya:welcomeSeen', '1');
			localStorage.setItem('ilya:firstPageSeen', '1');
			localStorage.setItem('ilya:language', lang);
			sessionStorage.setItem('ilya-chunk-reload', '1'); // the one automatic reload is spent
		}, language);
		const page = await context.newPage();
		await open(page);
		await page.getByRole('button', { name: /^guide$/i }).or(page.getByRole('tab', { name: /^guide$/i })).or(page.getByRole('link', { name: /^guide$/i })).first().click();
		await expect(page.getByText(language === 'en' ? 'isn’t on your device yet' : 'n’est pas encore sur votre appareil')).toBeVisible();
	});
}
