/**
 * failed-read.test.ts: a stored song whose READ FAILS is never saved over.
 *
 * `salvage.test.ts` covers a record that was read and is damaged. This file covers
 * the other failure: the browser refuses the read itself, so nothing is known about
 * the record except that it is there. Dann met it in Chrome on 2026-12-23. The page
 * then holds an EMPTY stand-in, and before this lane that stand-in was writable: the
 * singer's next edit put it over the stored song.
 *
 * THE EDIT IS MODELLED, NOT RUN, as in `remote-write.test.ts`: runes are inert under
 * vitest, so the test sets the field and asks for the write the autosave would ask
 * for. `e2e/failed-read.test.ts` makes the same edit with a real keyboard.
 */
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SongDocument } from './document.svelte';
import { createIndexedDbDriver, openLibraryDatabase, SONGS_STORE, type StorageDriver } from './driver';
import { readBinder } from './binder';
import { exportBinder, importBinder } from './exchange';
import { Library, type SaveScheduler } from './library';
import { songNotice } from './notices';
import { createSong, libraryRows, listSongs, listSongsOrNull, renameSong } from './songs';
import { emptySongRecord, type SongRecord } from './types';

const NOW = '2026-12-23T00:00:00.000Z';
const SAVED_AT = '2026-12-01T00:00:00.000Z';

let db: IDBDatabase;
let driver: StorageDriver;
let library: Library;
const docs: SongDocument[] = [];

function song(id: string, poem: string): SongRecord {
	return { ...emptySongRecord(id, SAVED_AT), name: `Song ${id}`, poem };
}

/**
 * Refuse to read these songs, one at a time or as part of the whole store, until
 * `vi.restoreAllMocks()`. The keys and the dates stay readable, because they live in
 * the store's indices and not in the record.
 */
function refuseReading(...ids: string[]): void {
	const refused = () => new DOMException('Failed to read large IndexedDB value', 'DataError');
	const { get, getAll } = IDBObjectStore.prototype;
	vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(function (this: IDBObjectStore, key) {
		if (this.name === SONGS_STORE && ids.includes(String(key))) throw refused();
		return get.call(this, key);
	});
	vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(function (this: IDBObjectStore, ...args) {
		if (this.name === SONGS_STORE) throw refused();
		return getAll.apply(this, args);
	});
}

/** What the vault really holds, read with the refusal lifted. */
async function stored(id: string): Promise<SongRecord> {
	vi.restoreAllMocks();
	return (await driver.load(id)).record;
}

/** A scheduler that writes when it is flushed, whether or not anything was scheduled. */
function eagerScheduler(run: () => Promise<unknown>): SaveScheduler {
	return { schedule: () => {}, flush: async () => void (await run()), isPending: () => false, dispose: () => {} };
}

async function openDoc(id: string): Promise<SongDocument> {
	const doc = SongDocument.fromLoaded(library, await library.load(id), eagerScheduler);
	docs.push(doc);
	return doc;
}

function exportDeps(ids: string[], openRecord: SongRecord, openReadOnly: boolean) {
	return {
		ids,
		openId: openRecord.id,
		openRecord,
		openReadOnly,
		load: (id: string) => library.load(id),
		loadSource: (id: string) => library.loadSource(id),
		appVersion: '2027a',
		exportedAt: NOW,
		today: '23 December 2026',
		untitled: 'Untitled',
	};
}

beforeEach(async () => {
	await new Promise<void>((resolve) => {
		const request = indexedDB.deleteDatabase('ilya-library');
		request.onsuccess = request.onerror = request.onblocked = () => resolve();
	});
	db = await openLibraryDatabase();
	driver = createIndexedDbDriver(db);
	library = new Library(driver, () => NOW, async () => {});
	await driver.save(song('a', 'Я тебя любил'));
	await driver.save(song('b', 'Средь шумного бала'));
});

afterEach(async () => {
	vi.restoreAllMocks();
	for (const doc of docs.splice(0)) await doc.close();
	db.close();
});

