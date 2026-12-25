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
const WORDS = { en: { save: 'Export this song', close: 'Dismiss' }, fr: { save: 'Exporter ce chant', close: 'Ignorer' } };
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
