/** What a page could not save as it went comes into the library at the next opening, and nothing is overwritten on a guess (`unsaved.ts`). */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryDriver, type StorageDriver } from './driver';
import { Library } from './library';
import { deleteSong } from './songs';
import { dropUnsaved, keepUnsaved, restoreUnsaved, UNSAVED_PREFIX, type UnsavedStore } from './unsaved';
import { emptySongRecord, type SongRecord } from './types';

const OLD = '2026-12-25T10:00:00.000Z';
const NOW = '2026-12-25T12:00:00.000Z';
const KEY = `${UNSAVED_PREFIX}page`;
const song = (poem: string, over: Partial<SongRecord> = {}): SongRecord => ({ ...emptySongRecord('a', OLD), poem, ...over });

function fakeStore(): UnsavedStore {
	const map = new Map<string, string>();
	return {
		getItem: (key) => map.get(key) ?? null,
		setItem: (key, value) => void map.set(key, value),
		removeItem: (key) => void map.delete(key),
		key: (i) => [...map.keys()][i] ?? null,
		get length() {
			return map.size;
		},
	};
}

let store: UnsavedStore;
let driver: StorageDriver;
const restore = (over: Partial<Parameters<typeof restoreUnsaved>[0]> = {}) =>
	restoreUnsaved({ store, driver, library: new Library(driver, () => NOW, async () => {}), newId: () => 'copy', ...over });
const poems = async () => Promise.all((await driver.plural!.list()).map(async ({ id }) => [id, (await driver.load(id)).record.poem]));

beforeEach(() => {
	store = fakeStore();
	store.setItem('ilya:language', 'fr');
	driver = createMemoryDriver();
});

describe('what the last page could not save', () => {
	it('updates its song, keeps the score the library has, and is dropped', async () => {
		const source = { fileName: 'a.mxl', byteLength: 3, importedAt: NOW, contentHash: 'c', fingerprint: 'f', page: null } as SongRecord['source'];
		await driver.save(song('На заре', { source }));
		keepUnsaved(store, KEY, { record: song('На заре ты', { source }), after: [OLD] });
		const announce = vi.fn();
		expect(await restore({ announce })).toBe('a');
		expect(announce).toHaveBeenCalledWith('a', NOW);
		expect((await driver.load('a')).record).toMatchObject({ poem: 'На заре ты', source, updatedAt: NOW });
		expect(store.length).toBe(1);
	});
	it('brings in a song that was never saved', async () => {
		keepUnsaved(store, KEY, { record: song('На заре'), after: [OLD] });
		expect(await restore()).toBe('a');
		expect(await poems()).toEqual([['a', 'На заре']]);
	});
	it('changes nothing where the save landed after all', async () => {
		await driver.save(song('На заре ты', { updatedAt: '2026-12-25T11:00:00.000Z' }));
		keepUnsaved(store, KEY, { record: song('На заре ты'), after: [OLD] });
		expect(await restore()).toBeNull();
		expect((await driver.load('a')).record.updatedAt).toBe('2026-12-25T11:00:00.000Z');
		expect(store.length).toBe(1);
	});
	it('keeps both where another tab has saved the song since', async () => {
		await driver.save(song('Белеет парус', { name: 'Песня', updatedAt: '2026-12-25T11:00:00.000Z' }));
		keepUnsaved(store, KEY, { record: song('На заре ты', { name: 'Песня' }), after: [OLD] });
		expect(await restore()).toBe('copy');
		expect((await poems()).sort()).toEqual([['a', 'Белеет парус'], ['copy', 'На заре ты']]);
		expect((await driver.load('copy')).record.name).toBe('Песня (2)');
	});
	it('never puts the words of a new score on the music of the old one: both are kept', async () => {
		const score = (contentHash: string, importedAt = OLD) => ({ fileName: 'a.mxl', byteLength: 3, importedAt, contentHash, fingerprint: 'f', page: null });
		for (const [was, now] of [[score('A'), score('B')], [score(''), score('', NOW)]]) {
			store = fakeStore();
			driver = createMemoryDriver();
			await driver.save(song('На заре', { source: was }));
			keepUnsaved(store, KEY, { record: song('Белеет парус', { source: now }), after: [OLD] });
			expect(await restore()).toBe('copy');
			expect((await driver.load('a')).record).toMatchObject({ poem: 'На заре', source: was });
			expect((await driver.load('copy')).record).toMatchObject({ poem: 'Белеет парус', source: null });
		}
	});
	it('takes the score away where the singer had just cleared it', async () => {
		const source = { fileName: 'a.mxl', byteLength: 3, importedAt: OLD, contentHash: 'A', fingerprint: 'f', page: null };
		await driver.save(song('На заре', { source }), { songId: 'a', fileName: 'a.mxl', bytes: new ArrayBuffer(3), byteLength: 3, contentHash: 'A', importedAt: OLD });
		keepUnsaved(store, KEY, { record: song('На заре'), after: [OLD] });
		await restore();
		expect((await driver.load('a')).record.source).toBeNull();
		expect(await driver.loadSource('a')).toBeNull();
	});
	it('does not bring back a song the singer deleted, whichever page wrote the copy', async () => {
		vi.stubGlobal('localStorage', store);
		await driver.save(song('На заре'));
		keepUnsaved(store, KEY, { record: song('На заре ты'), after: [OLD] });
		keepUnsaved(store, `${KEY}-2`, { record: song('На заре ты её'), after: [OLD] });
		keepUnsaved(store, `${KEY}-3`, { record: { ...song('Белеет'), id: 'b' }, after: [OLD] });
		expect(await deleteSong(driver.plural, 'a')).toEqual({ ok: true });
		vi.unstubAllGlobals();
		await restore();
		expect(await poems()).toEqual([['b', 'Белеет']]);
	});
	it('stays for later where its page is still there, or the browser refuses to store it', async () => {
		await driver.save(song('На заре'));
		keepUnsaved(store, KEY, { record: song('На заре ты'), after: [OLD] });
		expect(await restore({ lockPage: async () => null })).toBeNull();
		const full = { ...driver, save: async () => ({ ok: false, reason: 'quota-exceeded' }) as const };
		expect(await restore({ library: new Library(full, () => NOW, async () => {}) })).toBeNull();
		expect(await poems()).toEqual([['a', 'На заре']]);
		expect(await restore()).toBe('a');
	});
	it('is never written over a song this Ilya cannot read, and a broken copy stops nothing', async () => {
		store.setItem(`${UNSAVED_PREFIX}broken`, '{');
		await driver.save({ ...song('На заре'), schema: 99 } as unknown as SongRecord);
		keepUnsaved(store, KEY, { record: song('На заре ты'), after: [OLD] });
		expect(await restore()).toBeNull();
		expect((await driver.load('a')).record).toMatchObject({ schema: 99, poem: 'На заре' });
		expect(store.getItem(KEY)).not.toBeNull();
		dropUnsaved(store, KEY);
		expect(store.getItem(KEY)).toBeNull();
	});
});
