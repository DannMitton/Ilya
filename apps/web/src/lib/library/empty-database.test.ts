/**
 * empty-database.test.ts: a library database with no stores in it is rebuilt, and
 * nothing else ever is. Dann's Chrome held one on 2026-12-23, so no song could be read
 * or saved there. `e2e/empty-library.test.ts` runs the same cases in a real browser.
 */
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createIndexedDbDriver, LIBRARY_DB, openLibraryDatabase } from './driver';
import { emptySongRecord } from './types';

const open: IDBDatabase[] = [];
const keep = (db: IDBDatabase) => (open.push(db), db);

function raw(version?: number): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(LIBRARY_DB, version);
		request.onsuccess = () => resolve(keep(request.result));
		request.onerror = () => reject(request.error);
	});
}

/** One holder at a time, in the order asked: what the Web Locks API promises. Node 22 has none. */
function stubLocks(): void {
	let tail: Promise<unknown> = Promise.resolve();
	const request = (_name: string, work: () => Promise<unknown>) => {
		const run = tail.then(work);
		tail = run.catch(() => {});
		return run;
	};
	vi.stubGlobal('navigator', { locks: { request } });
}

beforeEach(async () => {
	stubLocks();
	await new Promise<void>((resolve) => {
		const request = indexedDB.deleteDatabase(LIBRARY_DB);
		request.onsuccess = request.onerror = () => resolve();
	});
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	for (const db of open.splice(0)) db.close();
});

/** Opening with no version is what makes the empty shell. */
async function makeShell(): Promise<void> {
	const shell = await raw();
	expect([shell.version, shell.objectStoreNames.length]).toEqual([1, 0]);
	shell.close();
}

describe('a library database with no stores', () => {
	it('is rebuilt at open, and then keeps a song', async () => {
		await makeShell();

		const driver = createIndexedDbDriver(keep(await openLibraryDatabase()));

		expect(await driver.save({ ...emptySongRecord('a', 'now'), poem: 'Я тебя любил' })).toEqual({ ok: true });
		expect((await driver.load('a')).record.poem).toBe('Я тебя любил');
	});

	it('stays at version 1, so an older Ilya still opens it', async () => {
		await makeShell();
		keep(await openLibraryDatabase()).close();

		const older = await raw(1);
		expect([...older.objectStoreNames].sort()).toEqual(['meta', 'songs', 'sources']);
	});

	it('is rebuilt once when two tabs find it together, and the first tab’s song survives', async () => {
		await makeShell();
		const deletes = vi.spyOn(indexedDB, 'deleteDatabase');

		const first = openLibraryDatabase().then(async (db) => {
			const driver = createIndexedDbDriver(keep(db));
			await driver.save({ ...emptySongRecord('a', 'now'), poem: 'Я тебя любил' });
		});
		const second = openLibraryDatabase().then(keep);
		await first;

		expect(deletes).toHaveBeenCalledTimes(1);
		expect((await createIndexedDbDriver(await second).load('a')).record.poem).toBe('Я тебя любил');
	});

	it('is left alone, and reported, where the browser has no locks', async () => {
		await makeShell();
		vi.stubGlobal('navigator', {});
		await expect(openLibraryDatabase()).rejects.toThrow('no Web Locks');
	});
});

describe('a library that has its stores', () => {
	it('is never deleted, whether or not it holds a song', async () => {
		const deletes = vi.spyOn(indexedDB, 'deleteDatabase');
		const db = keep(await openLibraryDatabase());
		await createIndexedDbDriver(db).save({ ...emptySongRecord('a', 'now'), poem: 'Я тебя любил' });
		db.close();

		const again = keep(await openLibraryDatabase());

		expect((await createIndexedDbDriver(again).load('a')).record.poem).toBe('Я тебя любил');
		expect(deletes).not.toHaveBeenCalled();
	});
});
