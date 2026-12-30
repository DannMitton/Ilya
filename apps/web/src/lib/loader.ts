/**
 * Dictionary Loader (v5, lane 146b: the compact dictionary)
 *
 * The app no longer parses the dictionary. `pnpm dict:compact` compiles the
 * committed NDJSON shards and data/homographs.json into two binaries (lane
 * 146a, packages/dictionary/src/compact.ts), named in the manifest under
 * `compact`: the core (every headword with its stress, short glosses, part of
 * speech, lemma, and homograph arrays) and the full glosses. The JSON stays the
 * source of truth; the binaries are what a singer's device fetches and keeps.
 *
 * Pipeline:
 * 1. Fetch dictionary-manifest.json (no-cache); offline, the stored copy (N.195)
 * 2. Read the core binary from IndexedDB, else fetch it with byte progress: packed (`<core>.packed.bin.gz`, half the size), inflated with
 *    `DecompressionStream('gzip')`, unpacked, and checked against the hash in its name. Where any of that fails, `<core>.bin.gz`; where the
 *    platform cannot inflate or that is not served either, the raw `.bin`
 * 3. Open it (`CompactDictionary.open`: no parse, a few milliseconds) and
 *    inject it into Phase 1 through `compactDictionaryRecord`, so every lookup
 *    line in the engine and gloss pipeline reads it unchanged
 * 4. Load supplement + blurb (stored copies when offline, N.195)
 * 5. In idle time, fetch or read the gloss binary and attach it: every entry
 *    already handed out gains its full glosses (E/F) in place, as the JSON
 *    loader's merge did, so the inspector fills in without a re-run
 *
 * Homographs (N.14) live in the core binary, so they are ready when loading
 * ends; there is no homograph fetch any more. `homographsReady` turns true in
 * the same state change that ends loading.
 *
 * IndexedDB: each binary is ONE uncompressed ArrayBuffer under
 * `bin-<file>` (the file name carries its hash). The v3 chunk keys (`dict-`,
 * `gloss-`) and binaries of other builds are deleted before the new core is
 * stored, and the manifest record is written only after the core is (N.195),
 * so a stored manifest always names a binary this device holds.
 *
 * Old clients: the NDJSON shards and homographs.json stay deployed this
 * release, so a page from the previous build with a cold cache still works.
 *
 * Failure modes handled:
 * - IndexedDB unavailable (private browsing) → skips caching, still loads
 * - Fetch errors → reports error, engine falls back to inference mode
 * - Manifest fetch failure → the stored manifest (N.195) names the stored
 *   binary; fatal only when none was ever stored (first open offline, and the
 *   first offline open after this upgrade, whose stored manifest names none)
 * - Supplement or blurb fetch rejected (no network) → the stored copy (N.195);
 *   a response that is not ok still throws
 * - Gloss binary unavailable → short glosses remain; the next open retries
 */

import { CompactDictionary, compactDictionaryRecord, setDictionary, setSingerSupplement, type StressDictionary, unpackCore, unpackGloss } from '@ilya/dictionary';
import { setBlurbData } from '@ilya/blurb';
import type { BlurbData } from '@ilya/blurb';
import { messageOf } from './error-message';
import { FOURTH_LINE_KEY_PREFIX, fourthLineStoreKey, loadFourthLine, prepareFourthLines, type FourthLines } from './text/fourth-line';
import { loadPoemLibrary, POEM_KEY_PREFIX, poemStoreKey, type LoadedPoemLibrary, type PoemIO } from './text/poem-library';

// -------------------------------------------------------------------
// Configuration
// -------------------------------------------------------------------

const DB_NAME = 'ilya-data';
const STORE_NAME = 'cache';
const MANIFEST_URL = '/data/dictionary-manifest.json';
const SUPPLEMENT_URL = '/data/singer-supplement.json';
const BLURB_URL = '/data/blurb-composer.json';
/**
 * N.195. The manifest that produced the stored dictionary, written only once
 * the core binary it names is stored, so a stored manifest always points at a
 * complete copy.
 */
const MANIFEST_STORE_KEY = 'ilya-dict-manifest';
/**
 * N.195. The last good copy of each small file. NOT `supplement` or `blurb`:
 * those are legacy keys that `cleanLegacyCache` deletes on every start.
 */
