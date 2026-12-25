/**
 * index.ts — opening the library, once, at boot.
 *
 * N.67 step 1. This is the only place that decides which driver the app runs
 * on, runs the migration, and resolves which song opens. It NEVER throws and
 * NEVER hangs: the page awaits it before rendering, so a rejected promise here
 * would be a blank screen and a hung one would be a blank screen that never
 * resolves. Every failure degrades to a working app plus a reported reason.
 */
import {
	createIndexedDbDriver,
	createLegacyDriver,
	globalStore,
	openLibraryDatabase,
	readMigrationFlag,
	writeMigrationFlag,
	type KeyValueStore,
	type SourceBytes,
} from './driver';
import { Library } from './library';
import { migrateFromLocalStorage } from './migration';
import { forgetMoved, openFallbackSong } from './moved-song';
import { holdLock, LOCK_WAIT_MS, songLock } from './locks';
import { readStorageEstimate, type StorageReading } from './quota';
import { LEGACY_SONG_ID } from './document.svelte';
import { announceWrite } from './channel';
import { restoreUnsaved } from './unsaved';
import { followName, isOneLetterName, listSongs, withWholeName } from './songs';
import type { SongSummary, StorageDriver } from './driver';
import type { PointerState } from './notices';
import { mustNotWrite, type FailureReason, type LoadResult, type SongRecord } from './types';

/**
 * A pointer, not data. Losing it loses nothing but which song opens first,
 * which is why it may live in localStorage while the songs do not (design §2.1).
 */
export const ACTIVE_SONG_KEY = 'ilya:activeSongId';

/**
 * How long to wait for `indexedDB.open` before running on localStorage instead.
 *
 * `openDatabase` rejects on `onblocked`, but a browser that fires none of the
 * three callbacks would leave the page waiting forever. Three seconds is far
 * beyond a healthy open (the dictionary's own open is milliseconds) and far
 * below a singer's patience for a blank screen.
 */
const OPEN_TIMEOUT_MS = 3000;

export interface OpenedLibrary {
	library: Library;
	songId: string;
	loaded: LoadResult;
	source: SourceBytes | null;
	storage: StorageReading;
	/** Set when the vault could not be opened and the app fell back. */
	vaultError: string | null;
	/** Lane 185: this tab keeps one song, without its score. False where nothing is kept at all, which `storage.none` says. */
	libraryClosed: boolean;
	/**
	 * N.67 step 6, the three facts `storage.partialLoss` is decided from. They
	 * are read here because this is the only place that has all three at once:
	 * the pointer as it was found, what the vault answered for it, and how many
	 * songs the vault actually holds. `notices.ts` does the deciding.
	 */
	pointer: PointerState;
}

/**
 * A song's permanent, opaque identity (design §2.3 layer 1). Exported since
 * N.67 step 4b, because New song mints one in the page.
 */
