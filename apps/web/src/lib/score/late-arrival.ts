/**
 * WHAT WAS DROPPED INTO A SONG LANDS IN THAT SONG (N.204, 2026-12-24). A scan takes a minute or more to read, and the singer may open another song
 * meanwhile. The uploader that was reading belongs to the first song (`{#key doc.id}`), so what it finds is handed on here, under that song's id. The
 * song takes it at once where it is open again, and otherwise the next time it is opened. Until this, a finished read went into whichever song was open.
 *
 * KEPT IN A DATABASE OF ITS OWN, so a tab closed between the two loses nothing, and the library's stores, versions, and exports are untouched. Where the
 * browser refuses the write, what was found still waits in memory for as long as the page is open. The FILE is not kept while it is being read: a tab
 * closed in the middle of a read still loses that read, as it always has.
 *
 * A LATER DROP OUTRANKS AN EARLIER ONE. A score that ends after a later score has landed is let go, and so with poems. A
 * refusal is let go once anything dropped later has landed: the page would call the file it shows unread.
 */
import type { OmrProgress } from '$lib/omr/homr-reader';
import type { KeptReading } from '$lib/library/kept-reading';
import { getAllFrom, openDatabase, writeAcross } from '$lib/library/idb';
import { nameTaken, nameWaits } from './waiting-names.svelte';
import { readingWait, type WaitHooks } from '$lib/omr/reading-wait.svelte';

export type LateArrival =
	/** A score file, or a scan with the reading homr made of it and the poem printed in it ('' or absent where there is none). */
	| { kind: 'score'; file: File; reading?: KeptReading; scanKind?: 'image' | 'pdf'; poem?: string }
	| { kind: 'poem'; text: string }
	/** The read ended in a refusal: the sentence the drawer shows. */
	| { kind: 'refused'; message: string };

type Row = { key: string; songId: string } & (
	| { kind: 'score'; name: string; bytes: ArrayBuffer; reading?: KeptReading; scanKind?: 'image' | 'pdf'; poem?: string }
	| Exclude<LateArrival, { kind: 'score' }>
);

const STORE = 'arrivals';
let opening: Promise<IDBDatabase> | null = null;
const database = () => (opening ??= openDatabase('ilya-arrivals', 1, [{ name: STORE, keyPath: 'key' }]));

const KINDS = ['score', 'poem', 'refused'] as const;
const keyOf = (songId: string, kind: LateArrival['kind']) => `${songId}|${kind}`;
const waiting = new Map<string, LateArrival>();
/** The last drop that has landed, by song and kind. */
const landed = new Map<string, number>();
let dropsSoFar = 0;

/** The songs a dropped file is being read for, with what the wait last said. */
const reads = new Map<string, { busy: string; progress: OmrProgress | null }>();
/** The one song on the page. */
let open: { songId: string; take: (arrival: LateArrival) => void; busy: (key: string) => void } | null = null;

/** The number of a drop, in the order they are made. */
export const nextDrop = (): number => ++dropsSoFar;

/** This drop has reached its song. */
export const hasLanded = (songId: string, kind: LateArrival['kind'], drop: number): void => void landed.set(keyOf(songId, kind), drop);

/**
 * This song is on the page until the returned function is called. Where a file dropped into it earlier is still being read, `busy` is called and the
 * wait is shown again.
 */
export function songOpen(songId: string, take: (arrival: LateArrival) => void, busy: (key: string) => void): () => void {
	const mine = { songId, take, busy };
	open = mine;
	return () => void (open === mine && (open = null));
}

/** Shows this song's running read again, behind the music where it has some. True where there is one. */
export function showRunningRead(songId: string, behind: boolean): boolean {
	const read = reads.get(songId);
	if (!read || open?.songId !== songId) return false;
	open.busy(read.busy);
	readingWait.begin(behind);
	if (read.progress) readingWait.progress(read.progress);
	return true;
}

