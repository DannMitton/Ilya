/** The old song's words, when a new score replaces it (Dann 2026-12-26): kept where they match, cleared where they do not, and asked about where the score has none. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { waitForDictionary } from './helpers';

const read = (name: string) => readFileSync(join(process.cwd(), 'src/lib/score/ingestion/fixtures', name), 'utf8');
const SUNLESS = read('sunless-01-engraved.musicxml');
const OTHER = read('tchaikovsky-op38-3-voice.musicxml');
/** The same song from another copy: a bar later, and one word misread. */
const [FIRST] = /<measure[\s\S]*?<\/measure>/.exec(SUNLESS)!;
const REST = FIRST.replace(/<note[\s\S]*<\/note>/, '<note><rest measure="yes"/><duration>4</duration><voice>1</voice></note>');
const COPY = SUNLESS.replace(FIRST, () => REST + FIRST).replace('>тес<', '>тек<');
const WORDLESS = COPY.replace(/<lyric[\s\S]*?<\/lyric>/g, '');

const field = (page: Page) => page.locator('textarea.text-input');
const view = (page: Page, name: 'poem' | 'lyrics') => page.locator(`#intake-tab-${name}`).click();
const button = (page: Page, name: string) => page.getByRole('dialog').getByRole('button', { name });
const drop = (page: Page, name: string, xml: string) => page.locator('input[type="file"].hidden-input').setInputFiles({ name, mimeType: 'application/xml', buffer: Buffer.from(xml) });

async function replaceWith(page: Page, name: string, xml: string, replace = 'Replace this song'): Promise<string> {
	await page.goto('/');
	await waitForDictionary(page);
	await drop(page, 'sunless.musicxml', SUNLESS);
	await expect(page.getByTestId('poem-library-card')).toBeVisible({ timeout: 30_000 });
	await view(page, 'lyrics');
	const words = await field(page).inputValue();
	expect(words).toContain('Комнатка');
	await drop(page, name, xml);
	await expect(button(page, replace)).toBeVisible({ timeout: 30_000 });
	return words;
}

test('another song: the warning names the poem and lyrics, and both give way to the new score’s words', async ({ page }) => {
	await replaceWith(page, 'other.musicxml', OTHER);
	await expect(page.getByRole('dialog')).toContainText('its poem, its lyrics, its score');
	await button(page, 'Replace this song').click();
	await expect(field(page)).toHaveValue(/^Средь шумного/, { timeout: 20_000 });
	await expect(page.getByTestId('poem-library-card')).toContainText('Толстой', { timeout: 20_000 });
	await view(page, 'poem');
	await expect(field(page)).toHaveValue(/^Средь шумного бала/);
	await expect(page.locator('body')).not.toContainText('Комнатка');
	// And it is what is stored.
	await page.waitForTimeout(2500);
	await page.reload();
	await waitForDictionary(page);
	await view(page, 'lyrics');
	await expect(field(page)).toHaveValue(/^Средь шумного/);
});

/** The song trial of 2026-12-26 found this one: with nothing placed, no syllable could lose its note, and the other score came in with no question. */
test('another song, where no syllable was ever placed: the same warning', async ({ page }) => {
	await page.goto('/');
	await waitForDictionary(page);
	await drop(page, 'sunless.musicxml', SUNLESS);
	await expect(page.getByTestId('poem-library-card')).toBeVisible({ timeout: 30_000 });
	await page.waitForTimeout(2500);
	await page.goto('/favicon.png'); // the stored song is changed while no Ilya is open to save over it
	const emptied = await page.evaluate(async () => {
		const done = <T>(request: IDBRequest<T>) => new Promise<T>((yes, no) => ((request.onsuccess = () => yes(request.result)), (request.onerror = () => no(request.error))));
		let placed = 0;
		for (const { name } of await indexedDB.databases()) {
			const db = await done(indexedDB.open(name!));
			for (const store of db.objectStoreNames) {
				const at = db.transaction(store, 'readwrite').objectStore(store);
				for (const record of await done(at.getAll())) {
					if (!record?.pairings || at.keyPath === null) continue;
					placed += Object.keys(record.pairings).length;
					await done(at.put({ ...record, pairings: {} }));
				}
			}
			db.close();
		}
		return placed;
	});
	expect(emptied).toBeGreaterThan(0);
	await page.goto('/');
	await waitForDictionary(page);
	await expect(page.locator('.receipt-score')).toContainText('sunless.musicxml', { timeout: 20_000 });
	await drop(page, 'other.musicxml', OTHER);
	await expect(page.getByRole('dialog')).toContainText('its poem, its lyrics, its score', { timeout: 30_000 });
	await expect(page.locator('.receipt-score')).toContainText('sunless.musicxml');
	await button(page, 'Replace this song').click();
	await view(page, 'lyrics');
	await expect(field(page)).toHaveValue(/^Средь шумного/, { timeout: 20_000 });
});

test('a cleaner copy of the same song: the shorter warning, and the words stay', async ({ page }) => {
	const words = await replaceWith(page, 'copy.musicxml', COPY);
	await expect(page.getByRole('dialog')).not.toContainText('its poem');
	await button(page, 'Replace this song').click();
	await expect(page.locator('.receipt-score')).toContainText('copy.musicxml', { timeout: 20_000 });
	await expect(field(page)).toHaveValue(words);
	await view(page, 'poem');
	await expect(field(page)).toHaveValue(/^Комнатка тесная/);
});

for (const [answer, stays] of [['Keep the words', true], ['Clear the words', false]] as const)
	test(`a score without words: ${answer}`, async ({ page }) => {
		const words = await replaceWith(page, 'wordless.musicxml', WORDLESS);
		await button(page, 'Replace this song').click();
		await expect(page.getByRole('dialog')).toContainText('Keep your words?');
		await expect(button(page, 'Keep the words')).toBeFocused();
		await expect(page.locator('.receipt-score')).toContainText('sunless.musicxml');
		await button(page, answer).click();
		await expect(page.locator('.receipt-score')).toContainText('wordless.musicxml', { timeout: 20_000 });
		await expect(field(page)).toHaveValue(stays ? words : '');
		await view(page, 'poem');
		await expect(field(page)).toHaveValue(stays ? /^Комнатка тесная/ : '');
	});

for (const [language, keep, replace] of [['en', 'Keep the words', 'Replace this song'], ['fr', 'Conserver le texte', 'Remplacer cette pièce']] as const)
	test(`on a phone-sized screen, the question about a score without words fits (${language})`, async ({ page }) => {
		await page.addInitScript((l) => localStorage.setItem('ilya:language', l), language);
		await replaceWith(page, 'wordless.musicxml', WORDLESS, replace);
		await button(page, replace).click();
		await expect(button(page, keep)).toBeVisible();
		for (const [width, height] of [[390, 664], [320, 568]]) {
			await page.setViewportSize({ width, height });
			const [box, safe] = await Promise.all([page.getByRole('dialog').boundingBox(), button(page, keep).boundingBox()]);
			expect(box!.y).toBeGreaterThanOrEqual(0);
			expect(box!.y + box!.height).toBeLessThanOrEqual(height);
			expect(safe!.x + safe!.width).toBeLessThanOrEqual(width);
			expect(safe!.y + safe!.height).toBeLessThanOrEqual(height);
		}
	});
