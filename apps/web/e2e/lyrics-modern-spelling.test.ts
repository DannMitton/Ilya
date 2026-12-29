/**
 * LYRICS IN MODERN SPELLING (Dann 2026-11-05: "Lyrics should always work in modern spelling only"). A score printed before 1918 fills the field. The
 * song keeps the print's letters; the field shows today's.
 */
import { expect, test, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const SCORE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';
const OLD = /[ѣіѳѵ]|ъ(?!\p{L})/iu;
const field = (page: Page) => page.locator('textarea.text-input');
const stored = (page: Page) =>
	page.evaluate(async () => {
		const done = <T>(request: IDBRequest<T>) => new Promise<T>((yes, no) => ((request.onsuccess = () => yes(request.result)), (request.onerror = () => no(request.error))));
		const db = await done(indexedDB.open('ilya-library'));
		const songs = (await done(db.transaction('songs').objectStore('songs').getAll())) as { poem: string }[];
		db.close();
		return songs.map((s) => s.poem).join('\n');
	});

test('a score in the old spelling: LYRICS is modern, an edit keeps the other words’ own letters, and a reload changes neither', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(SCORE);
	await page.locator('#intake-tab-lyrics').click();
	await expect(field(page)).toHaveValue(/^Средь шумного бала/, { timeout: 30_000 });
	await expect(page.getByTestId('poem-library-card')).toBeVisible({ timeout: 30_000 });
	await page.waitForTimeout(1500);
	const shown = await field(page).inputValue();
	expect(shown).not.toMatch(OLD);
	const placed = await page.locator('.paper-container [data-word-index]').count();
	expect(placed).toBeGreaterThan(20);

	// Typed key by key in the middle: the caret stays where it was put, and nothing turns old on the way in.
	const at = shown.indexOf('бала');
	await field(page).click();
	expect(await field(page).inputValue()).toBe(shown);
	await field(page).evaluate((el: HTMLTextAreaElement, i) => el.setSelectionRange(i, i), at);
	await page.keyboard.type('милаго ', { delay: 60 });
	await expect(field(page)).toHaveValue(shown.slice(0, at) + 'милаго ' + shown.slice(at));
	expect(await field(page).evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(at + 'милаго '.length);
	await page.waitForTimeout(3000);
	const kept = await stored(page);
	expect(kept).toMatch(/^Средь шумнаго милаго бала/);
	expect(kept).toMatch(OLD);

	await page.reload();
	await waitForDictionary(page);
	await expect(field(page)).toHaveValue(shown.slice(0, at) + 'милого ' + shown.slice(at));
	await page.waitForTimeout(3000);
	expect(await stored(page)).toBe(kept);
});

test('a poem file in the old spelling: POEM is modern, and its own spelling is one tap away', async ({ page }) => {
	const POEM = 'Гдѣ ты, звѣздочка?\nАхъ, гдѣ ты, ясная?\nИль покинула друга милаго?';
	const MODERN = 'Где ты, звездочка?\nАх, где ты, ясная?\nИль покинула друга милого?';
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles({ name: 'poem.txt', mimeType: 'text/plain', buffer: Buffer.from(POEM) });
	await page.locator('#intake-tab-poem').click();
	await expect(field(page)).toHaveValue(MODERN, { timeout: 20_000 });
	await page.getByRole('button', { name: 'Show original spelling' }).click();
	await expect(field(page)).toHaveValue(POEM);
	const back = page.getByRole('button', { name: 'Show modern spelling' });
	await expect(back).toBeFocused();
	await back.click();
	await expect(field(page)).toHaveValue(MODERN);

	// An edit in the modern spelling leaves the other words' own spelling beneath it.
	await field(page).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, 0));
	await field(page).pressSequentially('О, ', { delay: 40 });
	await expect(field(page)).toHaveValue('О, ' + MODERN);
	await page.waitForTimeout(3000);
	await page.reload();
	await waitForDictionary(page);
	await page.locator('#intake-tab-poem').click();
	await expect(field(page)).toHaveValue('О, ' + MODERN);
	await page.getByRole('button', { name: 'Show original spelling' }).click();
	await expect(field(page)).toHaveValue('О, ' + POEM);
	await page.locator('#intake-tab-lyrics').click();
	await expect(page.getByRole('button', { name: /spelling/ })).toHaveCount(0);
});

test('a modern poem offers no other spelling', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('#intake-tab-poem').click();
	await field(page).fill('Средь шумного бала, случайно');
	await page.waitForTimeout(1000);
	await expect(page.getByRole('button', { name: /spelling/ })).toHaveCount(0);
});

