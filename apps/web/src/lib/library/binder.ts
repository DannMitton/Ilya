/**
 * binder.ts — the `.ilya` archive, written and read.
 *
 * N.67 step 5. Design §5. **Plain TypeScript**: no runes, no
 * Svelte, no browser API beyond the platform's own compression, so every
 * decision in here is gate-checked in node.
 *
 * WHY THE BINDER EXISTS, AND WHAT IT IS NOT. Design §8: the browser genuinely
 * destroys data. Safari evicts, a wipe wipes, a phone is lost. The binder is
 * the only thing that survives any of those, and its character is DESIGNED,
 * not accidental: it is a BACKUP, produced into the singer's own Files or
 * Downloads, addressed to nobody.
 *
 * **THERE IS NO SHARING AFFORDANCE HERE AND THERE MUST NOT BE ONE.** No
 * recipient field, no send, and above all no `navigator.share`, which is
 * exactly the affordance §8 rules out. The moment a binder is handed to another
 * person, that act is the person's, not the tool's, and the tool is built so
 * that it has no distribution surface to misuse. If a future change adds one,
 * it is not a feature, it is a change to the legal character of the product.
 */
import { listZipEntries, readEntryData } from '$lib/reader/zip-reader';
import { buildZip, utf8, type ZipMember } from './zip-writer';
import { validateRecord } from './library';
import { proposeName } from './songs';
import type { SourceBytes } from './driver';
import type { SongRecord } from './types';

export const BINDER_FORMAT = 'ilya-binder';
/**
 * The newest schema this reader takes. Schema 2 (Ilya 2027, Dann's approval
 * 2026-12-10) adds the optional `settings` section: the singer's voices, the
 * personal glossary, and the IPA preferences.
 *
 * A BINDER THAT CARRIES NO SETTINGS IS STILL WRITTEN AS SCHEMA 1, byte for byte
 * the shape it always was, so one exported song still opens in an Ilya from
 * before schema 2. A binder that carries settings is written as schema 2, and
 * an older Ilya refuses it with `binder.err.newer` rather than taking its songs
 * and dropping the voices while appearing to succeed.
 */
export const BINDER_SCHEMA = 2;
/** The schema a binder of songs alone is written as. */
export const BINDER_SONGS_SCHEMA = 1;
export const BINDER_EXTENSION = '.ilya';
export const MANIFEST_NAME = 'manifest.json';

export interface BinderManifest {
	format: typeof BINDER_FORMAT;
	schema: number;
	appVersion: string;
	/** The commit the bundle was built from. Optional: a binder written before N.202 has none, and the reader ignores it. */
	build?: string;
	exportedAt: string;
	songs: { id: string; name: string; path: string }[];
	/** Schema 2: the path of each settings member the binder carries. Absent in a binder of songs alone. */
	settings?: Partial<Record<SettingsPart, string>>;
}

/**
 * Schema 2's settings section, AS JSON VALUES AND NOTHING MORE.
 *
 * This file knows the format, not the acts (`exchange.ts`'s header): it writes
 * each part as the JSON it is handed and reads it back the same way. What a
 * part must look like, and what an import does with it, is `backup.ts`, which
 * validates every part before a byte of it reaches storage.
 */
export type SettingsPart = 'voices' | 'glossary' | 'ipa';
export type BinderSettings = Partial<Record<SettingsPart, unknown>>;
const SETTINGS_PARTS: readonly SettingsPart[] = ['voices', 'glossary', 'ipa'];

function settingsPath(part: SettingsPart): string {
	return `settings/${part}.json`;
}

/** The parts actually present, in a fixed order, so an empty section writes nothing. */
function presentParts(settings: BinderSettings | undefined): SettingsPart[] {
	return settings ? SETTINGS_PARTS.filter((part) => settings[part] !== undefined) : [];
}

/* ── Naming (design §2.3 layer 3, landing here at last) ─────────── */