/** The app's one wait, as a read for this song may use it: only while the song is on the page. */
export function waitFor(songId: string): WaitHooks & { busy: (key: string) => void } {
	const here = () => open?.songId === songId;
	const read = { busy: '', progress: null as OmrProgress | null };
	const over = () => void (reads.get(songId) === read && reads.delete(songId));
	return {
		begin: () => {
			reads.set(songId, read);
			if (here()) readingWait.begin();
		},
		busy: (key) => {
			read.busy = key;
			if (here()) open!.busy(key);
		},
		progress: (p) => {
			read.progress = p;
			if (here()) readingWait.progress(p);
		},
		complete: () => {
			over();
			if (here()) readingWait.complete();
		},
		cancel: () => {
			over();
			if (here()) readingWait.cancel();
		},
	};
}

/** Hands what was found to its song, or holds it until the song is opened. `hold`: the song is on its way off the page, so it must wait. */
export async function arriveLate(songId: string, arrival: LateArrival, drop: number, hold = false): Promise<void> {
	const key = keyOf(songId, arrival.kind);
	const outrankedBy = arrival.kind === 'refused' ? KINDS.map((kind) => keyOf(songId, kind)) : [key];
	if (outrankedBy.some((k) => drop < (landed.get(k) ?? 0))) return;
	if (arrival.kind !== 'refused') landed.set(key, drop);
	if (!hold && open?.songId === songId) return open.take(arrival);
	waiting.set(key, arrival);
	nameFrom(songId, arrival.kind === 'score' ? { kind: 'score', name: arrival.file.name } : arrival);
	try {
		const row: Row =
			arrival.kind === 'score'
				? {
						key,
						songId,
						kind: 'score',
						name: arrival.file.name,
						bytes: await arrival.file.arrayBuffer(),
						...(arrival.reading && { reading: arrival.reading }),
						...(arrival.scanKind && { scanKind: arrival.scanKind }),
						...(arrival.poem && { poem: arrival.poem }),
					}
				: { key, songId, ...arrival };
		const db = await database();
		// Taken while the file was being copied: nothing is left to keep.
		if (waiting.get(key) === arrival) await writeAcross(db, [STORE], (store) => void store(STORE).put(row));
	} catch (err) {
		console.error('[Ilya] what was read waits in memory only:', err);
	}
}

/** The list calls an unnamed song by what waits for it (`waiting-names.svelte.ts`). */
function nameFrom(songId: string, found: { kind: 'score'; name: string } | Exclude<LateArrival, { kind: 'score' }>): void {
	if (found.kind === 'score') nameWaits(songId, { file: found.name });
	if (found.kind === 'poem') nameWaits(songId, { poem: found.text });
}

/** Everything that waits for this song, once: asking again finds nothing. A refusal is told only where nothing better came after it. */
export async function takeLate(songId: string): Promise<LateArrival[]> {
	const found = new Map<string, LateArrival>();
	nameTaken(songId);
	const held = KINDS.map((kind) => keyOf(songId, kind));
	for (const key of held) {
		const arrival = waiting.get(key);
		if (arrival) found.set(key, arrival);
		waiting.delete(key);
	}
	try {
		const db = await database();
		const every = await getAllFrom<Row>(db, STORE);
		const rows = every.filter((row) => row.songId === songId);
		for (const row of every) if (row.songId !== songId) nameFrom(row.songId, row); // the page was opened again since: the list learns their names here
		if (rows.length > 0) await writeAcross(db, [STORE], (store) => rows.forEach((row) => store(STORE).delete(row.key)));
		for (const row of rows) {
			if (found.has(row.key)) continue;
			if (row.kind === 'score') found.set(row.key, { kind: 'score', file: new File([row.bytes], row.name), reading: row.reading, scanKind: row.scanKind, poem: row.poem });
			else found.set(row.key, row.kind === 'poem' ? { kind: 'poem', text: row.text } : { kind: 'refused', message: row.message });
		}
	} catch {
		// No database here: what was in memory is all there is.
	}
	const all = held.flatMap((key) => found.get(key) ?? []);
	return all.length > 1 ? all.filter((arrival) => arrival.kind !== 'refused') : all;
}

/** The song was deleted: nothing that was dropped into it lands anywhere. */
export async function forgetArrivals(songId: string): Promise<void> {
	for (const kind of KINDS) landed.set(keyOf(songId, kind), Infinity);
	await takeLate(songId);
}