const POEM = 'Онъ всѣ видитъ,\nАхъ, гдѣ ты, ясная?';
const MODERN = 'Он все видит,\nАх, где ты, ясная?';
const spelling = (page: Page) => page.getByRole('button', { name: /spelling/ });
async function openPoem(page: Page): Promise<void> {
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('#intake-tab-poem').click();
}
async function paste(page: Page, text: string): Promise<void> {
	await page.evaluate((t) => navigator.clipboard.writeText(t), text);
	await field(page).focus();
	await page.keyboard.press('ControlOrMeta+V');
}
const storedPoem = (page: Page) =>
	page.evaluate(async () => {
		const done = <T>(request: IDBRequest<T>) => new Promise<T>((yes, no) => ((request.onsuccess = () => yes(request.result)), (request.onerror = () => no(request.error))));
		const db = await done(indexedDB.open('ilya-library'));
		const songs = (await done(db.transaction('songs').objectStore('songs').getAll())) as { publishedPoem?: string }[];
		db.close();
		return songs.map((s) => s.publishedPoem ?? '').join('\n');
	});

test('a pasted poem in the old spelling is modern at once, and the switch’s first press shows the letters it came with', async ({ page }) => {
	await openPoem(page);
	await paste(page, POEM);
	await expect(field(page)).toHaveValue(MODERN);
	expect(await field(page).evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(MODERN.length);
	for (let n = 0; n < 2; n++) {
		await expect(spelling(page)).toHaveText('Show original spelling');
		await spelling(page).click();
		await expect(field(page)).toHaveValue(POEM);
		await expect(spelling(page)).toHaveText('Show modern spelling');
		await spelling(page).click();
		await expect(field(page)).toHaveValue(MODERN);
	}
	await expect.poll(() => storedPoem(page), { timeout: 10_000 }).toBe(POEM);
});

test('undo takes a pasted poem out again, redo brings it back, and each text keeps the letters the song had for it', async ({ page }) => {
	await openPoem(page);
	await field(page).click();
	await page.keyboard.type('Средь ');
	await paste(page, POEM);
	await expect(field(page)).toHaveValue('Средь ' + MODERN);
	await page.keyboard.press('ControlOrMeta+Z');
	await expect(field(page)).toHaveValue('Средь ');
	await page.keyboard.press('ControlOrMeta+Shift+Z');
	await expect(field(page)).toHaveValue('Средь ' + MODERN);

	// Another poem takes the whole field, and an undo brings the first one back with its «всѣ».
	await page.keyboard.press('ControlOrMeta+A');
	await paste(page, 'Тучей черною, другъ');
	await expect(field(page)).toHaveValue('Тучей черною, друг');
	await page.keyboard.press('ControlOrMeta+Z');
	await expect(field(page)).toHaveValue('Средь ' + MODERN);
	await expect.poll(() => storedPoem(page), { timeout: 10_000 }).toBe('Средь ' + POEM);
});

test('where the browser refuses the old paste command, the words still arrive, in modern letters', async ({ page }) => {
	await page.addInitScript(() => (document.execCommand = () => false));
	await openPoem(page);
	await field(page).click();
	await page.keyboard.type('Средь бала');
	await field(page).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(6, 6));
	await paste(page, POEM + '\n');
	await expect(field(page)).toHaveValue('Средь ' + MODERN + '\nбала');
	expect(await field(page).evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart))).toBe('бала');
	await spelling(page).click();
	await expect(field(page)).toHaveValue('Средь ' + POEM + '\nбала');
});

test('old letters that are typed stand until the singer leaves the field, and a press on the switch is answered as it reads', async ({ page }) => {
	await openPoem(page);
	await field(page).click();
	await page.keyboard.type('Ахъ, гдѣ ты, ясная?');
	await expect(field(page)).toHaveValue('Ахъ, гдѣ ты, ясная?');
	await expect(spelling(page)).toHaveText('Show modern spelling');
	await spelling(page).click();
	await expect(field(page)).toHaveValue('Ах, где ты, ясная?');
	await expect(spelling(page)).toHaveText('Show original spelling');

	await field(page).focus();
	await field(page).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(el.value.length, el.value.length));
	await page.keyboard.type(' Другъ');
	await expect(field(page)).toHaveValue('Ах, где ты, ясная? Другъ');
	await page.keyboard.press('Tab');
	await expect(field(page)).toHaveValue('Ах, где ты, ясная? Друг');
	await expect(field(page)).not.toBeFocused();
	await expect.poll(() => storedPoem(page), { timeout: 10_000 }).toBe('Ахъ, гдѣ ты, ясная? Другъ');

	// LYRICS too.
	await page.locator('#intake-tab-lyrics').click();
	await field(page).fill('Ахъ');
	await expect(field(page)).toHaveValue('Ахъ');
	await field(page).blur();
	await expect(field(page)).toHaveValue('Ах');
});