/**
 * The song's display name, built from what the singer supplied.
 *
 * *Composer, title* first, because that is how a singer names a piece to
 * another singer. Then the poem's opening words, because a song with no score
 * header still has words. Then the date, because something must be said.
 *
 * Nothing keys on this. It is for human eyes, and the singer may edit it once
 * step 4b gives them somewhere to do so.
 */
export function autoName(record: SongRecord, today: string, untitled = 'Untitled'): string {
	// N.67 step 4b moved the material half to `songs.ts`, so the library door
	// and the binder cannot drift apart on what a song is called. What is left
	// here is the date fallback, which only the binder needs: the door shows an
	// unnamed song a placeholder it never stores.
	return proposeName(record) || `${untitled}, ${today}`;
}

/**
 * A file name a filesystem will accept, on every platform the singer might use.
 *
 * Windows refuses `\\ / : * ? " < > |`, macOS refuses `:` in the Finder, and
 * every platform dislikes a leading dot or a trailing space. Cyrillic, accents,
 * and spaces are all KEPT: they are the singer's own words, and every modern
 * filesystem takes them. Length is capped well under the 255-byte limit that
 * most enforce, counting BYTES rather than characters because Cyrillic is two
 * apiece.
 */
export function sanitizeFileName(name: string): string {
	return name
		.replace(/[\\/:*?"<>|]/g, ' ')
		// Control characters would be legal on some systems and awful on all.
		.replace(/[\u0000-\u001f\u007f]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/^\.+/, '')
		.trim();
}

/** The byte cap: 180, well under the 255 most filesystems enforce. Trims from the END. */
export function capFileNameBytes(safe: string): string {
	const encoder = new TextEncoder();
	while (encoder.encode(safe).length > 180) safe = safe.slice(0, -1).trim();
	return safe;
}

/** Both together: what a name becomes before it is a file name, empty allowed. Row 137 shares this with the page name. */
export function safeFileName(name: string): string {
	return capFileNameBytes(sanitizeFileName(name));
}

export function binderFileName(name: string, today: string, untitled = 'Untitled'): string {
	let safe = sanitizeFileName(name);
	if (!safe) safe = `${untitled}, ${today}`;
	return capFileNameBytes(safe) + BINDER_EXTENSION;
}

/* ── Writing ────────────────────────────────────────────────────── */

/**
 * Sources are STORED, not deflated, when they are already ZIP containers.
 *
 * Measured 2026-08-16: `gzip -9` on a 145,513-byte `.musx` returned 145,526,
 * thirteen bytes LARGER, because Finale's container is already a zip.
 * Deflating those spends processor time to grow the file. Plain-XML MusicXML
 * compresses well and is deflated. Design §5 names this as an implementation
 * nicety, and the reader handles both methods either way.
 */
function methodFor(fileName: string): 0 | 8 {
	return /\.(musx|mxl|mscz)$/i.test(fileName) ? 0 : 8;
}

/**
 * One song in a binder, going out or coming back.
 *
 * THE SAME TYPE ON BOTH SIDES, because design §5's "one format, two uses" is
 * only true if the writer and the reader agree on what a song in a binder is.
 * A binder of one song and a binder of the whole library differ in the length
 * of this array and in nothing else.
 */
export interface BinderSong {
	record: SongRecord;
	source: SourceBytes | null;
	/** The display name, so the caller decides naming policy, not this file. */
	name: string;
	/**
	 * The stored value EXACTLY AS IT WAS FOUND, present only for a song that
	 * failed validation.
	 *
	 * N.67 step 6, design §4's salvage path. `record` above is the rebuilt
	 * stand-in the app can run on, and it is not what the singer has. Where this
	 * is set it is what the writer puts in the file and what the reader hands
	 * back, so a damaged song survives a round trip damaged rather than being
	 * quietly repaired into something whole and empty.
	 */
	raw?: unknown;
}

export interface BuildBinderInput {
	songs: readonly BinderSong[];
	appVersion: string;
	build?: string;
	exportedAt: string;
	/** Schema 2. Absent, or with no part present, and the binder is written as schema 1. */
	settings?: BinderSettings;
}

/**
 * Write a binder of one song, or of a hundred.
 *
 * N.67 step 5 made this plural. Members are emitted GROUPED BY SONG, manifest
 * first and then each song's record followed by its own source, which mirrors
 * the `songs/<id>/` layout the reader walks and keeps a one-song binder byte
 * for byte the shape it always was.
 */
export async function buildBinder(input: BuildBinderInput): Promise<Uint8Array> {
	const { songs, appVersion, build, exportedAt, settings } = input;
	const parts = presentParts(settings);
	const manifest: BinderManifest = {
		format: BINDER_FORMAT,
		schema: parts.length > 0 ? BINDER_SCHEMA : BINDER_SONGS_SCHEMA,
		appVersion,
		...(build !== undefined ? { build } : {}),
		exportedAt,
		songs: songs.map(({ record, name }) => ({
			id: record.id,
			name,
			path: `songs/${record.id}/song.json`,
		})),
		...(parts.length > 0 ? { settings: Object.fromEntries(parts.map((part) => [part, settingsPath(part)])) } : {}),
	};

	const members: ZipMember[] = [
		{ name: MANIFEST_NAME, data: utf8(JSON.stringify(manifest, null, 2)), method: 8 },
	];
	for (const { record, source, raw } of songs) {
		members.push({
			name: `songs/${record.id}/song.json`,
			// THE RAW VALUE WINS WHERE THERE IS ONE. A song that could not be read
			// goes into the binder as the vault holds it; every other song goes in
			// as its record, which for a song that reads whole is the same object.
			data: utf8(JSON.stringify(raw !== undefined ? raw : record, null, 2)),
			method: 8,
		});
		if (source) {
			members.push({
				name: `songs/${record.id}/source/${source.fileName}`,
				data: new Uint8Array(source.bytes),
				method: methodFor(source.fileName),
			});
		}
	}
	for (const part of parts) {
		members.push({ name: settingsPath(part), data: utf8(JSON.stringify(settings![part], null, 2)), method: 8 });
	}
	return buildZip(members);
}

/* ── Reading ────────────────────────────────────────────────────── */

export type BinderFailure =
	| 'not-a-zip'
	| 'not-a-binder'
	| 'newer-schema'
	| 'no-songs'
	| 'malformed';

export type BinderReadResult =
	| { ok: true; manifest: BinderManifest; songs: BinderSong[]; settings?: BinderSettings }
	| { ok: false; reason: BinderFailure; schema?: number };

/**
 * Read a binder back, on this machine or another, from this version or an
 * older one.
 *
 * **NOTHING HERE THROWS AND NOTHING HERE WRITES.** A binder that cannot be
 * read is reported and left completely untouched, so trying costs nothing:
 * design §5's "the binder is untouched, so nothing is lost by trying".
 *
 * A NEWER SCHEMA IS REFUSED, NOT GUESSED AT. A future Ilya may add fields this
 * version would silently drop, and silently dropping a singer's work while
 * appearing to succeed is the worst thing this whole item exists to prevent.
 * Older schemas migrate forward: a schema 1 binder is a schema 2 binder with no
 * settings section, so it needs no step of its own and reads as it always did.
 */
export async function readBinder(bytes: Uint8Array, now: string): Promise<BinderReadResult> {
	let entries;
	try {
		entries = listZipEntries(bytes);
	} catch {
		return { ok: false, reason: 'not-a-zip' };
	}
	if (!entries.some((e) => e.name === MANIFEST_NAME)) return { ok: false, reason: 'not-a-binder' };

	let manifest: BinderManifest;
	try {
		const raw = new TextDecoder().decode(await readEntryData(bytes, entries.find((e) => e.name === MANIFEST_NAME)!));
		manifest = JSON.parse(raw) as BinderManifest;
	} catch {
		return { ok: false, reason: 'malformed' };
	}
	if (!manifest || manifest.format !== BINDER_FORMAT) return { ok: false, reason: 'not-a-binder' };
	if (typeof manifest.schema !== 'number') return { ok: false, reason: 'malformed' };
	if (manifest.schema > BINDER_SCHEMA) return { ok: false, reason: 'newer-schema', schema: manifest.schema };
	if (!Array.isArray(manifest.songs)) return { ok: false, reason: 'no-songs' };

	// Schema 2's settings, read before the songs so that a binder of voices
	// alone is not refused as empty. Schema 1 never carries them, and a schema 1
	// manifest that names some is read as it always was, songs only.
	let settings: BinderSettings | undefined;
	const declared = manifest.schema >= 2 && manifest.settings && typeof manifest.settings === 'object' ? manifest.settings : {};
	for (const part of SETTINGS_PARTS) {
		const path = (declared as Record<string, unknown>)[part];
		if (path === undefined) continue;
		const listed = typeof path === 'string' ? entries.find((e) => e.name === path) : undefined;
		if (!listed) return { ok: false, reason: 'malformed' };
		try {
			(settings ??= {})[part] = JSON.parse(new TextDecoder().decode(await readEntryData(bytes, listed)));
		} catch {
			return { ok: false, reason: 'malformed' };
		}
	}
	if (manifest.songs.length === 0 && !settings) return { ok: false, reason: 'no-songs' };

	const songs: BinderSong[] = [];
	for (const entry of manifest.songs) {
		const listed = entries.find((e) => e.name === entry.path);
		if (!listed) return { ok: false, reason: 'malformed' };
		let parsed: unknown;
		try {
			parsed = JSON.parse(new TextDecoder().decode(await readEntryData(bytes, listed)));
		} catch {
			return { ok: false, reason: 'malformed' };
		}
		// The same validator the vault uses, so a binder cannot smuggle in a
		// record shape the app would not otherwise accept.
		const validated = validateRecord(parsed, entry.id, now);
		// A RECORD FROM A NEWER ILYA REFUSES THE WHOLE FILE, design §5. It is not
		// damage and it is not salvageable here: a future version may carry fields
		// this code has no name for, and taking the ones it recognizes would drop
		// the rest while appearing to succeed.
		if (validated.reason === 'newer-schema') return { ok: false, reason: 'newer-schema' };

		const prefix = `songs/${entry.id}/source/`;
		const sourceEntry = entries.find((e) => e.name.startsWith(prefix));
		let source: SourceBytes | null = null;
		if (sourceEntry) {
			try {
				const data = await readEntryData(bytes, sourceEntry);
				const copy = new Uint8Array(data.length);
				copy.set(data);
				source = {
					songId: validated.record.id,
					fileName: sourceEntry.name.slice(prefix.length),
					bytes: copy.buffer,
					byteLength: copy.byteLength,
					contentHash: validated.record.source?.contentHash ?? '',
					importedAt: validated.record.source?.importedAt ?? now,
				};
			} catch {
				return { ok: false, reason: 'malformed' };
			}
		}
		// N.67 step 6. A SONG THAT FAILED VALIDATION IS CARRIED IN, NOT REFUSED.
		// Before this, one damaged record refused the entire binder, so the export
		// design §4 calls the salvage path had nowhere to be imported back to: the
		// singer could write the file and never read it. Nothing is smuggled by
		// carrying it, because it arrives marked unreadable and read-only, which
		// is exactly what it was in the origin it left.
		//
		// The raw value is kept only where it is an object under this entry's own
		// id. The songs store keys on `id`, so anything else could not be written
		// back under a key the library can find again, and the rebuilt stand-in is
		// then the honest thing to carry.
		const salvageable =
			validated.reason === 'malformed' &&
			!!parsed &&
			typeof parsed === 'object' &&
			(parsed as Record<string, unknown>).id === entry.id;
		songs.push(
			salvageable
				? { record: validated.record, source, name: entry.name ?? '', raw: parsed }
				: { record: validated.record, source, name: entry.name ?? '' },
		);
	}
	return settings ? { ok: true, manifest, songs, settings } : { ok: true, manifest, songs };
}
