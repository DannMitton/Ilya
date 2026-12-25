/**
 * kept-work.test.ts: the audit's faults that could lose a singer's work or raise a false alarm about it
 * (N.204 unit m, D3, D6, D7, D8, and D10; repaired in lane 199). Each test fails on fd5287b8.
 *
 * Runes are inert under this suite, so an edit is modelled as `remote-write.test.ts` models it: the field is set
 * and `schedule()` is called, which is what the autosave effect does.
 */
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { announceWrite, LIBRARY_CHANNEL } from './channel';
import { SongDocument } from './document.svelte';
import { createIndexedDbDriver, createMemoryDriver, openLibraryDatabase, SONGS_STORE, type SourceBytes } from './driver';
import { ACTIVE_SONG_KEY, openLibrary } from './index';
import { createSaveScheduler, Library, type SaveScheduler } from './library';
import { bootNotices } from './notices';
import { renameSong } from './songs';
import { emptySongRecord, type SongRecord } from './types';
import type { Outcome } from '../storage-outcome';

const NOW = '2026-12-24T00:00:00.000Z';
const song = (id: string, poem = 'Я тебя любил'): SongRecord => ({ ...emptySongRecord(id, NOW), poem });
const closers: (() => void | Promise<void>)[] = [];

afterEach(async () => {
	for (const close of closers.splice(0)) await close();
	vi.unstubAllGlobals();
});

/** A document whose scheduler the test holds, so it can make the edit the autosave effect would have reported. */
function openDoc(library: Library, record: SongRecord): { doc: SongDocument; edit: (poem: string) => void } {
	let scheduler!: SaveScheduler;
	const doc = SongDocument.fromLoaded(library, { record }, (run) => (scheduler = createSaveScheduler(run)));
	closers.push(() => doc.close());
	return { doc, edit: (poem) => ((doc.inputText = poem), scheduler.schedule()) };
}

describe('D6: leaving a song waits for its last write, and a refused write is still unsaved work', () => {
	it('flush returns only when an edit made during a write has landed too', async () => {
		const releases: (() => void)[] = [];
		let landed = 0;
		const scheduler = createSaveScheduler(async () => {
			await new Promise<void>((resolve) => void releases.push(resolve));
			landed++;
		});
		scheduler.schedule();
		void scheduler.flush();
		scheduler.schedule();
		let left = false;
		const leaving = scheduler.flush().then(() => (left = true));
		releases[0]();
		await vi.waitFor(() => expect(releases).toHaveLength(2));
		expect(left).toBe(false);
		releases[1]();
		await leaving;
		expect([landed, scheduler.isPending()]).toEqual([2, false]);
	});

	it('a refused write is tried again on the next flush, and only then', async () => {
		const answers = [false, true];
		const run = vi.fn(async () => answers.shift());
		const scheduler = createSaveScheduler(run);
		scheduler.schedule();
		await scheduler.flush();
		expect([run.mock.calls.length, scheduler.isPending()]).toEqual([1, true]);
		await scheduler.flush();
		expect([run.mock.calls.length, scheduler.isPending()]).toEqual([2, false]);
		await scheduler.flush();
		expect(run).toHaveBeenCalledTimes(2);
	});

	it('a document whose write was refused says so after a flush, and saves once there is room', async () => {
		const driver = createMemoryDriver();
		let full = true;
		const save = driver.save.bind(driver);
		driver.save = async (r, s): Promise<Outcome> => (full ? { ok: false, reason: 'quota-exceeded' } : save(r, s));
		const { doc, edit } = openDoc(new Library(driver), song('a'));
		edit('новые слова');
		await doc.flush();
		expect(doc.saveFailure).toBe('quota-exceeded');
		full = false;
		await doc.flush();
		expect(doc.saveFailure).toBeNull();
		expect((await driver.load('a')).record.poem).toBe('новые слова');
	});

	it('another tab’s save is not laid over work whose write was refused', async () => {
		const driver = createMemoryDriver();
		driver.save = async () => ({ ok: false, reason: 'quota-exceeded' });
		const { doc, edit } = openDoc(new Library(driver), song('a'));
		edit('моя правка');
		await doc.flush();
		announceWrite('a', 'later');
		await vi.waitFor(() => expect(doc.remoteChange).toEqual({ updatedAt: 'later' }));
		expect(doc.inputText).toBe('моя правка');
	});
});

