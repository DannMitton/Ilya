/**
 * moved-song.test.ts: a song moved in from the fallback keeps one identity (lane 204),
 * and wherever that is not certain both versions are kept. The browser half, with real
 * tabs and real locks, is `e2e/fallback-song.test.ts`.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { createLegacyDriver, createMemoryDriver, LEGACY_KEYS, type KeyValueStore, type StorageDriver } from './driver';
import { migrateFromLocalStorage, type MigrationOutcome } from './migration';
import { readMoved, writeMoved } from './moved-song';
import { emptySongRecord, type SongRecord } from './types';

const NOW = '2026-12-24T00:00:00.000Z';

function fakeStore(): KeyValueStore {
	const map = new Map<string, string>();
	return {
		getItem: (key) => map.get(key) ?? null,
		setItem: (key, value) => void map.set(key, value),
		removeItem: (key) => void map.delete(key),
	};
}

let store: KeyValueStore;
let vault: StorageDriver;
let minted: number;

const say = (publishedPoem: string, more: Partial<SongRecord> = {}): SongRecord => ({ ...emptySongRecord('x', NOW), publishedPoem, ...more });
const refusedSaves = (record: SongRecord, tab = 'tab-1') => createLegacyDriver(store, tab).save(record);
const boot = (lockSong: ((id: string) => Promise<(() => void) | null>) | undefined = async () => () => {}): Promise<MigrationOutcome> =>
	migrateFromLocalStorage({ store, driver: vault, newId: () => `song-${++minted}`, now: () => NOW, lockSong });
const poems = async () => {
	const ids = (await vault.plural!.list()).map((s) => s.id);
	return (await Promise.all(ids.map((id) => vault.load(id)))).map((l) => l.record.publishedPoem);
};
/** The singer edits the song in a normal tab. */
const edit = async (id: string, change: Partial<SongRecord>) => vault.save({ ...(await vault.load(id)).record, ...change });

beforeEach(async () => {
	store = fakeStore();
	vault = createMemoryDriver();
	minted = 0;
	await refusedSaves(say('Белеет парус'));
	await boot();
});

describe('the refused tab saves again after its song moved in', () => {
	it('updates the same song, and keeps the name and the date the library gave it', async () => {
		await edit('song-1', { name: 'Белеет', createdAt: '2026-12-01T00:00:00.000Z' });
		await refusedSaves(say('Белеет парус одинокой'));

		expect((await boot()).kind).toBe('migrated');

		expect(await poems()).toEqual(['Белеет парус одинокой']);
		expect((await vault.load('song-1')).record).toMatchObject({ name: 'Белеет', createdAt: '2026-12-01T00:00:00.000Z' });
	});

	it('keeps a name the singer chose in the library while the fallback only goes on typing', async () => {
		const grown = (name: string) => ({ name, namedBy: { name, by: 'poem' as const } });
		await refusedSaves(say('Белеет', grown('Белеет')));
		await boot();
		await edit('song-1', { name: 'Парус', namedBy: { name: 'Парус', by: 'singer' } });
		await refusedSaves(say('Белеет парус', grown('Белеет парус')));
		await boot();

		expect((await vault.load('song-1')).record).toMatchObject({ publishedPoem: 'Белеет парус', name: 'Парус', namedBy: { by: 'singer' } });
	});

	it('does so every time, and takes a field the singer removed', async () => {
		await refusedSaves(say('Белеет парус одинокой', { tempo: { bpm: 60, beatUnit: 'quarter', beatUnitDots: 0 } }));
		await boot();
		await refusedSaves(say('Белеет парус одинокой'));
		await boot();

		expect(await poems()).toEqual(['Белеет парус одинокой']);
		expect((await vault.load('song-1')).record.tempo).toBeUndefined();
	});

	it('keeps the library’s edits where the refused tab has nothing new', async () => {
		await edit('song-1', { publishedPoem: 'Белеет парус в тумане' });
		await refusedSaves(say('Белеет парус'));

		expect((await boot()).kind).toBe('nothing-to-move');
		expect(await poems()).toEqual(['Белеет парус в тумане']);
	});
});

describe('KEEPS BOTH', () => {
	it('where the singer edited in both places, and later saves follow the new copy', async () => {
		await edit('song-1', { publishedPoem: 'Белеет парус в тумане' });
		await refusedSaves(say('Белеет парус одинокой'));
		await boot();
		await refusedSaves(say('Белеет парус одинокой, играют волны'));
		await boot();

		expect(await poems()).toEqual(['Белеет парус в тумане', 'Белеет парус одинокой, играют волны']);
	});

	it('where a score was added in the library', async () => {
		const source = { fileName: 'a.mxl', byteLength: 1, importedAt: NOW, contentHash: 'h', fingerprint: 'f', page: null };
		await edit('song-1', { source });
		await refusedSaves(say('Белеет парус одинокой'));
		await boot();
		expect(await poems()).toHaveLength(2);
		expect((await vault.load('song-1')).record.source).toEqual(source);
	});

	it('where the words were replaced with another song’s', async () => {
		await refusedSaves(say('Средь шумного бала'));
		await boot();
		expect(await poems()).toEqual(['Белеет парус', 'Средь шумного бала']);
	});

	it('where both sides gave it a name', async () => {
		await edit('song-1', { name: 'Парус' });
		await refusedSaves(say('Белеет парус', { name: 'Sail' }));
		await boot();
		expect(await poems()).toHaveLength(2);
	});

	it('where another refused tab wrote the keys', async () => {
		await refusedSaves(say('Белеет парус одинокой'), 'tab-2');
		await boot();
		expect(await poems()).toEqual(['Белеет парус', 'Белеет парус одинокой']);
	});

	it('where an older Ilya wrote over the signed keys', async () => {
		await refusedSaves(say('Белеет парус одинокой'));
		store.setItem(LEGACY_KEYS.poem, 'Мне грустно');
		await boot();
		expect(await poems()).toHaveLength(2);
	});

	it('where the library’s copy could not be read', async () => {
		const { load } = vault;
		vault.load = async (id) => (id === 'song-1' ? { ...(await load(id)), reason: 'read-failed' } : load(id));
		await refusedSaves(say('Белеет парус одинокой'));
		await boot();
		vault.load = load;
		expect(await poems()).toEqual(['Белеет парус', 'Белеет парус одинокой']);
	});

	it('where the browser cannot say whether the song is open', async () => {
		await refusedSaves(say('Белеет парус одинокой'));
		await migrateFromLocalStorage({ store, driver: vault, newId: () => 'other', now: () => NOW });
		expect(await poems()).toHaveLength(2);
	});

	it('where there was no room to remember what was moved', async () => {
		const full = { ...store, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } };
		writeMoved(full, readMoved(store)!);
		expect(readMoved(store)).toBeNull();
		await refusedSaves(say('Белеет парус одинокой'));
		await boot();
		expect(await poems()).toHaveLength(2);
	});
});

it('waits, and touches nothing, while the song is open in another tab', async () => {
	await refusedSaves(say('Белеет парус одинокой'));
	expect(await boot(async () => null)).toEqual({ kind: 'waiting' });
	expect(await poems()).toEqual(['Белеет парус']);

	await boot();
	expect(await poems()).toEqual(['Белеет парус одинокой']);
});