export function newId(): string {
	if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
	// Only reachable on a browser without randomUUID; the id needs to be
	// opaque and unique, not cryptographically strong.
	return `song-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

function readActiveSongId(store: KeyValueStore | null): string | null {
	if (!store) return null;
	try {
		const id = store.getItem(ACTIVE_SONG_KEY);
		return id && id !== '' ? id : null;
	} catch {
		return null;
	}
}

/**
 * Move the pointer. Exported since N.67 step 4b: switching songs is exactly
 * this write plus `close()` then `open()`.
 */
export function writeActiveSongId(store: KeyValueStore | null, id: string): void {
	try {
		store?.setItem(ACTIVE_SONG_KEY, id);
	} catch {
		// A lost pointer costs which song opens first, never a song.
	}
}

/**
 * The driver of a boot that found no pointer: the pointer is written when the new song is first stored.
 *
 * Written at boot, it named a song that might never exist, and "stored and not found" is what
 * `storage.partialLoss` is decided from. So a singer who opened Ilya on a new device, restored a backup, and
 * came back was told that songs were missing (N.204 unit m, D3).
 */
function pointAtFirstSave(driver: StorageDriver, songId: string, store: KeyValueStore | null): StorageDriver {
	let pointed = false;
	return {
		...driver,
		async save(record, source) {
			const outcome = await driver.save(record, source);
			if (outcome.ok && !pointed && record.id === songId) {
				pointed = true;
				writeActiveSongId(store, songId);
			}
			return outcome;
		},
	};
}

/** This tab's own storage, or null where it is blocked. */
function tabStore(): KeyValueStore | null {
	try {
		return sessionStorage;
	} catch {
		return null;
	}
}

async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout>;
	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new Error('indexedDB.open timed out')), ms);
	});
	try {
		return await Promise.race([work, timeout]);
	} finally {
		clearTimeout(timer!);
	}
}

export async function openLibrary(): Promise<OpenedLibrary> {
	const store = globalStore();

	let db: IDBDatabase | null = null;
	let vaultError: string | null = null;
	try {
		db = await withTimeout(openLibraryDatabase(), OPEN_TIMEOUT_MS);
	} catch (err) {
		// Private browsing, a blocked upgrade from another tab, or no IndexedDB
		// at all. The app keeps running on the legacy keys, which hold one whole song
		// without its score, and `storage.libraryClosed` says so.
		vaultError = err instanceof Error ? err.message : String(err);
	}

	if (!db) {
		const { loaded, lineage } = await openFallbackSong(store, tabStore(), LEGACY_SONG_ID, newId);
		const driver = createLegacyDriver(store, lineage);
		return {
			library: new Library(driver),
			songId: LEGACY_SONG_ID,
			loaded,
			source: null,
			storage: await readStorageEstimate(),
			vaultError,
			libraryClosed: loaded.reason !== 'no-storage',
			// The legacy driver holds exactly one song under a constant id, so
			// there is no pointer to be stale and nothing for it to have lost.
			pointer: { stored: true, found: true, songCount: 1 },
		};
	}

	const driver = createIndexedDbDriver(db);

	const alone = (name: string) => holdLock(name, 'exclusive', LOCK_WAIT_MS);
	const migration = await migrateFromLocalStorage({ store, driver, newId, now: () => new Date().toISOString(), ...(navigator.locks ? { lockSong: (id: string) => alone(songLock(id)) } : {}) });
	if (migration.kind === 'nothing-to-move') await forgetMoved(store);

	if (migration.kind === 'migrated') {
		writeActiveSongId(store, migration.record.id);
	}
	if (migration.kind === 'migrated' || migration.kind === 'nothing-to-move') {
		try {
			// Kept for an older Ilya, which reads it (a rollback). This one moves
			// whatever is there on every boot, so it never decides by it.
			if (!(await readMigrationFlag(db))) await writeMigrationFlag(db);
		} catch {
			// It cannot cost a song.
		}
	}

	// What the last page could not save as it went, before anything reads the library. Its song opens where no other is named.
	const restored = await restoreUnsaved({ store, library: new Library(driver), driver, newId, announce: announceWrite, ...(navigator.locks ? { lockPage: alone } : {}) });
	if (restored && !readActiveSongId(store)) writeActiveSongId(store, restored);

	// Which song opens: the one the pointer names, the one just migrated, or a
	// new one. A pointer naming a song that is not there yields an empty record
	// rather than an error, which is the "new song" path.
	let songId = readActiveSongId(store);
	const pointerWasStored = songId !== null;
	if (!songId) {
		songId = migration.kind === 'migrated' ? migration.record.id : newId();
	}
	const library = new Library(pointerWasStored ? driver : pointAtFirstSave(driver, songId, store));

	// N.67 step 6. Read ONCE, here, and used twice: to decide whether the
	// pointer names a song the vault actually holds, and to count the library
	// for the same decision. The records are kilobytes and the sources store is
	// not touched, which is what design §2.1 separated them for.
	const stored = await mendOneLetterNames(library, driver, await listSongs(library.plural), store);

	const loaded = await library.load(songId);
	await backfillName(library, loaded.record, loaded.reason ?? null, stored);
	const source = await library.loadSource(songId);

	return {
		library,
		songId,
		loaded,
		source,
		storage: await readStorageEstimate(),
		vaultError: null,
		libraryClosed: false,
		pointer: {
			stored: pointerWasStored,
			found: stored.some((song) => song.id === songId),
			songCount: stored.length,
		},
	};
}

/** Set once `mendOneLetterNames` has been through the library. */
export const NAMES_MENDED_KEY = 'ilya:oneLetterNamesMended';

/**
 * Songs that their first typed letter named get their whole name, ONCE in a browser's life.
 *
 * Until 2026-12-25 the name was written at the first key press and then left alone, so a poem typed by hand was listed as «Н».
 * Those records do not say who gave a name, so this touches only a single letter that begins the song's own title, file name, or
 * poem (`withWholeName`), and never runs again: a singer who then wants a one-letter name keeps it. The date of the last save is kept,
 * so the list does not change its order. A song that cannot be read is left as it is.
 */
export async function mendOneLetterNames(
	library: Library,
	driver: Pick<StorageDriver, 'save'>,
	songs: SongSummary[],
	store: KeyValueStore | null,
): Promise<SongSummary[]> {
	let done = true;
	const out = [...songs];
	try {
		if (!store || store.getItem(NAMES_MENDED_KEY)) return songs;
		for (const [i, song] of songs.entries()) {
			if (!isOneLetterName(song.name)) continue;
			const { record, reason } = await library.load(song.id);
			if (mustNotWrite(reason ?? null)) continue;
			const whole = withWholeName(record, out);
			if (whole === record) continue;
			if ((await driver.save(whole)).ok) out[i] = { ...song, name: whole.name };
			else done = false;
		}
		if (done) store.setItem(NAMES_MENDED_KEY, '1');
	} catch {
		// It costs a name and never a song. The next opening tries again.
	}
	return out;
}

/**
 * Give a song a name the first time one can be built from its own material.
 *
 * N.67 step 4b. `SongRecord.name` has existed since step 0 and NOTHING HAS EVER
 * WRITTEN IT, so every record in every browser carries the empty string. This
 * is where that is repaired, for the migrated song and for any song whose
 * material arrived before the door did.
 *
 * A song with nothing in it is left EMPTY rather than named "Untitled": the
 * list draws a placeholder for those, and storing one would still say Untitled
 * after the singer typed a title. Storing nothing is also the rule
 * (CONTRACT §6, do not store anything derived); a name becomes the singer's own
 * the moment it is written, which is why it is written once and then left alone.
 *
 * A failure here costs a name and never a song, so it is not reported: the
 * record is untouched, the app runs, and the next boot tries again.
 */
async function backfillName(
	library: Library,
	record: SongRecord,
	reason: FailureReason | null,
	others: readonly SongSummary[],
): Promise<void> {
	// N.67 step 6, design §4. A RECORD THAT FAILED VALIDATION IS NEVER WRITTEN
	// TO, and this was the first thing that would have written to one: it fires
	// on any record whose name is empty, and the rebuilt stand-in for a damaged
	// record always has an empty name. Left as it was, the salvage path would
	// have been destroyed at boot, before the singer touched anything.
	if (mustNotWrite(reason)) return;
	if (record.name !== '') return;
	const named = followName(record, others);
	if (!named) return;
	// Mutated before the document is built FROM this record, so the page shows
	// the name in the same paint as the song rather than one save later.
	record.name = named.name;
	record.namedBy = named;
	const outcome = await library.save(record);
	if (outcome.ok && library.lastSavedAt) record.updatedAt = library.lastSavedAt;
}
