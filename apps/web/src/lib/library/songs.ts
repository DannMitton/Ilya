/**
 * songs.ts — the library door's six operations.
 *
 * N.67 step 4b. Design §2.1, §2.3, and §2.6. **Plain TypeScript**: no runes, no
 * Svelte, no browser API, so every decision here is gate-checked in node. Runes
 * are inert under this suite (`docs/memory/ENVIRONMENT.md`, "Runes under
 * vitest"), which is why nothing that decides anything may live above this line.
 *
 * The vault has been plural since step 1: `LIBRARY_STORES` keys `songs` by `id`
 * and carries a `by-fingerprint` index (`driver.ts`). Nothing above it was.
 * These are the six operations that were absent: list, create, rename, delete,
 * switch, and recognize.
 *
 * NOTHING HERE THROWS TO A CALLER AND NOTHING HERE SWALLOWS, which is
 * `library.ts`'s contract and N.27's prohibition kept by construction.
 */
import { announced } from './channel';
import type { Library } from './library';
import type { FailureReason, NamedBy, Outcome, SongRecord } from './types';
import { emptySongRecord, mustNotWrite } from './types';
import { globalStore, type PluralStore, type SongSummary } from './driver';
import { forgetUnsaved } from './unsaved';
import { GLUED_MARK } from '../text/break-glue';

/* ── Naming (design §2.3 layer 3) ───────────────────────────────── */

/**
 * The name built from the singer's own material, or the empty string when
 * there is no material yet.
 *
 * *Composer, title* first, because that is how a singer names a piece to
 * another singer. Then the dropped file's own name (N.143 half B, ruled
 * 2026-09-16): a score with no header still usually has a rich file name, and
 * the singer named that file. Then the poem's opening words, because a song
 * with no header and no file name still has words. An empty answer is honest:
 * a song created a moment ago has nothing to be named after, and inventing
 * something would be the tool asserting what it does not know.
 *
 * The whole file base name becomes the song's name; it is never split into
 * the Piece fields (composer, poet, title stay empty for the singer). Ruled
 * 2026-09-15, `docs/memory/OPEN.md` §N.143: splitting a file name into fields
 * is inference that will be wrong on someone else's file.
 *
 * Nothing keys on this. It is for human eyes, and the singer may edit it.
 */
export function proposeName(record: SongRecord): string {
	return fromPiece(record) || nameTail(record.source?.fileName ?? '', record.publishedPoem ?? '', record.poem);
}

/** Composer and title, whichever of them the singer has given. */
const fromPiece = ({ metadata }: SongRecord): string => [metadata.composer.trim(), metadata.title.trim()].filter(Boolean).join(', ');

/**
 * The tail of `proposeName`'s chain, as its own function so a page's name (row 137, `page-name.ts`) draws on the same
 * rule and not a copy: the source file's base name, then the poem's first four words, or the empty string.
 */
export function nameTail(fileName: string, publishedPoem: string, poem: string): string {
	const fromFile = fileBaseName(fileName);
	if (fromFile) return fromFile;
	// N.135 stage 3, DESK DEFAULT: the poet's text names an unnamed song before the sung words do.
	// Row 139: Poem is not ruled for a typed #, so a title ignores it as it ignores punctuation.
	return (publishedPoem.trim() ? publishedPoem : poem).replace(GLUED_MARK, '').trim().split(/\s+/).filter(Boolean).slice(0, 4).join(' ').replace(LEADS_ON, '');
}

/** What leads on to words the name does not have: a comma, a semicolon, a colon, or a dash at its end. A «?», a «!», and an ellipsis stay. */
const LEADS_ON = /[\s,;:\u2010-\u2015-]+$/u;

/**
 * A file name with its last extension removed and whitespace trimmed, or the
 * empty string when nothing usable remains.
 *
 * Only the LAST extension is stripped, so `Op. 45 no. 2.musicxml` loses only
 * `.musicxml`. No allowlist of extensions: a score arrives as one of the
 * formats Ilya reads today, and a future format needs no change here.
 */
function fileBaseName(fileName: string): string {
	const trimmed = fileName.trim();
	const dot = trimmed.lastIndexOf('.');
	const base = dot > 0 ? trimmed.slice(0, dot) : trimmed;
	return base.trim();
}

/**
 * What the list shows for a song that has never been named.
 *
 * DERIVED AT DISPLAY TIME AND NEVER STORED, which is CONTRACT §6's rule about
 * derived data applied to the one place it would have been easy to break: a
 * stored "Untitled" would still say Untitled after the singer typed a title.
 * The date is the song's own creation date, in ISO, which reads the same in
 * both languages and cannot be misread as a different day.
 */
export function placeholderName(createdAt: string, untitled: string): string {
	return `${untitled}, ${createdAt.slice(0, 10)}`;
}

/**
 * Design §2.3: on collision, a numeral is appended.
 *
 * Applied when a name is first DERIVED AND STORED, never to what the singer
 * typed. A singer who deliberately gives two songs the same name has said what
 * they meant, and correcting them would be the tool arguing.
 */
