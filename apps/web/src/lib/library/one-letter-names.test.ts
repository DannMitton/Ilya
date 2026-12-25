/** Songs that their first typed letter named are given their whole name, once, and nothing else about them changes (`mendOneLetterNames`). */
import { describe, expect, it } from 'vitest';
import { createMemoryDriver, type KeyValueStore } from './driver';
import { mendOneLetterNames, NAMES_MENDED_KEY } from './index';
import { Library } from './library';
import { listSongs } from './songs';
import { emptySongRecord, type SongRecord } from './types';

const song = (id: string, day: number, over: Partial<SongRecord>): SongRecord => ({ ...emptySongRecord(id, `2026-12-0${day}T12:00:00.000Z`), ...over });

async function shelf(...songs: SongRecord[]) {
	const driver = createMemoryDriver();
	for (const record of songs) await driver.save(record);
	const kept = new Map<string, string>();
	const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) } as KeyValueStore;
	const library = new Library(driver);
	const mend = async (by = driver) => mendOneLetterNames(library, by, await listSongs(library.plural), store);
	return { driver, kept, library, mend, rows: async () => (await listSongs(library.plural)).map((s) => [s.id, s.name, s.updatedAt.slice(0, 10)]) };
}

describe('songs named by one letter', () => {
	it('get their whole name, and the list keeps its order and its dates', async () => {
		const s = await shelf(
			song('a', 1, { name: 'Н', publishedPoem: 'На заре ты её не буди' }),
			song('b', 2, { name: 'Моя песня', poem: 'Мой гений' }),
			song('c', 3, { name: 'В', poem: 'Выхожу один я на дорогу' }),
		);
		expect((await s.mend()).map((row) => row.name)).toEqual(['Выхожу один я на', 'Моя песня', 'На заре ты её']);
		expect(await s.rows()).toEqual([['c', 'Выхожу один я на', '2026-12-03'], ['b', 'Моя песня', '2026-12-02'], ['a', 'На заре ты её', '2026-12-01']]);
		expect((await s.library.load('a')).record.publishedPoem).toBe('На заре ты её не буди');
	});
	it('only once: a one-letter name given afterwards is the singer\'s', async () => {
		const s = await shelf();
		await s.mend();
		await s.driver.save(song('a', 1, { name: 'Н', poem: 'На заре' }));
		await s.mend();
		expect((await s.rows())[0][1]).toBe('Н');
	});
	it('again next time where the browser refused to store it, with no name lost', async () => {
		const s = await shelf(song('a', 1, { name: 'Н', poem: 'На заре' }));
		await s.mend({ ...s.driver, save: async () => ({ ok: false, reason: 'quota-exceeded' }) });
		expect(s.kept.has(NAMES_MENDED_KEY)).toBe(false);
		expect((await s.rows())[0][1]).toBe('Н');
		await s.mend();
		expect((await s.rows())[0][1]).toBe('На заре');
	});
});