describe('a song whose read fails', () => {
	it('IS NOT SAVED OVER by the next edit', async () => {
		refuseReading('a');
		const doc = await openDoc('a');
		expect(doc.inputText).toBe('');

		doc.inputText = 'typed on the empty page';
		await doc.flush();

		expect((await stored('a')).poem).toBe('Я тебя любил');
	});

	it('is not saved over by a rename from the list', async () => {
		refuseReading('a');

		expect((await renameSong(library, 'a', 'A new name')).ok).toBe(false);

		expect(await stored('a')).toEqual(song('a', 'Я тебя любил'));
	});

	it('leaves the singer free to start a song, and to open and edit another one', async () => {
		refuseReading('a');
		await openDoc('a');

		const created = await createSong({ library, newId: () => 'new', now: () => NOW });
		expect(created.ok).toBe(true);
		const other = await openDoc('b');
		expect(other.readOnly).toBe(false);
		other.inputText = 'Средь шумного бала, случайно';
		await other.flush();

		expect((await stored('b')).poem).toBe('Средь шумного бала, случайно');
	});

	it('opens whole, and saves again, once the browser can read it', async () => {
		refuseReading('a');
		await openDoc('a');
		vi.restoreAllMocks();

		const doc = await openDoc('a');

		expect(doc.loadFailure).toBeNull();
		expect(doc.readOnly).toBe(false);
		expect(doc.inputText).toBe('Я тебя любил');
	});

	it('speaks from its own row, and not from the foot of the drawer', async () => {
		refuseReading('a', 'b');
		const { reason } = await library.load('a');
		expect(songNotice(reason)).toBeNull();
		const open = { id: 'a', name: '', createdAt: NOW, updatedAt: NOW, fingerprint: null, readFailure: 'read-failed' as const };

		// With no list at all, and with a list that read the song a moment later.
		expect(libraryRows([], open, 'Untitled', true)[0].readFailure).toBe('read-failed');
		vi.restoreAllMocks();
		const rows = libraryRows(await listSongs(library.plural), open, 'Untitled', true);
		expect(rows.find((r) => r.id === 'a')).toMatchObject({ label: 'Song a', readFailure: 'read-failed' });
		expect(rows.find((r) => r.id === 'b')?.readFailure).toBeNull();
	});
});

describe('the list, when one song cannot be read', () => {
	it('still lists the others, and marks that one with the date it was last saved', async () => {
		refuseReading('a');

		const listed = await listSongs(library.plural);

		expect(listed.map((s) => [s.id, s.name, s.readFailure]).sort()).toEqual([
			['a', '', 'read-failed'],
			['b', 'Song b', null],
		]);
		expect(listed.find((s) => s.id === 'a')?.createdAt).toBe(SAVED_AT);
	});
});

describe('exporting, when a song cannot be read', () => {
	it('leaves it out and counts it, rather than writing an empty song in its place', async () => {
		refuseReading('a');

		const result = await exportBinder(exportDeps(['a', 'b'], song('b', 'open'), false));

		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.unread).toBe(1);
		const read = await readBinder(result.bytes, NOW);
		expect(read.ok && read.songs.map((s) => s.record.id)).toEqual(['b']);
	});

	it('writes no file at all when that was the only song asked for', async () => {
		refuseReading('a');
		expect(await exportBinder(exportDeps(['a'], emptySongRecord('a', NOW), true))).toEqual({ ok: false, unread: 1 });
	});

	it('takes the vault’s song, not the empty page, if the read works by then', async () => {
		const result = await exportBinder(exportDeps(['a'], emptySongRecord('a', NOW), true));

		expect(result.ok).toBe(true);
		if (!result.ok) return;
		const read = await readBinder(result.bytes, NOW);
		expect(read.ok && read.songs[0].record.poem).toBe('Я тебя любил');
	});
});

describe('importing, when the library cannot be listed', () => {
	it('writes nothing, rather than replacing songs without asking', async () => {
		refuseReading('a', 'b');
		vi.spyOn(IDBObjectStore.prototype, 'getAllKeys').mockImplementation(() => {
			throw new DOMException('gone', 'UnknownError');
		});
		const existing = await listSongsOrNull(library.plural);
		expect(existing).toBeNull();

		const incoming = song('a', 'an older copy');
		const outcome = await importBinder({
			songs: [{ record: incoming, source: null, name: incoming.name }],
			existing,
			save: (record, source) => library.save(record, source),
			ask: async () => 'mine',
			newId: () => 'new',
			openId: 'b',
		});

		expect(outcome).toMatchObject({ added: 0, replaced: 0, failed: true });
		expect((await stored('a')).poem).toBe('Я тебя любил');
	});
});