const SUPPLEMENT_STORE_KEY = 'data-singer-supplement';
const BLURB_STORE_KEY = 'data-blurb-composer';
/** Lane 146b. A stored binary: `bin-<file>`. Neither `dict-` nor `gloss-`, which are the v3 chunk keys. */
const BIN_KEY_PREFIX = 'bin-';
const binKey = (file: string) => `${BIN_KEY_PREFIX}${file}`;

// Old cache keys from the two-tier loader (cleaned up on first load)
const LEGACY_CACHE_KEYS = ['tier1', 'tier2', 'supplement', 'blurb'];

// -------------------------------------------------------------------
// Types
// -------------------------------------------------------------------

interface CompactFile {
	/** File name in /data/; the raw binary. `<file>.gz` is the same bytes gzipped. */
	file: string;
	/** Uncompressed bytes. */
	bytes: number;
	/** Bytes of `<file>.gz`. */
	gzBytes: number;
	/** The same file, packed and gzipped (`packages/dictionary/src/compact-pack.ts`), and its size. */
	packed?: { file: string; bytes: number };
}

interface DictionaryManifest {
	version: string;
	hash: string;
	/** The NDJSON shards (the source of truth; kept deployed for old clients). */
	files?: string[];
	glossFiles?: string[];
	/** The compiled binaries the app reads. */
	compact?: { format: number; entries: number; core: CompactFile; gloss?: CompactFile };
	/** The poem library (build 1): one file, named by its content hash, fetched after interactive. */
	poemFiles?: string[];
	poemHash?: string;
	/** The library's prepared translations, fetched after the library. */
	fourthLineFile?: string;
	fourthLineHash?: string;
}

export interface LoaderState {
	isLoading: boolean;
	/** Why the dictionary did not load, in English, for the console. The singer reads `dict.failed`. */
	error: string | null;
	entryCount: number;
	durationMs: number;
	/**
	 * Fetch progress of the core binary: 0 to 1 by compressed bytes received, -1 only when the size is unknown. A stored binary goes
	 * from 0 to 1 at once. The gloss binary loads in the background and does not move it.
	 */
	progress: number;
	/** Compressed bytes of the core binary received so far (for the shared progress line). */
	receivedBytes: number;
	/** Compressed bytes of the core binary in all: `Content-Length`, else the manifest's size; null when neither is known. */
	totalBytes: number | null;
	/**
	 * True once homographs can be looked up. Lane 146b: they live in the core binary, so this turns true in the same state change that
	 * ends loading. Kept so `+page.svelte`'s re-run on it stays harmless.
	 */
	homographsReady: boolean;
}

export interface LoaderCallbacks {
	onStateChange: (state: LoaderState) => void;
}

// -------------------------------------------------------------------
// IndexedDB
// -------------------------------------------------------------------

function openDB(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				db.createObjectStore(STORE_NAME);
			}
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

/** One transaction on a connection of its own, closed once the transaction ends: an open one would block a later version's upgrade. */
async function inStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore, tx: IDBTransaction) => Promise<T>): Promise<T> {
	const db = await openDB();
	try {
		const tx = db.transaction(STORE_NAME, mode);
		return await work(tx.objectStore(STORE_NAME), tx);
	} finally {
		db.close();
	}
}

/** Whether the transaction was kept. */
const kept = (tx: IDBTransaction) =>
	new Promise<boolean>((resolve) => {
		tx.oncomplete = () => resolve(true);
		tx.onerror = () => resolve(false);
		tx.onabort = () => resolve(false);
	});

async function getStored<T>(key: string): Promise<T | null> {
	try {
		return await inStore('readonly', (store) =>
			new Promise<T | null>((resolve) => {
				const req = store.get(key);
				req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
				req.onerror = () => resolve(null);
			}),
		);
	} catch {
		return null;
	}
}

async function setStored(key: string, value: unknown): Promise<boolean> {
	try {
		return await inStore('readwrite', (store, tx) => {
			store.put(value, key);
			return kept(tx);
		});
	} catch {
		return false;
	}
}

/** A stored binary of the expected size, or null. */
async function getStoredBinary(ref: CompactFile): Promise<ArrayBuffer | null> {
	const stored = await getStored<unknown>(binKey(ref.file));
	return stored instanceof ArrayBuffer && stored.byteLength === ref.bytes ? stored : null;
}

// -------------------------------------------------------------------
// IndexedDB — cleanup
// -------------------------------------------------------------------

