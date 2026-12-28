/**
 * A refused save is said wherever the singer is working (`SaveNotice`), on the desk (`refused-save.test.ts`) and on a phone
 * (`e2e-phone/refused-save.test.ts`). It stood in VOICE before, where a singer with VOICE closed never saw it.
 */
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { expect, type Page } from '@playwright/test';

/** The song records of a binder, which is a ZIP: each entry's own header says where its bytes are. */
function songsIn(zip: Buffer): string {
	let songs = '';
	for (let at = zip.indexOf('PK\x01\x02'); at >= 0; at = zip.indexOf('PK\x01\x02', at + 4)) {
		const [method, size, nameLength, start] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28), zip.readUInt32LE(at + 42)];
		if (!zip.toString('utf8', at + 46, at + 46 + nameLength).endsWith('song.json')) continue;
		const from = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
		const bytes = zip.subarray(from, from + size);
		songs += (method === 0 ? bytes : inflateRawSync(bytes)).toString('utf8');
	}
	return songs;
}
const WORDS = { en: { save: 'Export this song', close: 'Dismiss' }, fr: { save: 'Exporter cette pièce', close: 'Ignorer' } };
export type Lang = keyof typeof WORDS;
export const notice = (page: Page) => page.locator('.save-notice');

/** The browser refuses every write to the song store until `heal`. */
export async function refuseSaves(page: Page): Promise<void> {
	await page.evaluate(() => {
		const real = IDBObjectStore.prototype.put;
		(window as unknown as { heal: () => void }).heal = () => (IDBObjectStore.prototype.put = real);
		IDBObjectStore.prototype.put = function (...args) {
			if (this.name === 'songs') throw new DOMException('refused', 'UnknownError');
			return real.apply(this, args);
		};
	});
}
export const heal = (page: Page) => page.evaluate(() => (window as unknown as { heal: () => void }).heal());

/** From the first refusal to the save that lands. `type` puts words in INPUT, `openRepertoire` opens the list. */
export async function walkRefusedSave(page: Page, lang: Lang, type: (words: string) => Promise<void>, openRepertoire: () => Promise<void>): Promise<void> {
	await type('Я тебя любил');
	await expect(notice(page)).toHaveCount(0);
	await refuseSaves(page);
	await type('Средь шумного бала');
	await expect(notice(page)).toBeInViewport({ ratio: 1 });
	await expect(page.locator('[role="alert"] .save-notice'), 'a screen reader is told').toHaveCount(1);

	// Every edit tries again. The notice stays put, or it blinks, and a screen reader reads it out at every word.
	await notice(page).evaluate((el) => el.setAttribute('data-first', ''));
	await type('Средь шумного бала, случайно');
	await page.waitForTimeout(1500);
	await expect(page.locator('.save-notice[data-first]')).toBeVisible();

	const exported = page.waitForEvent('download');
	await notice(page).getByRole('button', { name: WORDS[lang].save }).click();
	const file = await (await exported).path();
	expect(songsIn(readFileSync(file)), 'the words on the page, which no save has').toContain('случайно');

	const said = await notice(page).locator('p').first().innerText();
	await notice(page).getByRole('button', { name: WORDS[lang].close }).click();
	await expect(notice(page)).toHaveCount(0);
	await openRepertoire();
	await expect(page.locator('.song-error')).toContainText(said);

	await heal(page);
	await type('Средь шумного бала, случайно, в тревоге');
	await expect(page.locator('.song-error')).toHaveCount(0);
	await expect(notice(page)).toHaveCount(0);
}

const SAID = {
	en: { tab: 'in your other Ilya tab', notes: 'This score has no note for', clear: 'Clear', export: 'couldn’t make your export file' },
	fr: { tab: 'dans votre autre onglet', notes: 'Cette partition n’a aucune note pour', clear: 'Retirer', export: 'n’a pas pu créer votre fichier d’exportation' }
};
const field = (page: Page) => page.locator('textarea.text-input');
const FIXTURES = 'src/lib/score/ingestion/fixtures';

/** In sight with every band closed, without the Export button where exporting saves nothing, and gone once it is closed. */
async function saidOnce(page: Page, lang: Lang, words: string): Promise<void> {
	await expect(notice(page)).toContainText(words);
	await expect(notice(page)).toBeInViewport({ ratio: 1 });
	await expect(notice(page).getByRole('button', { name: WORDS[lang].save })).toHaveCount(0);
	await notice(page).getByRole('button', { name: WORDS[lang].close }).click();
	await expect(notice(page)).toHaveCount(0);
}

export async function otherTabIsSaid(page: Page, lang: Lang, ready = async () => {}): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await ready();
	await field(page).fill('Я тебя любил');
	await expect.poll(() => page.evaluate(() => localStorage.getItem('ilya:activeSongId'))).not.toBeNull();
	await page.waitForTimeout(1500); // that save lands
	await field(page).fill('Я тебя любил, люблю');
	// The other tab's save is announced while this tab's own edit still waits for its save.
	await page.evaluate(() => {
		const songId = localStorage.getItem('ilya:activeSongId');
		new BroadcastChannel('ilya-library').postMessage({ songId, updatedAt: '2030-01-01T00:00:00.000Z' });
	});
	await saidOnce(page, lang, SAID[lang].tab);
}

export async function lostNotesAreSaid(page: Page, lang: Lang): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	const input = page.locator('input.hidden-input');
	await input.setInputFiles(`${FIXTURES}/sunless-01-engraved.musicxml`);
	await expect(page.getByText('sunless-01-engraved.musicxml').first()).toBeAttached({ timeout: 30_000 });
	await page.waitForTimeout(3000); // its syllables are seated
	// Clearing the score keeps the syllables, so the next one arrives with no question asked.
	await page.locator('.receipt-score').locator('button', { hasText: SAID[lang].clear }).dispatchEvent('click');
	await expect(page.getByText('sunless-01-engraved.musicxml')).toHaveCount(0);
	await input.setInputFiles('../../packages/score-parser/src/fixtures/key-changes.musicxml');
	await saidOnce(page, lang, SAID[lang].notes);
	// Said once: the song keeps the placements, and opening it again does not say so again.
	await page.waitForTimeout(1500);
	await page.reload();
	await expect(page.getByText('key-changes.musicxml').first()).toBeAttached({ timeout: 45_000 });
	await page.waitForTimeout(3000);
	await expect(notice(page)).toHaveCount(0);
}

export async function failedExportIsSaid(page: Page, lang: Lang, ready = async () => {}): Promise<void> {
	await page.goto('/');
	await expect(field(page)).toHaveAttribute('data-dictionary', 'settled', { timeout: 45_000 });
	await ready();
	await refuseSaves(page);
	await field(page).fill('Средь шумного бала');
	await expect(notice(page)).toBeInViewport({ ratio: 1 });
	await page.evaluate(() => (window.CompressionStream = class { constructor() { throw new Error('refused'); } } as unknown as typeof CompressionStream));
	await notice(page).getByRole('button', { name: WORDS[lang].save }).click();
	await expect(notice(page)).toContainText(SAID[lang].export);
	await expect(notice(page)).toBeInViewport({ ratio: 1 });
}
