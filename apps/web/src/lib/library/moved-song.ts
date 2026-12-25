/**
 * moved-song.ts: one identity for a song that moves in from the fallback (lane 204).
 *
 * A tab whose library will not open keeps its song in localStorage (`driver.ts`) and goes
 * on saving there after a normal tab has moved the song into the library. Each move used
 * to add a new song, so one poem became two.
 *
 * THE LINEAGE names one refused tab's one song. The tab signs its saves with it
 * (`LINEAGE_KEY`), and a move remembers which library song it became and exactly what was
 * moved (`MOVED_KEY`). The next move updates that song only while the library's copy is
 * still what was moved. In every other case both are kept: a second copy costs a singer a
 * moment, and lost work cannot be got back.
 */
import { readLegacySync, readLineage, songRest, type KeyValueStore } from './driver';
import { holdLock, LOCK_WAIT_MS } from './locks';
import { validateRecord } from './library';
import { hasLegacyWork } from './migration';
import { isIlyasName } from './songs';
import type { LoadResult, SongRecord } from './types';

/** What the last move put into the library. It holds a copy of the song, so `forgetMoved` clears it once its tab is gone. */
export const MOVED_KEY = 'ilya:songMoved';
/** In sessionStorage, which a reload keeps and another tab does not see. */
export const TAB_LINEAGE_KEY = 'ilya:fallbackLineage';

export interface MovedSong {
	lineage: string;
	/** The song it became. */
	id: string;
	/** The song as it was moved. */
	base: SongRecord;
}

export function readMoved(store: KeyValueStore): MovedSong | null {
	try {
		const value = JSON.parse(store.getItem(MOVED_KEY) ?? 'null') as MovedSong | null;
		if (typeof value?.lineage !== 'string' || typeof value.id !== 'string') return null;
		const { record, reason } = validateRecord(value.base, value.id, '');
		return reason ? null : { lineage: value.lineage, id: value.id, base: record };
	} catch {
		return null;
	}
}

export function writeMoved(store: KeyValueStore, moved: MovedSong): void {
	try {
		store.setItem(MOVED_KEY, JSON.stringify(moved));
	} catch {
		// No room. An older entry would describe an older song, so none is better: the next move adds a copy.
		store.removeItem(MOVED_KEY);
	}
}

/** The singer's own material, field by field: not the id or the dates, which the library gives. */
export function sameSong(a: SongRecord, b: SongRecord): boolean {
	return (
		a.poem === b.poem &&
		a.openSyllabification === b.openSyllabification &&
		JSON.stringify(a.metadata) === JSON.stringify(b.metadata) &&
		JSON.stringify([...a.fromScore].sort()) === JSON.stringify([...b.fromScore].sort()) &&
		JSON.stringify(a.glosses) === JSON.stringify(b.glosses) &&
		JSON.stringify(a.pairings) === JSON.stringify(b.pairings) &&
		JSON.stringify(songRest(a)) === JSON.stringify(songRest(b))
	);
}

/** The same but for the name, which the library also gives, at the first load (`backfillName`). A score is work too. */
const sameWork = (a: SongRecord, b: SongRecord): boolean =>
	!a.source === !b.source && sameSong({ ...a, name: '', namedBy: undefined }, { ...b, name: '', namedBy: undefined });

const words = (record: SongRecord): string[] =>
	`${record.poem} ${record.publishedPoem ?? ''}`.toLowerCase().match(/\p{L}+/gu) ?? [];

/** The fallback has no New song, so a singer starts one by replacing the words. No word in common: another song. */
function sharesWords(a: SongRecord, b: SongRecord): boolean {
	const [left, right] = [words(a), new Set(words(b))];
	return left.length === 0 && right.size === 0 ? true : left.some((word) => right.has(word));
}

/** Whether the singer gave the fallback's song another name. One that Ilya gave only grew with the words. */
const renamed = (incoming: SongRecord, base: SongRecord): boolean => incoming.name !== base.name && !isIlyasName(incoming);

/** The name an updated song keeps: the library's, where it changed there and the singer did not rename the fallback's. Of two that Ilya gave, the newer. */
export function movedName(incoming: SongRecord, base: SongRecord, stored: SongRecord): Pick<SongRecord, 'name' | 'namedBy'> {
	const changedThere = stored.name !== '' && stored.name !== base.name && !(isIlyasName(stored) && isIlyasName(incoming));
	const { name, namedBy } = incoming.name === '' || (changedThere && !renamed(incoming, base)) ? stored : incoming;
	return { name, namedBy };
}

/**
 * What to do with the fallback's song, given what was moved before and what the library
 * holds now: `keep` the library's copy, `update` it, or `add` a song beside it.
 */
export function decideMove(incoming: SongRecord, base: SongRecord, stored: LoadResult): 'keep' | 'update' | 'add' {
	if (stored.reason) return 'add';
	const name = { incoming: incoming.name, base: base.name, stored: stored.record.name };
	const incomingRenamed = renamed(incoming, base);
	if (!incomingRenamed && (sameWork(incoming, base) || sameWork(incoming, stored.record))) return 'keep';
	// The library names a nameless song by itself, so a new name on both sides may be the singer's twice.
	if (incomingRenamed && name.stored !== name.base && name.stored !== name.incoming) return 'add';
	return sameWork(stored.record, base) && sharesWords(incoming, stored.record) ? 'update' : 'add';
}

const tabLock = (lineage: string): string => `ilya-fallback:${lineage}`;

/**
 * The song a refused tab opens, and the lineage it saves under.
 *
 * A RELOADED TAB REOPENS ITS OWN SONG, from the keys or, where a normal tab has moved it
 * meanwhile, from what was moved. It keeps its lineage only then. Any other tab gets a
 * new one, even where it opens a song the keys already hold: two tabs saving under one
 * lineage would overwrite each other in the library. The lock is what tells a reload from
 * a duplicated tab, which has a copy of sessionStorage.
 */
export async function openFallbackSong(
	store: KeyValueStore | null,
	session: KeyValueStore | null,
	id: string,
	newId: () => string,
): Promise<{ loaded: LoadResult; lineage: string }> {
	const mine = session?.getItem(TAB_LINEAGE_KEY);
	if (store && mine && (await holdLock(tabLock(mine), 'exclusive', LOCK_WAIT_MS))) {
		if (readLineage(store) === mine) return { loaded: readLegacySync(id, store), lineage: mine };
		const moved = hasLegacyWork(store) ? null : readMoved(store);
		if (moved?.lineage === mine) return { loaded: { record: { ...moved.base, id } }, lineage: mine };
	}
	const lineage = newId();
	await holdLock(tabLock(lineage), 'exclusive', LOCK_WAIT_MS);
	try {
		session?.setItem(TAB_LINEAGE_KEY, lineage);
	} catch {
		// It costs this tab its song on a reload after a move. The library has it.
	}
	return { loaded: readLegacySync(id, store), lineage };
}

/** Drop the copy of a moved song once the tab it came from is gone. */
export async function forgetMoved(store: KeyValueStore | null): Promise<void> {
	const moved = store && readMoved(store);
	if (!store || !moved) return;
	const release = await holdLock(tabLock(moved.lineage), 'exclusive', 0);
	if (!release) return;
	if (readLineage(store) !== moved.lineage) store.removeItem(MOVED_KEY);
	release();
}
