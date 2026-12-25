/**
 * migration.ts — the one-way door, walked once.
 *
 * N.67 step 1, design §3. Moves the six per-song localStorage keys into the
 * vault, then removes the five that moved.
 *
 * WRITE, THEN READ BACK, THEN REMOVE. `profileStore.ts:173-205` is the tree's
 * own precedent and this hardens it by one step: the old keys are deleted only
 * after the new record has been read back OUT of IndexedDB and validated,
 * because IndexedDB can fail in ways localStorage does not, and because the
 * brief's words were "nothing may be lost".
 *
 * A FAILED MIGRATION IS A NO-OP, NOT A LOSS. Any failure at any step removes
 * nothing, leaves the flag unset so the next boot tries again, and reports a
 * reason for the notice. The app then runs exactly as it does today, off the
 * keys that are still there.
 *
 * IT RUNS WHENEVER THERE IS WORK TO MOVE, not once per browser (lane 185). The same keys
 * are where Ilya keeps a song while the library cannot open, on a browser whose library
 * opened yesterday as much as on a new one. The run-once flag stranded that song: it sat
 * in localStorage, out of the list, for good. The move adds a song, or brings the one it
 * added before up to date where that can lose nothing (lane 204, `moved-song.ts`).
 *
 * Plain TypeScript, no browser API of its own: the driver and the store are
 * both injected, so every branch here is gate-checked in node.
 */
import type { KeyValueStore, StorageDriver } from './driver';
import { readLegacySync, readLineage, LEGACY_KEYS, LINEAGE_KEY, SONG_KEYS, SONG_REST_KEY } from './driver';
import { validateRecord } from './library';
import { decideMove, movedName, readMoved, sameSong, writeMoved, type MovedSong } from './moved-song';
import type { SongRecord } from './types';
import type { FailureReason } from '../storage-outcome';

/**
 * The keys that MOVE. `ilya:openSyllabification` is deliberately not one
 * of them: it stays in localStorage as the default for newly created songs,
 * even though each song also snapshots its own (design §2.2, §3.5).
 */
export const MIGRATED_KEYS = [...SONG_KEYS, LINEAGE_KEY] as const;

export type MigrationOutcome =
	| { kind: 'nothing-to-move' }
	| { kind: 'migrated'; record: SongRecord }
	/** The song it belongs to is open in another tab. The keys stay, and a later boot moves them. */
	| { kind: 'waiting' }
	| { kind: 'failed'; reason: FailureReason };

/** Is there any per-song work in localStorage at all? Design §3.2. */
export function hasLegacyWork(store: KeyValueStore): boolean {
	const poem = store.getItem(LEGACY_KEYS.poem);
	if (poem !== null && poem !== '') return true;
	if (metadataHasWork(store.getItem(LEGACY_KEYS.metadata))) return true;
	for (const key of [LEGACY_KEYS.fromScore, LEGACY_KEYS.glosses, LEGACY_KEYS.pairings, SONG_REST_KEY]) {
		const raw = store.getItem(key);
		// An empty object, an empty list, or an absent key is not work. A fresh
		// install that has merely rendered once must migrate nothing.
		if (raw !== null && raw !== '' && raw !== '{}' && raw !== '[]') return true;
	}
	return false;
}

/** Six empty boxes are what any save in the fallback writes, and are not work. */
function metadataHasWork(raw: string | null): boolean {
	if (raw === null || raw === '') return false;
	try {
		return Object.values(JSON.parse(raw) ?? {}).some((value) => value !== '');
	} catch {
		return true;
	}
}

export interface MigrationDeps {
	store: KeyValueStore | null;
	driver: StorageDriver;
	newId: () => string;
	now: () => string;
	/**
	 * Hold a song that no other tab has open, or null where one has. Absent where the
	 * browser cannot say: then a song already in the library is never updated.
	 */
	lockSong?: (id: string) => Promise<(() => void) | null>;
}

export async function migrateFromLocalStorage(deps: MigrationDeps): Promise<MigrationOutcome> {
	const { store, lockSong } = deps;
	if (!store) return { kind: 'nothing-to-move' };
	if (!hasLegacyWork(store)) return { kind: 'nothing-to-move' };
	const moved = readMoved(store);
	if (!lockSong || !moved || moved.lineage !== readLineage(store)) return moveIn(deps, store);
	// A tab with the song open would write its older copy back over the update.
	const release = await lockSong(moved.id);
	if (!release) return { kind: 'waiting' };
	try {
		return await moveIn(deps, store, moved);
	} finally {
		release();
	}
}

/** `moved`: the song these keys became before, held by this tab alone. */
async function moveIn(deps: MigrationDeps, store: KeyValueStore, moved?: MovedSong): Promise<MigrationOutcome> {
	const { driver, newId, now } = deps;

	// What the keys say now, to compare before removing them.
	const found = MIGRATED_KEYS.map((key) => store.getItem(key));

	// 1. Read the keys through the same reader the legacy driver uses, so
	//    the migration cannot disagree with step 0 about what a key means.
	const lineage = readLineage(store);
	const read = readLegacySync(moved?.id ?? '', store);
	// Saved by a newer Ilya: nothing here can read it, so it stays where it is.
	if (read.reason === 'newer-schema') return { kind: 'failed', reason: read.reason };
	let id = newId();
	let record: SongRecord = { ...read.record, id, createdAt: now(), updatedAt: now() };
	if (moved) {
		const inLibrary = await driver.load(moved.id);
		const stored = validateRecord(inLibrary.record, moved.id, now());
		const move = read.reason ? 'add' : decideMove(read.record, moved.base, { ...stored, reason: inLibrary.reason ?? stored.reason });
		if (move === 'keep') {
			clearIfUnchanged();
			return { kind: 'nothing-to-move' };
		}
		if (move === 'update') {
			id = moved.id;
			record = { ...read.record, id, ...movedName(read.record, moved.base, stored.record), createdAt: stored.record.createdAt, updatedAt: now() };
		}
	}

	// 2. Write it. `source` stays null: these keys never held a score, so there
	//    are no bytes to move and the record says so honestly.
	const written = await driver.save(record);
	if (!written.ok) return { kind: 'failed', reason: written.reason };

	// 3. Read it BACK out of the vault and validate what came back. A write that
	//    reported success and cannot be read is exactly the case this exists for.
	const readBack = await driver.load(id);
	const validated = validateRecord(readBack.record, id, now());
	if (readBack.reason || validated.reason) {
		return { kind: 'failed', reason: readBack.reason ?? validated.reason ?? 'malformed' };
	}
	if (!sameSong(validated.record, record)) return { kind: 'failed', reason: 'malformed' };

	// 4. Remember what was moved, then clear the keys.
	if (lineage) writeMoved(store, { lineage, id, base: { ...read.record, id } });
	clearIfUnchanged();
	return { kind: 'migrated', record: validated.record };

	/**
	 * Remove the keys, but only if they still say what was read: another tab running on
	 * them may have saved meanwhile. Then they stay, and the next boot moves the newer song.
	 */
	function clearIfUnchanged(): void {
		try {
			if (MIGRATED_KEYS.some((key, i) => store.getItem(key) !== found[i])) return;
			for (const key of MIGRATED_KEYS) store.removeItem(key);
		} catch {
			// The song is safe in the vault, and the next boot tries again.
		}
	}
}
