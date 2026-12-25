/**
 * unsaved.ts: words typed just before the page goes (2026-12-25).
 *
 * A save waits for a pause in the typing, and a page that is reloaded or closed does not
 * live long enough for an IndexedDB write to finish: the last words were lost. So as the
 * page goes, the song is also put into localStorage, which is written at once. The next
 * opening brings it into the library, and the copy is dropped as soon as a save lands.
 *
 * NOTHING IS OVERWRITTEN ON A GUESS. The copy replaces the library's song only where that
 * is still what this page last knew. Where another tab has saved the song since, both are
 * kept, for the reason `moved-song.ts` gives.
 *
 * The score's bytes have no room here, so the song keeps the score that the library has.
 * Where the copy was made on another score, both are kept too: one score's words must
 * never stand on another's music.
 */
import type { StorageDriver } from './driver';
import { validateRecord, type Library } from './library';
import { sameSong } from './moved-song';
import { listSongs, uniqueName } from './songs';
import { mustNotWrite, type SongRecord, type SongSource } from './types';

export type UnsavedStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

/** One key for each page and song, so two tabs never write over each other's. The page holds a lock of the same name for as long as it lives. */
export const UNSAVED_PREFIX = 'ilya:unsaved:';

export interface Unsaved {
	record: SongRecord;
	/** The `updatedAt` of every version in the library that this copy is newer than. */
	after: string[];
}

export function keepUnsaved(store: UnsavedStore | null, key: string, unsaved: Unsaved): void {
	try {
		store?.setItem(key, JSON.stringify(unsaved));
	} catch {
		// No room. The save that the page starts as it goes may still land.
	}
}

export function dropUnsaved(store: UnsavedStore | null, key: string): void {
	try {
		store?.removeItem(key);
	} catch {
		// The next opening finds the same song in the library, and drops it.
	}
}

/** Drop every copy of a song the singer deleted, whichever page wrote it, or the next opening would bring the song back. */
export function forgetUnsaved(store: UnsavedStore | null, songId: string): void {
	try {
		if (!store) return;
		for (const key of unsavedKeys(store)) if (readUnsaved(store, key)?.record.id === songId) store.removeItem(key);
	} catch {
		// Storage is closed, so there is no copy to bring back either.
	}
}

const unsavedKeys = (store: UnsavedStore): string[] =>
	Array.from({ length: store.length }, (_, i) => store.key(i) ?? '').filter((key) => key.startsWith(UNSAVED_PREFIX));

/** The same bytes. Without a hash (no `crypto.subtle`), only the very same attachment is. */
const sameScore = (a: SongSource, b: SongSource): boolean =>
	a.contentHash !== '' ? a.contentHash === b.contentHash : JSON.stringify(a) === JSON.stringify(b);

function readUnsaved(store: UnsavedStore, key: string): Unsaved | null {
	try {
		const value = JSON.parse(store.getItem(key) ?? 'null') as Partial<Unsaved> | null;
		if (typeof value?.record?.id !== 'string' || !Array.isArray(value.after)) return null;
		const { record, reason } = validateRecord(value.record, value.record.id, '');
		return reason ? null : { record, after: value.after };
	} catch {
		return null;
	}
}

export interface RestoreDeps {
	store: UnsavedStore | null;
	library: Library;
	driver: Pick<StorageDriver, 'load'>;
	newId: () => string;
	/** Hold the lock of the page that wrote a copy, or null where that page is still there. Absent where the browser cannot say. */
	lockPage?: (key: string) => Promise<(() => void) | null>;
	/** Tell the other tabs that the song was saved, as any save does. */
	announce?: (songId: string, updatedAt: string) => void;
}

/**
 * Bring into the library what earlier pages could not save. Answers the last song it brought in, or null. Never throws. A copy that
 * cannot be read or saved stays where it is, and so does one whose page is still there: that page saves it itself.
 */
export async function restoreUnsaved({ store, library, driver, newId, lockPage, announce }: RestoreDeps): Promise<string | null> {
	let last: SongRecord | null = null;
	try {
		if (!store) return null;
		for (const key of unsavedKeys(store)) {
			const release = lockPage ? await lockPage(key) : () => {};
			if (!release) continue;
			try {
				const unsaved = readUnsaved(store, key);
				if (!unsaved) continue;
				const brought = await bringIn(unsaved);
				if (brought === 'refused') continue;
				dropUnsaved(store, key);
				if (brought) announce?.(brought.id, brought.updatedAt);
				if (brought && (!last || brought.updatedAt >= last.updatedAt)) last = brought;
			} finally {
				release();
			}
		}
	} catch {
		// The copies are still there for the next opening.
	}
	return last?.id ?? null;

	/** The record as saved, null where the library already has it, or 'refused'. */
	async function bringIn({ record, after }: Unsaved): Promise<SongRecord | null | 'refused'> {
		const songs = await listSongs(library.plural);
		const found = await driver.load(record.id);
		const { record: stored, reason } = validateRecord(found.record, record.id, '');
		let saved: SongRecord;
		let cleared = false;
		if (!songs.some((song) => song.id === record.id) && !found.reason) {
			saved = { ...record, source: null };
		} else {
			if (mustNotWrite(found.reason ?? reason ?? null)) return 'refused';
			const known = after.includes(stored.updatedAt);
			// The page knew this version, score and all, and its song has none: the singer took the score away.
			cleared = known && record.source === null && stored.source !== null;
			if (sameSong(record, stored) && !cleared) return null;
			if (cleared) saved = record;
			else if (known && (!record.source || !stored.source || sameScore(record.source, stored.source))) saved = { ...record, source: stored.source };
			else {
				const name = record.name === '' ? '' : uniqueName(record.name, new Set(songs.map((song) => song.name)));
				const { namedBy } = record;
				saved = { ...record, id: newId(), source: null, name, ...(namedBy?.name === record.name ? { namedBy: { ...namedBy, name } } : {}) };
			}
		}
		return (await library.save(saved, cleared ? null : undefined)).ok ? { ...saved, updatedAt: library.lastSavedAt ?? saved.updatedAt } : 'refused';
	}
}
