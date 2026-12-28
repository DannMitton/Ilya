/**
 * QUEUE row 108 B, tests y, bb, and the second half of cc, at phone width
 * (`input-views.test.ts`'s pattern). Run: `playwright test --project=phone relining`.
 *
 * y: drop «Within Four Walls», paste the stand-in poem (the file's own words in
 * lines of seven) into Poem: Lyrics is read back in six lines and the seats in
 * IndexedDB keep their notes and their text. bb: the same poem typed key by key
 * lays Lyrics out, and the Text region is not rebuilt until the quiet pause.
 * cc: five letters typed into Lyrics on a seated song rebuild Text once.
 */
import { test, expect, type Page } from '@playwright/test';
import { raiseControls, declineLibraryPoem } from './phone-view'; // lane 148: fixes 1 and 2; lane 154: the poem library's fill

// Seen in the browser (step 10): Lyrics here splits into 39 tokens on ' ', so 7,7,7,7,7,4, where the unit tests' `oneLine` (the same score) has 38 (7,7,7,7,7,3):
// the browser's fill does not keep the no-break space of «в\u00A0бьющемся». Why is NOT ESTABLISHED.
const FIXTURE = 'src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';

type Seats = Record<string, { kind: string; cyrillic?: string }>;

async function seats(page: Page): Promise<Seats> {
	return page.evaluate(async () => {
		const db = await new Promise<IDBDatabase>((res) => {
			const q = indexedDB.open('ilya-library');
			q.onsuccess = () => res(q.result);
		});
		const all = await new Promise<{ pairings?: Record<string, never> }[]>((res) => {
			const q = db.transaction('songs').objectStore('songs').getAll();
			q.onsuccess = () => res(q.result);
		});
		db.close();
		return (all[0]?.pairings ?? {}) as never;
	});
}
const view = (s: Seats) => Object.fromEntries(Object.entries(s).map(([k, p]) => [k, p.kind === 'syllable' ? p.cyrillic : p.kind]));

async function dropScore(page: Page) {
	await page.goto('/');
	await page.waitForFunction(() => {
		const t = document.querySelector<HTMLTextAreaElement>('textarea.text-input');
		return t?.dataset.dictionary === 'settled';
	}, undefined, { timeout: 60_000 });
	await page.getByRole('button', { name: /^(controls|les commandes)$/i }).first().tap();
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await expect.poll(async () => Object.values(await seats(page)).filter((p) => p.kind === 'syllable').length, { timeout: 120_000 }).toBeGreaterThanOrEqual(96);
	await page.waitForTimeout(2500);
	await declineLibraryPoem(page); // «Within Four Walls» is in the poem library: the drop fills POEM and re-lines LYRICS (lane 154)
	await page.locator('#intake-tab-lyrics').tap();
}

const lyrics = (page: Page) => page.locator('textarea.text-input').inputValue();
const lineCount = (text: string) => text.trim().split('\n').length;
const standIn = (words: string[]) => Array.from({ length: Math.ceil(words.length / 7) }, (_, i) => words.slice(i * 7, i * 7 + 7).join(' ')).join('\n');

/** Records when the Text region (the word stacks) is rebuilt, in ms since the page loaded, and what the field held at that moment. */
async function watchText(page: Page) {
	await page.evaluate(() => {
		const w = window as unknown as { __textRebuilds: number[]; __fieldAt: string[] };
		w.__textRebuilds = [];
		w.__fieldAt = [];
		new MutationObserver((batch) => {
			if (batch.some((m) => (m.target as Element).closest?.('[data-word-index]') || [...m.addedNodes].some((n) => (n as Element).closest?.('[data-word-index]') || (n as Element).querySelector?.('[data-word-index]')))) {
				w.__textRebuilds.push(performance.now());
				w.__fieldAt.push(document.querySelector<HTMLTextAreaElement>('textarea.text-input')?.value ?? '');
			}
		}).observe(document.body, { subtree: true, childList: true, characterData: true });
	});
}
/** Rebuild bursts: mutation batches closer than 150 ms count as one. Each carries what the field held when the burst began. */
async function bursts(page: Page): Promise<number[]> {
	return (await burstsWithField(page)).map((b) => b.at);
}
async function burstsWithField(page: Page): Promise<{ at: number; field: string }[]> {
	const { times, fields } = await page.evaluate(() => {
		const w = window as unknown as { __textRebuilds: number[]; __fieldAt: string[] };
		return { times: w.__textRebuilds, fields: w.__fieldAt };
	});
	const out: { at: number; field: string }[] = [];
	times.forEach((t, i) => {
		if (out.length === 0 || t - out[out.length - 1].at > 150) out.push({ at: t, field: fields[i] });
	});
	return out;
}
/** The words of a text as the poem comparison reads them: case, ё, and punctuation set aside. */
const foldedWords = (text: string) => text.toLowerCase().replace(/ё/g, 'е').split(/\s+/).map((w) => w.replace(/[^\p{L}-]/gu, '')).filter((w) => w !== '');