/**
 * Remove what this build no longer reads: the legacy two-tier keys, every v3
 * chunk key (`dict-`, `gloss-`: the NDJSON cache, which this loader never
 * reads), and any stored binary the manifest does not name. Freeing the v3
 * chunks first matters on a phone: they hold about 170 MB of text.
 *
 * Poem library (build 1): a `poems-` key other than `poems-{poemHash}` is a
 * library from an earlier build and goes. With no `poemHash` (a manifest that
 * names no library) every `poems-` key goes, since nothing will read one.
 */
async function cleanLegacyCache(manifest: DictionaryManifest): Promise<void> {
	const keep = new Set([manifest.compact?.core.file, manifest.compact?.gloss?.file].filter((f): f is string => !!f).map(binKey));
	const poemHash = manifest.poemHash;
	try {
		await inStore('readwrite', (store, tx) => {
			for (const key of LEGACY_CACHE_KEYS) store.delete(key);
			const keysReq = store.getAllKeys();
			keysReq.onsuccess = () => {
				for (const key of keysReq.result) {
					if (typeof key !== 'string') continue;
					const chunk = key.startsWith('dict-') || key.startsWith('gloss-');
					const staleBinary = key.startsWith(BIN_KEY_PREFIX) && !keep.has(key);
					const stalePoems = key.startsWith(POEM_KEY_PREFIX) && (poemHash === undefined || key !== poemStoreKey(poemHash));
					const staleLines = key.startsWith(FOURTH_LINE_KEY_PREFIX) && key !== fourthLineStoreKey(manifest.fourthLineHash ?? '');
					if (chunk || staleBinary || stalePoems || staleLines) store.delete(key);
				}
			};
			return kept(tx);
		});
	} catch {
		// Non-critical cleanup — silently skip
	}
}

// -------------------------------------------------------------------
// Manifest
// -------------------------------------------------------------------

async function fetchManifest(): Promise<DictionaryManifest> {
	const response = await fetch(MANIFEST_URL, { cache: 'no-cache' });
	if (!response.ok) {
		throw new Error(`Manifest fetch failed: HTTP ${response.status}`);
	}
	return response.json();
}

/**
 * A stored manifest is used only when it names a compact core. One stored by
 * the NDJSON loader names none, so the first offline open after the upgrade
 * reports the first-open-offline error rather than reading an old cache.
 */
function isManifest(value: unknown): value is DictionaryManifest {
	const m = value as DictionaryManifest | null;
	return !!m && typeof m.hash === 'string' && typeof m.compact?.core?.file === 'string' && typeof m.compact.core.bytes === 'number';
}

// -------------------------------------------------------------------
// Fetch a binary, with progress, and inflate it
// -------------------------------------------------------------------

const hasDecompression = () => typeof DecompressionStream === 'function';

/** Concatenate chunks into one exact-size ArrayBuffer. */
function concat(chunks: Uint8Array[], length: number): ArrayBuffer {
	const out = new Uint8Array(length);
	let at = 0;
	for (const c of chunks) {
		out.set(c, at);
		at += c.length;
	}
	return out.buffer;
}

/** Inflate gzip bytes; bytes that are not gzip (a server that already decoded them) pass through. */
async function gunzip(bytes: ArrayBuffer): Promise<ArrayBuffer> {
	const head = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
	if (head[0] !== 0x1f || head[1] !== 0x8b) return bytes;
	const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
	return new Response(stream).arrayBuffer();
}

type OnBytes = (received: number, total: number | null) => void;

/**
 * The bytes of one file in /data/, or the reason that the server gave none. `onBytes` reports them as they arrive; the total is
 * `Content-Length`, else `expected`, the manifest's size.
 */
async function download(file: string, expected: number, onBytes?: OnBytes): Promise<{ bytes: ArrayBuffer } | { refused: string }> {
	const response = await fetch(`/data/${file}`);
	if (!response.ok) return { refused: `HTTP ${response.status}: ${response.statusText} (${file})` };
	const header = parseInt(response.headers.get('content-length') ?? '', 10);
	const total = header > 0 ? header : expected > 0 ? expected : null;
	if (!response.body) {
		const bytes = await response.arrayBuffer();
		onBytes?.(bytes.byteLength, total);
		return { bytes };
	}
	const reader = response.body.getReader();
	const chunks: Uint8Array[] = [];
	let received = 0;
	onBytes?.(0, total);
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		received += value.length;
		onBytes?.(received, total);
	}
	return { bytes: concat(chunks, received) };
}