export function uniqueName(base: string, taken: ReadonlySet<string>): string {
	if (!taken.has(base)) return base;
	for (let n = 2; n < 1000; n++) {
		const candidate = `${base} (${n})`;
		if (!taken.has(candidate)) return candidate;
	}
	return base;
}

/**
 * Newest work first, which is the order a singer looks for a song in.
 *
 * The tie-breaks make the order TOTAL. Two songs saved in the same millisecond
 * are ordinary (a create writes both the record and the pointer), and a list
 * whose order changes between two reads of the same data is a list that jumps
 * under the hand.
 */
export function sortSongs(songs: readonly SongSummary[]): SongSummary[] {
	return [...songs].sort(
		(a, b) =>
			b.updatedAt.localeCompare(a.updatedAt) ||
			b.createdAt.localeCompare(a.createdAt) ||
			a.id.localeCompare(b.id),
	);
}

export interface SongRow extends SongSummary {
	/** What to draw. The stored name, or a placeholder that is never stored. */
	label: string;
}

/**
 * Sort the library and give every row something to draw.
 *
 * Unnamed songs created on the same day would otherwise read identically, so
 * they are numbered by CREATION ORDER rather than by list position: the
 * numbering must not move when a song is edited and rises to the top.
 */
export function toRows(songs: readonly SongSummary[], untitled: string): SongRow[] {
	const byAge = [...songs].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
	const labels = new Map<string, string>();
	const seen = new Set<string>();
	for (const song of byAge) {
		const base = song.name !== '' ? song.name : placeholderName(song.createdAt, untitled);
		const label = song.name !== '' ? base : uniqueName(base, seen);
		seen.add(label);
		labels.set(song.id, label);
	}
	return sortSongs(songs).map((song) => ({ ...song, label: labels.get(song.id) ?? song.id }));
}

/**
 * The library as the DRAWER draws it, which is not quite what the vault holds.
 *
 * Two differences, both necessary. The open song's name is taken LIVE, because
 * a rename debounces like every other write and the singer must see it land in
 * the same moment they typed it. And the open song is added when the vault has
 * not seen it: a first visit mints an id and writes nothing until the singer
 * makes something, and that song still belongs in the list, because it is the
 * one they are in.
 */
export function libraryRows(
	stored: readonly SongSummary[],
	open: SongSummary,
	untitled: string,
	openIsReadOnly = false,
): SongRow[] {
	// N.67 step 6, found on the walk 2026-08-18. THE LIVE NAME IS NOT LAID OVER A
	// SONG THAT CANNOT BE WRITTEN TO. A record that failed validation opens as a
	// rebuilt stand-in with an EMPTY name, the page then auto-names it from
	// whatever is on screen, and the row drew that invented name beside a
	// sentence promising the record had been left untouched. The two contradicted
	// each other and the invented one was the lie: it can never be stored.
	// The open song's own failure is laid over its row, so the row speaks even where
	// the list read the song a moment later, or was refused altogether.
	const live = stored.map((song) => {
		if (song.id !== open.id) return song;
		const readFailure = song.readFailure ?? open.readFailure ?? null;
		return openIsReadOnly ? { ...song, readFailure } : { ...song, name: open.name, readFailure };
	});
	if (!live.some((song) => song.id === open.id)) live.push(open);
	return toRows(live, untitled);
}

/** `base`, numbered where another song has it. A song never collides with itself. */
const untaken = (base: string, id: string, others: readonly SongSummary[]): string =>
	uniqueName(base, new Set(others.filter((song) => song.id !== id).map((song) => song.name)));

type Source = Exclude<NamedBy['by'], 'singer'>;
const SOURCES: readonly Source[] = ['piece', 'file', 'poem'];

const proposals: Record<Source, (record: SongRecord) => string> = {
	piece: fromPiece,
	file: (record) => fileBaseName(record.source?.fileName ?? ''),
	poem: (record) => nameTail('', record.publishedPoem ?? '', record.poem),
};

/** Whether Ilya gave the song the name it has. */
export const isIlyasName = ({ name, namedBy }: Pick<SongRecord, 'name' | 'namedBy'>): boolean =>
	namedBy !== undefined && namedBy.name === name && namedBy.by !== 'singer';

/** The two fields of a name the singer chose. */
export const chosenName = (name: string): Required<Pick<SongRecord, 'name' | 'namedBy'>> => ({ name, namedBy: { name, by: 'singer' } });

/**
 * The new name for a song after the singer's material changed, or null where it keeps the one it has.
 *
 * A song with no name takes its first. After that A NAME ILYA GAVE FOLLOWS WHAT IT WAS BUILT FROM, because a poem or a title typed by
 * hand arrives one letter at a time: written once and left alone, the name of «На заре ты её не буди» was «Н». It follows its own
 * source only, so a title typed later does not take the poem's name away, and a poem that is cleared leaves the name standing. The
 * record says who gave the name, so a page closed in the middle of the first words goes on from there.
 *
 * A NAME THE SINGER CHOSE IS NEVER TOUCHED, nor one that nobody can say who gave.
 */