test('y. a poem pasted into Poem lays Lyrics out in its lines and moves no seat', async ({ page }) => {
	test.setTimeout(240_000);
	await dropScore(page);
	const one = await lyrics(page);
	expect(lineCount(one), 'the drop leaves one line').toBe(1);
	const before = await seats(page);
	const words = one.trim().split(/\s+/);
	await page.locator('#intake-tab-poem').tap();
	await page.locator('textarea.text-input').fill(standIn(words));
	await page.waitForTimeout(3500);
	await page.locator('#intake-tab-lyrics').tap();
	const after = await lyrics(page);
	expect(after.trim().split('\n').map((l) => l.split(' ').length)).toEqual([7, 7, 7, 7, 7, 4]);
	expect(Object.keys(await seats(page)).sort()).toEqual(Object.keys(before).sort());
	expect(view(await seats(page))).toEqual(view(before));

	// The field's own undo (section 5, item 6): one ControlOrMeta+Z in Lyrics. Reported, not asserted.
	await page.locator('textarea.text-input').focus();
	await page.keyboard.press('ControlOrMeta+z');
	await page.waitForTimeout(800);
	const undone = await lyrics(page);
	console.log(`UNDO field: lines after Control+Z = ${lineCount(undone)} (before ${lineCount(after)}); same words = ${undone.split(/\s+/).join(' ') === after.split(/\s+/).join(' ')}`);
	expect(Object.keys(await seats(page)).length).toBe(Object.keys(before).length);
});

test('bb. a poem typed key by key lays Lyrics out after the pause, and Text is not rebuilt before it', async ({ page }) => {
	test.setTimeout(240_000);
	await dropScore(page);
	const words = (await lyrics(page)).trim().split(/\s+/);
	const before = await seats(page);
	await page.locator('#intake-tab-poem').tap();
	await watchText(page);
	await page.locator('textarea.text-input').pressSequentially(standIn(words), { delay: 4 });
	const lastKey = await page.evaluate(() => performance.now());
	await page.waitForTimeout(4000);
	/* RULED BY THE DESK (2026-12-14, lane 154) against Dann's 2026-09-07 ruling, "while typing, transcribe after a short pause, never per
	   keystroke": TEXT may redraw ONCE before the last key, and only at the moment the typed words equal LYRICS'. That is TEXT going back to
	   LYRICS when the two texts agree (`shownWitness`, `text/witness-lines.ts`); nothing is transcribed. Any earlier redraw still fails. */
	const during = (await burstsWithField(page)).filter((b) => b.at < lastKey);
	expect(during.length, 'at most one redraw of Text while the poem is being typed').toBeLessThanOrEqual(1);
	for (const b of during) expect(foldedWords(b.field), 'the one redraw comes only once the typed words equal LYRICS').toEqual(foldedWords(words.join(' ')));
	await page.locator('#intake-tab-lyrics').tap();
	expect((await lyrics(page)).trim().split('\n').map((l) => l.split(' ').length)).toEqual([7, 7, 7, 7, 7, 4]);
	expect(view(await seats(page))).toEqual(view(before));
});

test('bb2. a typed poem with one word changed never matches LYRICS, so Text is not redrawn while it is typed', async ({ page }) => {
	test.setTimeout(240_000);
	await dropScore(page);
	const words = (await lyrics(page)).trim().split(/\s+/);
	const changed = [...words];
	changed[10] = 'слово'; // one word of the poem's middle line differs from LYRICS (lane 154, the desk's second case)
	await page.locator('#intake-tab-poem').tap();
	await watchText(page);
	await page.locator('textarea.text-input').pressSequentially(standIn(changed), { delay: 4 });
	const lastKey = await page.evaluate(() => performance.now());
	await page.waitForTimeout(4000);
	expect((await bursts(page)).filter((t) => t < lastKey), 'no redraw of Text while a poem that differs is typed').toEqual([]);
});

test('cc. five letters typed into Lyrics on a seated song rebuild Text once, after the pause', async ({ page }) => {
	test.setTimeout(240_000);
	await dropScore(page);
	await watchText(page);
	const ta = page.locator('textarea.text-input');
	await ta.click();
	await page.keyboard.press('Control+End');
	await page.keyboard.type(' ');
	await page.keyboard.type('абвгд', { delay: 60 });
	const lastKey = await page.evaluate(() => performance.now());
	await page.waitForTimeout(4000);
	const rebuilt = await bursts(page);
	console.log(`TYPING: rebuild bursts = ${rebuilt.length}, first ${rebuilt.length ? Math.round(rebuilt[0] - lastKey) : 'none'} ms after the last key`);
	expect(rebuilt.filter((t) => t < lastKey), 'none while typing').toEqual([]);
	expect(rebuilt).toHaveLength(1);
});
