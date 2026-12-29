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