/** Whether the bytes are the file that the name promises: a binary's name carries the first 8 digits of its SHA-256. */
async function isNamed(file: string, bytes: Uint8Array): Promise<boolean> {
	if (!globalThis.crypto?.subtle) return true; // a page with no secure context: gzip's own checksum has passed
	const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>));
	const hash = Array.from(digest.subarray(0, 4), (b) => b.toString(16).padStart(2, '0')).join('');
	return file.includes(`.${hash}.`);
}

/**
 * Fetch one binary. Packed where the platform can inflate; anything wrong with that copy, short of a lost connection, falls back to `<file>.gz`,
 * and that one to the raw `<file>`.
 */
async function fetchBinary(ref: CompactFile, unpack: (packed: Uint8Array) => Uint8Array, onBytes?: OnBytes): Promise<ArrayBuffer> {
	if (hasDecompression()) {
		if (ref.packed) {
			const got = await download(ref.packed.file, ref.packed.bytes, onBytes);
			if ('bytes' in got) {
				try {
					const bytes = unpack(new Uint8Array(await gunzip(got.bytes)));
					if (await isNamed(ref.file, bytes)) return bytes.buffer as ArrayBuffer;
					console.warn(`[Ilya] ${ref.packed.file} is not the file it is named for; fetching ${ref.file}.gz.`);
				} catch (error) {
					console.warn(`[Ilya] ${ref.packed.file} did not unpack; fetching ${ref.file}.gz.`, error);
				}
			}
		}
		const got = await download(`${ref.file}.gz`, ref.gzBytes, onBytes);
		if ('bytes' in got) return gunzip(got.bytes);
	}
	const got = await download(ref.file, ref.bytes, onBytes);
	if ('refused' in got) throw new Error(got.refused);
	return got.bytes;
}

// -------------------------------------------------------------------
// Simple File Loading (supplement, blurb)
// -------------------------------------------------------------------

/**
 * N.195. A rejected `fetch` (no network) reads the last good copy stored under
 * `storeKey`; a response that is not ok throws, as it always did, because a
 * server that answered is not an absent network. A good response is stored in
 * the background for the next start without a connection.
 */
