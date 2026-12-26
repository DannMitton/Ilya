/**
 * QUEUE row 108, Part C, test j. Tchaikovsky op. 38 no. 3 dropped onto an
 * empty song: its old spelling seats on arrival (172 seats), the music's rest
 * after «такъ» ends a phrase, and Text shows «так» as [ˈtɑk] where a line break
 * would have read [ˈtɑɡ]. Run: `playwright test --project=phone phrase-ends`.
 */
import { test, expect, type Page } from '@playwright/test';
import { declineLibraryPoem } from './phone-view';

const FIXTURE = 'src/lib/score/ingestion/fixtures/tchaikovsky-op38-3-voice.musicxml';

async function seats(page: Page): Promise<Record<string, { kind: string; ipa?: string; origin?: { word?: string } }>> {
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

test('Tchaikovsky onto an empty song: 172 seats, and «так» reads [ˈtɑk] in Text', async ({ page }) => {
	test.setTimeout(240_000);
	await page.goto('/');
	await page.waitForFunction(() => {
		const t = document.querySelector<HTMLTextAreaElement>('textarea.text-input');
		return t?.dataset.dictionary === 'settled';
	}, undefined, { timeout: 60_000 });
	await page.getByRole('button', { name: /^(controls|les commandes)$/i }).first().tap();
	await page.locator('input.hidden-input').setInputFiles(FIXTURE);
	await expect.poll(async () => Object.values(await seats(page)).filter((p) => p.kind === 'syllable').length, { timeout: 120_000 }).toBe(172);
	await page.waitForTimeout(3000);
	// The song's poem is in the poem library: the drop fills POEM and lays LYRICS out in the poem's lines, which renumbers Text's words.
	// « Not this poem » puts back the drop's one line, where these indices were counted (lane 154).
	await declineLibraryPoem(page);
	// Text and the reading aid both draw the word; the first is Text's. Lane 172: the word has no aria-label (its name is its printed rows), so read the rows.
	await expect(page.locator('[data-word-index="0-77"] .cyrillic-row').first()).toHaveText('так');
	await expect(page.locator('[data-word-index="0-77"] .ipa-row').first()).toHaveText('ˈtɑk');
	// The phrase-end re-run refreshes the stored seats (follow-up 2026-10-19): IndexedDB carries what Text shows.
	// The song has two «так». The one at index 77 follows a rest and reads ˈtɑk; the one at 22 has «дивно» after it with no
	// rest, so it keeps its voiced ˈtɑɡ, in Text and in the stored seat alike (the desk expected both ˈtɑk; the music says one).
	await expect(page.locator('[data-word-index="0-22"] .cyrillic-row').first()).toHaveText('так');
	await expect(page.locator('[data-word-index="0-22"] .ipa-row').first()).toHaveText('ˈtɑɡ');
	await expect.poll(async () => Object.values(await seats(page)).filter((p) => p.kind === 'syllable' && p.origin?.word === 'так').map((p) => `${p.origin?.wordIndex}:${p.ipa}`).sort(), { timeout: 15_000 }).toEqual(['22:ˈtɑɡ', '77:ˈtɑk']);
});