describe('D7: a song and its score are written together or not at all', () => {
	it('a score that cannot be stored leaves the stored song as it was', async () => {
		const db = await openLibraryDatabase();
		closers.push(() => db.close());
		const driver = createIndexedDbDriver(db);
		await driver.save(song('a', 'прежние слова'));
		const unstorable = { songId: 'a', bytes: () => {} } as unknown as SourceBytes;
		expect((await driver.save(song('a', 'новые слова'), unstorable)).ok).toBe(false);
		expect((await driver.load('a')).record.poem).toBe('прежние слова');
	});
});

describe('D8: a write that goes round the open document tells the other tabs', () => {
	it('renaming a song that another tab holds reaches that tab, and its next save keeps the name', async () => {
		const driver = createMemoryDriver();
		await driver.save(song('a'));
		const { doc, edit } = openDoc(new Library(driver), song('a'));
		expect(await renameSong(new Library(driver), 'a', 'Новое имя')).toEqual({ ok: true });
		await vi.waitFor(() => expect(doc.name).toBe('Новое имя'));
		edit('ещё слова');
		await doc.flush();
		expect((await driver.load('a')).record.name).toBe('Новое имя');
	});

	it('a rename that was refused announces nothing', async () => {
		const heard = vi.fn();
		const channel = new BroadcastChannel(LIBRARY_CHANNEL);
		closers.push(() => channel.close());
		channel.onmessage = heard;
		const driver = createMemoryDriver();
		driver.save = async () => ({ ok: false, reason: 'write-failed' });
		await renameSong(new Library(driver), 'a', 'x');
		await new Promise((r) => setTimeout(r, 20));
		expect(heard).not.toHaveBeenCalled();
	});
});

describe('D10: the exported open song is the song as it stands', () => {
	it('carries the live name and the date of the last save, not those it was opened with', async () => {
		const library = new Library(createMemoryDriver(), () => '2026-12-24T09:00:00.000Z');
		const { doc, edit } = openDoc(library, song('a'));
		doc.name = 'Новое имя';
		edit('слова');
		await doc.flush();
		expect(doc.toRecord()).toMatchObject({ name: 'Новое имя', poem: 'слова', updatedAt: '2026-12-24T09:00:00.000Z' });
	});
});

describe('D3: the pointer to the open song is evidence only once that song is stored', () => {
	const kept = new Map<string, string>();
	beforeEach(() => {
		kept.clear();
		vi.stubGlobal('localStorage', {
			getItem: (k: string) => kept.get(k) ?? null,
			setItem: (k: string, v: string) => void kept.set(k, v),
			removeItem: (k: string) => void kept.delete(k),
		});
		vi.stubGlobal('indexedDB', new IDBFactory()); // a new device: `openLibrary` keeps its connection, so a delete would wait for it
	});
	const alarms = (pointer: Awaited<ReturnType<typeof openLibrary>>['pointer']) =>
		bootNotices({ loadFailure: null, persisted: true, pointer }, null).map((n) => n.key);

	it('restoring a backup on a new device raises no alarm at the next visit', async () => {
		const first = await openLibrary();
		expect(kept.has(ACTIVE_SONG_KEY)).toBe(false);
		await first.library.save(song('from-the-backup'));
		expect(alarms((await openLibrary()).pointer)).toEqual([]);
	});

	it('a song she starts on a first visit is the one that opens next time', async () => {
		const first = await openLibrary();
		await first.library.save({ ...first.loaded.record, poem: 'слова' });
		const second = await openLibrary();
		expect([second.songId, second.loaded.record.poem]).toEqual([first.songId, 'слова']);
	});

	it('a stored song that has since gone still raises the alarm', async () => {
		const first = await openLibrary();
		await first.library.save({ ...first.loaded.record, poem: 'слова' });
		await first.library.save(song('another'));
		const db = await openLibraryDatabase();
		closers.push(() => db.close());
		const tx = db.transaction(SONGS_STORE, 'readwrite');
		tx.objectStore(SONGS_STORE).delete(first.songId);
		await new Promise((r) => (tx.oncomplete = r));
		expect(alarms((await openLibrary()).pointer)).toEqual(['storage.partialLoss']);
	});
});