test('after the switch, the keyboard comes back to the word the singer left, and a press puts the caret where it lands', async ({ page }) => {
	await openPoem(page);
	await paste(page, 'Ахъ, гдѣ ты, другъ милый?');
	await expect(field(page)).toHaveValue('Ах, где ты, друг милый?');
	const rest = () => field(page).evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart));
	const middle = 'Ах, где ты, '.length;
	await field(page).evaluate((el: HTMLTextAreaElement, at) => el.setSelectionRange(at, at), middle);
	await spelling(page).click();
	await expect(field(page)).toHaveValue('Ахъ, гдѣ ты, другъ милый?');
	await expect(field(page)).not.toBeFocused();
	for (let i = 0; i < 12 && !(await field(page).evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
	await expect(field(page)).toBeFocused();
	expect(await rest()).toBe('другъ милый?');

	await spelling(page).click();
	await spelling(page).click();
	await spelling(page).click();
	await field(page).focus();
	expect(await rest()).toBe('друг милый?');

	await spelling(page).click();
	const box = (await field(page).boundingBox())!;
	await page.mouse.click(box.x + box.width - 40, box.y + 24);
	expect(await rest()).toBe('');
});

test('TEXT’s page follows POEM’s switch, on screen and in print, and only its Russian line changes', async ({ page }) => {
	const russian = page.locator('.paper-container [data-word-index] .cyrillic-row');
	const rest = page.locator('.paper-container [data-word-index] :is(.ipa-row, .gloss-row, .icon-area)');
	const read = async (of: typeof russian) => (await of.allTextContents()).map((s) => s.trim());
	await openPoem(page);
	await paste(page, 'Гдѣ ты, звѣздочка?\nТучей черною');
	await expect.poll(() => read(russian)).toEqual(['Где', 'ты,', 'звёздочка?', 'Тучей', 'чёрною']);
	const before = await read(rest);
	await spelling(page).click();
	const original = ['Гдѣ', 'ты,', 'звѣздочка?', 'Тучей', 'черною'];
	await expect.poll(() => read(russian)).toEqual(original);
	expect(await read(rest)).toEqual(before);
	await page.emulateMedia({ media: 'print' });
	await expect(russian.first()).toBeVisible();
	expect(await read(russian)).toEqual(original);
	await page.emulateMedia({ media: 'screen' });
	await spelling(page).click();
	await expect.poll(() => read(russian)).toEqual(['Где', 'ты,', 'звёздочка?', 'Тучей', 'чёрною']);
	await spelling(page).click();
	await expect.poll(() => read(russian)).toEqual(original);
	await page.waitForTimeout(2000);
	await page.reload(); // modern is always the start
	await waitForDictionary(page);
	await expect.poll(() => read(russian)).toEqual(['Где', 'ты,', 'звёздочка?', 'Тучей', 'чёрною']);
});

test('a score and a poem with the same words: TEXT’s page follows POEM’s switch, and LYRICS stays modern', async ({ page }) => {
	const russian = page.locator('.paper-container [data-word-index] .cyrillic-row');
	const start = async () => (await russian.allTextContents()).slice(0, 4).map((s) => s.trim()).join(' ');
	await page.goto('/');
	await waitForDictionary(page);
	await page.locator('input[type="file"].hidden-input').setInputFiles(SCORE);
	await page.locator('#intake-tab-lyrics').click();
	await expect(field(page)).toHaveValue(/^Средь шумного бала/, { timeout: 30_000 });
	await expect(page.getByTestId('poem-library-card')).toBeVisible({ timeout: 30_000 });
	await page.waitForTimeout(1500);
	const sung = await stored(page); // the score's own words, in the old spelling
	await page.locator('#intake-tab-poem').click();
	await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.evaluate((t) => navigator.clipboard.writeText(t), sung);
	await field(page).focus();
	await page.keyboard.press('ControlOrMeta+A');
	await page.keyboard.press('ControlOrMeta+V');
	await expect(page.locator('#text-source')).toHaveCount(0); // the same words
	await expect.poll(start).toBe('Средь шумного бала случайно,');
	await spelling(page).click();
	await expect.poll(start).toBe('Средь шумнаго бала случайно,');
	await page.locator('#intake-tab-lyrics').click();
	await expect.poll(start).toBe('Средь шумного бала случайно,');
	await expect(field(page)).toHaveValue(/^Средь шумного бала/);
	await page.locator('#intake-tab-poem').click();
	await expect.poll(start).toBe('Средь шумнаго бала случайно,');
	await spelling(page).click();
	await expect.poll(start).toBe('Средь шумного бала случайно,');
});