async function loadJsonFile<T = Record<string, unknown>>(url: string, storeKey: string): Promise<T> {
	let response: Response;
	try {
		response = await fetch(url);
	} catch (networkError) {
		const stored = await getStored<T>(storeKey);
		if (stored !== null) return stored;
		throw networkError;
	}
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}: ${response.statusText} (${url})`);
	}
	const data: T = await response.json();
	void setStored(storeKey, data);
	return data;
}

// -------------------------------------------------------------------
// The JSON merge rules, kept for tools that build a plain dictionary
// -------------------------------------------------------------------

/*
 * Lane 146b. The app no longer merges JSON: the compiler applies these rules
 * at build time (packages/dictionary/src/compact.ts, proven key for key by
 * packages/dictionary/tests/compact-dictionary.test.ts). `installHomographEntries`
 * stays exported because tools/ (n168-frequency-run, lane-120-song-test) build
 * a plain dictionary from the JSON with it.
 */

function mapSingleEntry(entry: any): void {
	// Compose bilingual gloss from short fields
	if (entry.e !== undefined || entry.f !== undefined) {
		entry.g = {
			en: entry.e || '',
			fr: entry.f || '',
			// The short French is a machine translation (the circled T).
			...(entry.t === 1 ? { t: 1 } : {})
		};
	}
}


/**
 * Install array-valued entries into a live dictionary, in place.
 *
 * Pure apart from the mutation it is asked to perform, and exported so the
 * rules below are testable without a network:
 *
 *  - A word the shards never shipped is skipped. This tier corrects entries;
 *    it does not introduce headwords.
 *  - A word already holding an array is skipped, so a second run is a no-op.
 *  - Every entry is passed through mapSingleEntry(), because the shards are
 *    mapped on parse and this payload is raw. Without it lookupStress reads an
 *    undefined gloss and the printed gloss goes blank.
 *  - E/F already merged onto the scalar entry by the gloss tier are carried
 *    onto element 0, so the two tiers may land in either order.
 *
 * @returns the number of headwords replaced.
 */
export function installHomographEntries(
	dictionary: Record<string, any>,
	payload: Record<string, any[]>
): number {
	let installed = 0;
	for (const [word, entries] of Object.entries(payload)) {
		if (!Array.isArray(entries) || entries.length < 2) continue;
		const existing = dictionary[word];
		if (!existing || Array.isArray(existing)) continue;

		for (const entry of entries) mapSingleEntry(entry);

		if (existing.E !== undefined && entries[0].E === undefined) entries[0].E = existing.E;
		if (existing.F !== undefined && entries[0].F === undefined) entries[0].F = existing.F;

		dictionary[word] = entries;
		installed++;
	}
	return installed;
}

// -------------------------------------------------------------------
// Gloss binary — lazy background load of full glosses
// -------------------------------------------------------------------

/**
 * Read or fetch the gloss binary and attach it to the open reader. Every entry
 * already handed out gains E/F in place, so words transcribed before it lands
 * show full glosses in the inspector afterwards, as before. Non-fatal: short
 * glosses remain, and the next open retries.
 */
async function loadGlossBinary(ref: CompactFile, reader: CompactDictionary, core: ArrayBuffer): Promise<void> {
	let bytes = await getStoredBinary(ref);
	const fetched = bytes === null;
	if (!bytes) bytes = await fetchBinary(ref, (packed) => unpackGloss(packed, new Uint8Array(core)));
	reader.attachGloss(bytes);
	if (fetched) void setStored(binKey(ref.file), bytes);
}

/** Run `start` once the app is interactive: on an idle callback (5 s at most), or after 1.5 s in a browser with none. */
function whenIdle(start: () => void): void {
	if (typeof requestIdleCallback === 'function') requestIdleCallback(start, { timeout: 5000 });
	else setTimeout(start, 1500);
}

let settleGloss: () => void = () => {};
const glossSettled: Promise<void> = new Promise((resolve) => {
	settleGloss = resolve;
});

function scheduleGlossBinary(manifest: DictionaryManifest, reader: CompactDictionary, core: ArrayBuffer): void {
	const ref = manifest.compact?.gloss;
	if (!ref) return settleGloss();

	whenIdle(() => {
		loadGlossBinary(ref, reader, core)
			.catch((err) => {
				console.warn('[Ilya] Gloss tier load failed (short glosses remain in use):', err);
			})
			.finally(settleGloss);
	});
}

/**
 * Poem library (build 1). The library as a promise: it resolves to the library
 * once the background tier has it, and to `null` when the manifest names none,
 * the file does not arrive, or the dictionary itself failed to load (review
 * amendment 13). A caller that awaits it is never left waiting on a failure,
 * and the app, on `null`, offers no poem and says nothing.
 */
let settlePoemLibrary: (library: LoadedPoemLibrary | null) => void = () => {};
export const poemLibrary: Promise<LoadedPoemLibrary | null> = new Promise((resolve) => {
	settlePoemLibrary = resolve;
});

/** The library's translations, ready to look up, or `null` as `poemLibrary` answers it. */
let settleFourthLines: (lines: FourthLines | null) => void = () => {};
export const fourthLines: Promise<FourthLines | null> = new Promise((resolve) => {
	settleFourthLines = resolve;
});

async function readyFourthLines(manifest: DictionaryManifest, io: PoemIO): Promise<FourthLines | null> {
	const [library, file] = await Promise.all([poemLibrary, loadFourthLine(manifest, io)]);
	return library && file && prepareFourthLines(library, file);
}

/** Settles when the dictionary, its full glosses, the poem library, and its translations have each arrived or failed: the connection is free (`keep-offline.ts`). */
export const everythingLoaded: Promise<unknown> = Promise.all([glossSettled, poemLibrary, fourthLines]);

/**
 * Schedule the poem library to load after the app is interactive, as the gloss
 * tier is: on an idle callback (5 s at most), else a timer. Non-blocking; a
 * failure answers `null` and is not an error.
 */
function schedulePoemTier(manifest: DictionaryManifest): void {
	whenIdle(() => {
		const io: PoemIO = { fetchFile: (url) => fetch(url), getStored, setStored };
		loadPoemLibrary(manifest, io).then(settlePoemLibrary, () => settlePoemLibrary(null));
		readyFourthLines(manifest, io).then(settleFourthLines, () => settleFourthLines(null));
	});
}

// -------------------------------------------------------------------
// Public API
// -------------------------------------------------------------------

/**
 * Load all dictionary data and inject into Phase 1 packages.
 *
 * Call once at app startup. Reports state via callbacks.
 * On failure, the engine's VERIFY cascade handles missing stress data
 * gracefully — the app remains usable in inference mode.
 */
export async function loadDictionary(callbacks: LoaderCallbacks): Promise<void> {
	const start = performance.now();

	const state: LoaderState = {
		isLoading: true,
		error: null,
		entryCount: 0,
		durationMs: 0,
		progress: 0,
		receivedBytes: 0,
		totalBytes: null,
		homographsReady: false
	};
	const emit = () => callbacks.onStateChange({ ...state });
	emit();

	try {
		// Step 1: Fetch manifest for current content hash
		let manifest: DictionaryManifest;
		let manifestFromStore = false;
		try {
			manifest = await fetchManifest();
		} catch (manifestError) {
			// N.195: with no manifest there is no key, so the stored dictionary was
			// never read. The manifest that produced it is stored beside it.
			const stored = await getStored<unknown>(MANIFEST_STORE_KEY);
			if (!isManifest(stored)) {
				throw new Error(
					'Could not load dictionary manifest. ' +
						'Please check that dictionary-manifest.json exists in /data/.'
				);
			}
			console.warn('[Ilya] Dictionary manifest unavailable; starting from the stored copy.');
			manifest = stored;
			manifestFromStore = true;
		}

		const core = manifest.compact?.core;
		if (!core) {
			throw new Error('Dictionary manifest names no compact dictionary.');
		}

		// Step 2: Clean what this build no longer reads (the v3 chunks, other
		// builds' binaries). Not awaited here; awaited before the new core is
		// stored, so the old chunks are gone before the binary takes their room.
		const cleaned = cleanLegacyCache(manifest);

		// Step 3: The core binary, stored or fetched
		let coreBytes = await getStoredBinary(core);
		const fetched = coreBytes === null;
		if (coreBytes) {
			state.progress = 1;
			state.receivedBytes = core.gzBytes;
			state.totalBytes = core.gzBytes;
			emit();
		} else {
			coreBytes = await fetchBinary(core, unpackCore, (received, total) => {
				state.receivedBytes = received;
				state.totalBytes = total;
				state.progress = total ? Math.min(received / total, 1) : -1;
				emit();
			});
		}
		const reader = CompactDictionary.open(coreBytes);

		// N.195: store the manifest only once the core it names is stored, so a
		// stored manifest always points at a complete dictionary. Chained, not
		// awaited: the start never waits on IndexedDB. A manifest read from the
		// store is not written back.
		if (fetched) {
			const bytes = coreBytes;
			void cleaned
				.then(() => setStored(binKey(core.file), bytes))
				.then((done) => (done && !manifestFromStore ? setStored(MANIFEST_STORE_KEY, manifest) : false))
				.catch(() => false);
		} else if (!manifestFromStore) {
			void setStored(MANIFEST_STORE_KEY, manifest);
		}

		const [supplementData, blurbData] = await Promise.all([
			loadJsonFile(SUPPLEMENT_URL, SUPPLEMENT_STORE_KEY),
			// The notes on a word's card are worth less than the dictionary: without them the readings stand (N.204 n-D6). The
			// supplement is not caught, because it holds stresses, and a reading made without it could be wrong with no sign.
			loadJsonFile<BlurbData>(BLURB_URL, BLURB_STORE_KEY).catch((error: unknown) => {
				console.warn('[Ilya] The card notes did not load:', error);
				return null;
			})
		]);

		// Step 4: Inject into Phase 1 packages. One record over the reader, held once,
		// in the dictionary package (dictionary-store.ts).
		const dictionary = compactDictionaryRecord(reader);
		setDictionary(dictionary);
		setSingerSupplement(supplementData as StressDictionary);
		if (blurbData) setBlurbData(blurbData);

		state.isLoading = false;
		state.entryCount = reader.size;
		state.durationMs = Math.round(performance.now() - start);
		state.progress = 1;
		state.homographsReady = true;
		emit();

		// Full glosses in idle time, then the poem library. Non-blocking; failures are non-fatal.
		scheduleGlossBinary(manifest, reader, coreBytes);
		schedulePoemTier(manifest);
	} catch (error: unknown) {
		const message = messageOf(error);
		console.error('[Ilya] Dictionary loading failed:', message);

		state.isLoading = false;
		state.error = message;
		state.progress = 0;
		emit();
		settleGloss();
		settlePoemLibrary(null);
		settleFourthLines(null);
	}
}