export function followName(record: SongRecord, others: readonly SongSummary[]): NamedBy | null {
	if (record.name !== '' && !isIlyasName(record)) return null;
	const by = record.name === '' ? SOURCES.find((source) => proposals[source](record) !== '') : (record.namedBy?.by as Source);
	const base = by ? proposals[by](record) : '';
	const name = untaken(base, record.id, others);
	return by && base !== '' && name !== record.name ? { by, name } : null;
}

/** A name that is one letter, with or without the numeral `uniqueName` appends. */
const ONE_LETTER = /^\p{L}(?: \(\d+\))?$/u;

export const isOneLetterName = (name: string): boolean => ONE_LETTER.test(name);

/**
 * A song that its first typed letter named, with its whole name; any other song as it came. For songs kept or exported before
 * `followName`: the one repair `openLibrary` makes, and a binder's songs as they come in. Only a letter that begins the song's own
 * title, file name, or poem is touched, and never one that somebody is known to have given.
 */
export function withWholeName(record: SongRecord, others: readonly SongSummary[]): SongRecord {
	if (!isOneLetterName(record.name) || record.namedBy?.name === record.name) return record;
	const [letter] = record.name;
	const title = record.metadata.title.trim();
	const grown = (words: string): boolean => words !== letter && words.startsWith(letter);
	const by = SOURCES.find((source) => grown(proposals[source](record)) || (source === 'piece' && grown(title)));
	if (!by) return record;
	const name = untaken(proposals[by](record), record.id, others);
	return { ...record, name, namedBy: { name, by } };
}

/* ── The six operations ─────────────────────────────────────────── */

/** Every song, newest work first. A driver that throws is an empty list, never a crash. */
export async function listSongs(store: PluralStore | undefined): Promise<SongSummary[]> {
	return (await listSongsOrNull(store)) ?? [];
}

/**
 * `listSongs` for a caller about to WRITE: null where the list could not be read,
 * which must not be mistaken for a library with nothing in it (`importBinder`).
 */
export async function listSongsOrNull(store: PluralStore | undefined): Promise<SongSummary[] | null> {
	if (!store) return [];
	try {
		return sortSongs(await store.list());
	} catch {
		return null;
	}
}

/**
 * A new, empty song, written before it is opened.
 *
 * WRITTEN FIRST, ON PURPOSE. The record is in the vault before the pointer
 * moves to it, so a reload between the two finds a song that is really there.
 * The name is left EMPTY: there is nothing to name it after yet, and it names
 * itself the first time there is (design §2.3, and `proposeName` above).
 */
export async function createSong(deps: {
	library: Library;
	newId: () => string;
	now: () => string;
}): Promise<{ ok: true; record: SongRecord } | { ok: false; reason: FailureReason }> {
	const record = emptySongRecord(deps.newId(), deps.now());
	const outcome = await deps.library.save(record);
	if (!outcome.ok) return { ok: false, reason: outcome.reason };
	return { ok: true, record };
}

/**
 * Rename a song that is not the one currently open.
 *
 * THE OPEN SONG IS RENAMED THROUGH ITS DOCUMENT AND NEVER THROUGH HERE. The
 * document holds the live record and would write its own `name` back over this
 * one on its next autosave, so a rename that went round it would appear to work
 * and then quietly undo itself.
 */
export async function renameSong(library: Library, id: string, name: string): Promise<Outcome> {
	const loaded = await library.load(id);
	if (loaded.reason === 'no-storage') return { ok: false, reason: 'no-storage' };
	// N.67 step 6, design §4. A RENAME IS A WRITE, AND A RECORD THAT FAILED
	// VALIDATION IS NEVER WRITTEN TO. Without this the rename would save the
	// REBUILT record over the damaged one, which is precisely the silent
	// laundering the salvage path exists to prevent: the song would come back
	// named, empty, and past saving.
	if (mustNotWrite(loaded.reason)) {
		return { ok: false, reason: loaded.reason };
	}
	return announced(id, library.save({ ...loaded.record, id, ...chosenName(name) }));
}

/** Remove a song and its bytes together, or neither (design §2.1). */
export async function deleteSong(store: PluralStore | undefined, id: string): Promise<Outcome> {
	if (!store) return { ok: false, reason: 'no-storage' };
	try {
		const outcome = await store.remove(id);
		if (outcome.ok) forgetUnsaved(globalStore(), id);
		return outcome;
	} catch {
		return { ok: false, reason: 'write-failed' };
	}
}

/**
 * Have I met this music before? Design §2.3 layer 2.
 *
 * The answer is always a PROMPT and never an action: a hash may guide, and only
 * the singer decides. The open song is excluded because recognizing the song
 * you are already in is not a recognition, and an empty fingerprint matches
 * nothing at all.
 */
export async function recognize(
	store: PluralStore | undefined,
	fingerprint: string,
	excludeId: string,
): Promise<SongSummary[]> {
	if (!store || fingerprint === '') return [];
	try {
		const found = await store.findByFingerprint(fingerprint);
		return sortSongs(found.filter((song) => song.id !== excludeId));
	} catch {
		return [];
	}
}
