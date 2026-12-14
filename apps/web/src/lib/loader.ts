/**
 * Dictionary Loader (v4 — incremental merge architecture)
 *
 * Replaces the single JSON.parse() call with a line-by-line NDJSON parser
 * that yields to the event loop every CHUNK_SIZE entries. IndexedDB writes
 * are chunked to the same size. This keeps the mobile heap flat and prevents
 * the long-running-script kill that crashed iOS Safari and Android Chrome.
 *
 * Pipeline:
 * 1. Fetch dictionary-manifest.json for current content hash
 * 2. Check IndexedDB chunked cache against that hash
 * 3. If cache miss: fetch dictionary with progress reporting
 * 4. Parse NDJSON line-by-line, mapping compressed keys as we go
 * 5. Write parsed chunks to IndexedDB between event loop yields
 * 6. Load supplement + blurb in parallel with dictionary
 * 7. Inject into Phase 1 packages
 *
 * v4 change: parse each file immediately after fetch into a shared
 * dictionary object (mergeNDJSON), then discard raw lines before
 * fetching the next file. This halves peak heap on iOS Safari.
 *
 * Format detection: first character of dictionary text
 *   '[' → NDJSON (v3 build, streaming parse)
 *   '{' → legacy JSON (v2 build, single parse — fallback only)
 *
 * Key mapping (performed per-entry during parse):
 *   Build script output    →  Engine/gloss pipeline expectation
 *   s (number)             →  s (pass-through; engine reads entry.s)
 *   e (englishShort)  }    →  g: { en, fr } (BilingualGloss object)
 *   f (frenchShort)   }
 *   E (englishFull)        →  E (lazy gloss tier; merged in background)
 *   F (frenchFull)         →  F (lazy gloss tier; merged in background)
 *   p (pos)                →  p (pass-through; engine reads entry.p)
 *   l (lemma)              →  l (pass-through; engine reads entry.l)
 *
 * Tier 2 (2026-06): the build provenance field (r) is no longer shipped;
 * full glosses (E/F) live in a separate gloss tier listed in the manifest
 * as glossFiles, fetched in the background after the app is interactive
 * and merged into entries in place. Inspector/pipeline fall back to short
 * glosses (entry.F || entry.f) until the merge lands.
 *
 * Failure modes handled:
 * - IndexedDB unavailable (private browsing) → skips caching, still loads
 * - Fetch errors → reports error, engine falls back to inference mode
 * - Manifest fetch failure → the stored manifest (N.195) names the stored
 *   dictionary; fatal only when none was ever stored (first open offline)
 * - Supplement or blurb fetch rejected (no network) → the stored copy (N.195);
 *   a response that is not ok still throws
 * - Malformed NDJSON lines → skipped silently
 */

import { setStressDictionary, setSingerSupplement } from '@ilya/phonology';
import { setGlossDictionary } from '@ilya/dictionary';
import { setBlurbData } from '@ilya/blurb';
import type { BlurbData } from '@ilya/blurb';
import { loadPoemLibrary, POEM_KEY_PREFIX, poemStoreKey, type LoadedPoemLibrary } from './text/poem-library';

// -------------------------------------------------------------------
// Configuration
// -------------------------------------------------------------------

const DB_NAME = 'ilya-data';
const STORE_NAME = 'cache';
const MANIFEST_URL = '/data/dictionary-manifest.json';
const SUPPLEMENT_URL = '/data/singer-supplement.json';
/** N.14: array-valued entries for spellings with more than one stress. */
const HOMOGRAPH_URL = '/data/homographs.json';
const BLURB_URL = '/data/blurb-composer.json';
/**
 * N.195. The manifest that produced the stored dictionary, written only once
 * every chunk of it is, so a stored manifest always points at a complete copy.
 * It replaces the old `ilya-dict-hash`, which nothing wrote or read.
 */
const MANIFEST_STORE_KEY = 'ilya-dict-manifest';
/**
 * N.195. The last good copy of each small file. NOT `supplement` or `blurb`:
 * those are legacy keys that `cleanLegacyCache` deletes on every start.
 */
const SUPPLEMENT_STORE_KEY = 'data-singer-supplement';
const BLURB_STORE_KEY = 'data-blurb-composer';

// Number of NDJSON entries per IndexedDB transaction and per event loop yield
const CHUNK_SIZE = 1500;

/**
 * ONE TURN OF THE EVENT LOOP, NOT CLAMPED IN A HIDDEN TAB. QUEUE row 2j,
 * 2026-09-30. The loader yields every CHUNK_SIZE lines so the page stays
 * responsive. It yielded with `setTimeout(r, 0)`, and Chrome clamps timers in
 * a hidden tab to about one a second, so a dictionary restored in a background
 * tab took many minutes (Dann's Sunless no. 1 still loading at 94 s), and the
 * Text page waited with it. A message posted on a `MessageChannel` is a task
 * Chrome does not clamp, so the yield costs a turn, as it always meant to.
 * Where `MessageChannel` is missing (an old test runner), the timer stands in.
 */
function yieldTurn(): Promise<void> {
	if (typeof MessageChannel === 'undefined') return new Promise((r) => setTimeout(r, 0));
	return new Promise((resolve) => {
		const channel = new MessageChannel();
		channel.port1.onmessage = () => {
			channel.port1.close();
			resolve();
		};
		channel.port2.postMessage(null);
	});
}

// Old cache keys from the two-tier loader (cleaned up on first load)
const LEGACY_CACHE_KEYS = ['tier1', 'tier2', 'supplement', 'blurb'];

// -------------------------------------------------------------------
// Types
// -------------------------------------------------------------------

interface DictionaryManifest {
	version: string;
	hash: string;
	file?: string;
	files?: string[];
	/** Lazy gloss tier (Tier 2): full E/F glosses, fetched after interactive */
	glossFiles?: string[];
	/** The poem library (build 1): one file, named by its content hash, fetched after interactive. */
	poemFiles?: string[];
	poemHash?: string;
}

export interface LoaderState {
	isLoading: boolean;
	error: string | null;
	entryCount: number;
	durationMs: number;
	/** Fetch progress: 0 to 1 when determinable, -1 for indeterminate */
	progress: number;
	/**
	 * True once the homograph tier has been installed (`scheduleHomographTier`). It lands after the app is interactive, so a
	 * transcription made before it cannot match a homograph's gloss to the singer's stress; the page runs again when this turns true.
	 */
	homographsReady: boolean;
}

export interface LoaderCallbacks {
	onStateChange: (state: LoaderState) => void;
}

// -------------------------------------------------------------------
// IndexedDB — core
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

// -------------------------------------------------------------------
// IndexedDB — chunked cache (v3)
//
// Stores the dictionary as N chunks of CHUNK_SIZE NDJSON lines each.
// Keys:  dict-{hash}-chunk-0, dict-{hash}-chunk-1, ...
// Meta:  dict-{hash}-meta  → total chunk count (number)
//
// Each chunk is a string: CHUNK_SIZE lines joined by '\n'.
// Individual transactions are ~240 KB each — well within mobile IDB limits.
// -------------------------------------------------------------------

async function setCacheChunked(baseKey: string, lines: string[]): Promise<boolean> {
	let complete = true;
	try {
		const db = await openDB();
		const totalChunks = Math.ceil(lines.length / CHUNK_SIZE);

		for (let i = 0; i < totalChunks; i++) {
			const chunk = lines.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE).join('\n');
			await new Promise<void>((resolve) => {
				const tx = db.transaction(STORE_NAME, 'readwrite');
				tx.objectStore(STORE_NAME).put(chunk, `${baseKey}-chunk-${i}`);
				tx.oncomplete = () => resolve();
				tx.onerror = () => {
					complete = false;
					resolve();
				};
			});
			// Yield between chunk writes so we don't block the event loop
			await yieldTurn();
		}

		// Write meta last — its presence signals a complete cache write
		await new Promise<void>((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readwrite');
			tx.objectStore(STORE_NAME).put(totalChunks, `${baseKey}-meta`);
			tx.oncomplete = () => resolve();
			tx.onerror = () => {
				complete = false;
				resolve();
			};
		});
	} catch {
		// IndexedDB unavailable — silently skip caching
		return false;
	}
	return complete;
}

async function getCachedChunked(baseKey: string): Promise<string[] | null> {
	try {
		const db = await openDB();

		// Read meta first — if absent, cache is incomplete or missing
		const totalChunks = await new Promise<number | null>((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readonly');
			const req = tx.objectStore(STORE_NAME).get(`${baseKey}-meta`);
			req.onsuccess = () =>
				resolve(typeof req.result === 'number' ? req.result : null);
			req.onerror = () => resolve(null);
		});

		if (!totalChunks) return null;

		// Read each chunk and reassemble into a lines array
		const allLines: string[] = [];
		for (let i = 0; i < totalChunks; i++) {
			const chunk = await new Promise<string | null>((resolve) => {
				const tx = db.transaction(STORE_NAME, 'readonly');
				const req = tx.objectStore(STORE_NAME).get(`${baseKey}-chunk-${i}`);
				req.onsuccess = () =>
					resolve(typeof req.result === 'string' ? req.result : null);
				req.onerror = () => resolve(null);
			});
			if (chunk === null) return null; // incomplete write — force re-fetch
			allLines.push(...chunk.split('\n'));
		}

		return allLines;
	} catch {
		return null;
	}
}

// -------------------------------------------------------------------
// IndexedDB — legacy single-key cache (read-only, for backwards compat)
// -------------------------------------------------------------------

async function getCachedLegacy(key: string): Promise<string | null> {
	try {
		const db = await openDB();
		return new Promise((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readonly');
			const req = tx.objectStore(STORE_NAME).get(key);
			req.onsuccess = () => resolve((req.result as string) ?? null);
			req.onerror = () => resolve(null);
		});
	} catch {
		return null;
	}
}

// -------------------------------------------------------------------
// IndexedDB — single values (N.195: the manifest and the two small files)
// -------------------------------------------------------------------

async function getStored<T>(key: string): Promise<T | null> {
	try {
		const db = await openDB();
		return await new Promise<T | null>((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readonly');
			const req = tx.objectStore(STORE_NAME).get(key);
			req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
			req.onerror = () => resolve(null);
		});
	} catch {
		return null;
	}
}

async function setStored(key: string, value: unknown): Promise<boolean> {
	try {
		const db = await openDB();
		return await new Promise<boolean>((resolve) => {
			const tx = db.transaction(STORE_NAME, 'readwrite');
			tx.objectStore(STORE_NAME).put(value, key);
			tx.oncomplete = () => resolve(true);
			tx.onerror = () => resolve(false);
		});
	} catch {
		return false;
	}
}

// -------------------------------------------------------------------
// IndexedDB — cleanup
// -------------------------------------------------------------------

/**
 * Remove legacy two-tier cache entries and any stale dictionary chunks.
 * Uses startsWith(dict-{currentHash}) so we preserve all chunks for the
 * current hash (chunk-0, chunk-1, ..., meta) while deleting old hashes.
 *
 * Poem library (build 1): a `poems-` key other than `poems-{poemHash}` is a
 * library from an earlier build and goes. With no `poemHash` (a manifest that
 * names no library) every `poems-` key goes, since nothing will read one.
 */
async function cleanLegacyCache(currentHash: string, poemHash?: string): Promise<void> {
	try {
		const db = await openDB();
		const tx = db.transaction(STORE_NAME, 'readwrite');
		const store = tx.objectStore(STORE_NAME);

		// Remove old two-tier keys
		for (const key of LEGACY_CACHE_KEYS) {
			store.delete(key);
		}

		// Remove stale dictionary and gloss-tier entries
		// Keep anything that starts with dict-{currentHash} or gloss-{currentHash}
		// (chunks + meta); delete everything else under those prefixes.
		const keysReq = store.getAllKeys();
		keysReq.onsuccess = () => {
			for (const key of keysReq.result) {
				if (typeof key !== 'string') continue;
				const staleDict =
					key.startsWith('dict-') && !key.startsWith(`dict-${currentHash}`);
				const staleGloss =
					key.startsWith('gloss-') && !key.startsWith(`gloss-${currentHash}`);
				const stalePoems = key.startsWith(POEM_KEY_PREFIX) && (poemHash === undefined || key !== poemStoreKey(poemHash));
				if (staleDict || staleGloss || stalePoems) {
					store.delete(key);
				}
			}
		};

		await new Promise<void>((resolve) => {
			tx.oncomplete = () => resolve();
			tx.onerror = () => resolve();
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

/** A stored manifest is used only when it names a dictionary. */
function isManifest(value: unknown): value is DictionaryManifest {
	const m = value as DictionaryManifest | null;
	return !!m && typeof m.hash === 'string' && (Array.isArray(m.files) || typeof m.file === 'string');
}

// -------------------------------------------------------------------
// Fetch with Progress
// -------------------------------------------------------------------

/**
 * Fetch a URL and report download progress via callback.
 * Uses ReadableStream byte counting when Content-Length is available.
 * Falls back to indeterminate progress (-1) otherwise.
 */
async function fetchWithProgress(
	url: string,
	onProgress: (progress: number) => void
): Promise<string> {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}: ${response.statusText}`);
	}

	// Content-Length may be absent with chunked/gzip transfer
	const contentLength = response.headers.get('content-length');
	const totalBytes = contentLength ? parseInt(contentLength, 10) : null;

	if (!response.body || !totalBytes) {
		onProgress(-1);
		return response.text();
	}

	const reader = response.body.getReader();
	const chunks: Uint8Array[] = [];
	let receivedBytes = 0;

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
		receivedBytes += value.length;
		onProgress(Math.min(receivedBytes / totalBytes, 1.0));
	}

	const decoder = new TextDecoder();
	const textParts: string[] = [];
	for (const chunk of chunks) {
		textParts.push(decoder.decode(chunk, { stream: true }));
	}
	textParts.push(decoder.decode());
	return textParts.join('');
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
// Entry Mapping: Compressed Keys → Engine-Expected Format
// -------------------------------------------------------------------

function mapSingleEntry(entry: any): void {
	// Compose bilingual gloss from short fields
	if (entry.e !== undefined || entry.f !== undefined) {
		entry.g = {
			en: entry.e || '',
			fr: entry.f || '',
			// Lane 149: the short French is a machine translation (the circled T).
			...(entry.t === 1 ? { t: 1 } : {})
		};
	}

	// E and F (full glosses) arrive later via the lazy gloss tier and are
	// merged in place by mergeGlossTier(). Nothing to map here.
}

// -------------------------------------------------------------------
// NDJSON Parser — streaming, incremental merge, with event loop yields
// -------------------------------------------------------------------

/**
 * Parse NDJSON lines and merge entries into an existing dictionary object.
 * Each line is: ["word", {compressed entry}]
 *
 * v4: writes into a caller-supplied object rather than returning a new one.
 * This allows the caller to discard the raw lines array after each file,
 * enabling GC between file loads and halving peak heap on iOS Safari.
 *
 * Yields to the event loop every CHUNK_SIZE entries to prevent
 * the long-running-script kill on mobile browsers.
 *
 * Applies mapSingleEntry() per entry during parse — no separate pass needed.
 */
async function mergeNDJSON(
	lines: string[],
	dictionary: Record<string, any>,
	onProgress: (progress: number) => void
): Promise<void> {
	const total = lines.length;

	for (let i = 0; i < total; i++) {
		const line = lines[i];
		if (!line.trim()) continue;
		try {
			const [word, entry] = JSON.parse(line);
			mapSingleEntry(entry);
			dictionary[word] = entry;
		} catch {
			// Skip malformed lines silently
		}

		// Yield every CHUNK_SIZE entries
		if (i > 0 && i % CHUNK_SIZE === 0) {
			onProgress(-1);
			await yieldTurn();
		}
	}
}

// -------------------------------------------------------------------
// Gloss tier (Tier 2) — lazy background load of full glosses
// -------------------------------------------------------------------

/**
 * Merge gloss-tier NDJSON lines into the live dictionary in place.
 * Each line is: ["word", { E?, F?, T? }] (T: lane 149, the full French is machine-translated)
 *
 * Entries are mutated directly. Both @ilya/phonology and @ilya/dictionary
 * hold the same dictionary object by reference, so merged full glosses
 * become visible everywhere without re-injection. Words absent from the
 * dictionary (none expected) are skipped silently.
 *
 * Yields to the event loop every CHUNK_SIZE entries, same as mergeNDJSON.
 */
export async function mergeGlossTier(
	lines: string[],
	dictionary: Record<string, any>
): Promise<void> {
	const total = lines.length;
	for (let i = 0; i < total; i++) {
		const line = lines[i];
		if (!line.trim()) continue;
		try {
			const [word, gloss] = JSON.parse(line);
			const entry = dictionary[word];
			if (entry) {
				// N.14: a homograph headword holds an ARRAY of entries. The gloss
				// tier was generated against the one-entry-per-headword shards, so
				// its E/F belong to the entry those shards shipped, which
				// build-homographs.mjs guarantees is element 0. Writing E onto the
				// array itself would set a property nothing reads and lose the full
				// gloss silently.
				const target = Array.isArray(entry) ? entry[0] : entry;
				if (target) {
					if (gloss.E !== undefined) target.E = gloss.E;
					if (gloss.F !== undefined) target.F = gloss.F;
					if (gloss.T !== undefined) target.T = gloss.T;
				}
			}
		} catch {
			// Skip malformed lines silently
		}
		if (i > 0 && i % CHUNK_SIZE === 0) {
			await yieldTurn();
		}
	}
}

/**
 * Fetch and merge the lazy gloss tier listed in the manifest.
 * Cache keys: gloss-{hash}-part{i} (chunked, same machinery as the
 * core dictionary). Failures are non-fatal: the app keeps running on
 * short glosses, and the next visit retries.
 */
async function loadGlossTier(
	manifest: DictionaryManifest,
	dictionary: Record<string, any>
): Promise<void> {
	const glossFiles = manifest.glossFiles ?? [];
	for (let i = 0; i < glossFiles.length; i++) {
		const cacheKey = `gloss-${manifest.hash}-part${i}`;

		let lines = await getCachedChunked(cacheKey);
		if (!lines) {
			const response = await fetch(`/data/${glossFiles[i]}`);
			if (!response.ok) {
				throw new Error(`Gloss tier fetch failed: HTTP ${response.status}`);
			}
			const text = await response.text();
			lines = text.split(/\r?\n/).filter((l) => l.trim());
			// Cache in the background
			setCacheChunked(cacheKey, lines);
		}

		await mergeGlossTier(lines, dictionary);
		// lines goes out of scope here — eligible for GC before next fetch
	}
}

// -------------------------------------------------------------------
// Homograph tier (N.14) — lazy background load of array-valued entries
// -------------------------------------------------------------------

/**
 * Fetch data/homographs.json and install its array-valued entries into the
 * live dictionary in place.
 *
 * The shards hold exactly one entry per headword, so a spelling with two
 * stress positions can only ship one of them. This tier supplies the rest.
 * Every consumer already reads arrays: engine.ts:707-717 returns isHomograph
 * with allEntries, gloss.ts:53 returns them, pipeline.ts:338-343 picks the
 * entry matching the singer's stress, and InspectorPanel.svelte:1026-1044
 * renders them all.
 *
 * Element 0 is the entry the shards shipped, verbatim, so nothing a singer
 * has already transcribed changes. Failures are non-fatal: the app keeps the
 * single-entry behaviour it has today.
 */
async function loadHomographTier(dictionary: Record<string, any>, onInstalled: () => void): Promise<void> {
	const response = await fetch(HOMOGRAPH_URL);
	if (!response.ok) {
		throw new Error(`Homograph tier fetch failed: HTTP ${response.status}`);
	}
	const payload: Record<string, any[]> = await response.json();
	installHomographEntries(dictionary, payload);
	onInstalled();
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
		if (existing.T !== undefined && entries[0].T === undefined) entries[0].T = existing.T;

		dictionary[word] = entries;
		installed++;
	}
	return installed;
}

/**
 * Schedule the homograph tier after the app is interactive, on the same
 * idle machinery as the gloss tier. Non-fatal by design.
 */
function scheduleHomographTier(dictionary: Record<string, any>, onInstalled: () => void): void {
	const start = () => {
		loadHomographTier(dictionary, onInstalled).catch((error: unknown) => {
			const message = error instanceof Error ? error.message : String(error);
			console.warn('[Ilya] Homograph tier unavailable:', message);
		});
	};
	if (typeof requestIdleCallback === 'function') {
		requestIdleCallback(start, { timeout: 5000 });
	} else {
		setTimeout(start, 0);
	}
}

/**
 * Schedule the gloss tier to load after the app is interactive.
 * Uses requestIdleCallback where available, with a setTimeout fallback.
 */
function scheduleGlossTier(
	manifest: DictionaryManifest,
	dictionary: Record<string, any>
): void {
	if (!manifest.glossFiles || manifest.glossFiles.length === 0) return;

	const start = () => {
		loadGlossTier(manifest, dictionary).catch((err) => {
			console.warn('[Ilya] Gloss tier load failed (short glosses remain in use):', err);
		});
	};

	if (typeof requestIdleCallback === 'function') {
		requestIdleCallback(start, { timeout: 5000 });
	} else {
		setTimeout(start, 1500);
	}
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

/**
 * Schedule the poem library to load after the app is interactive, as the gloss
 * tier is: on an idle callback (5 s at most), else a timer. Non-blocking; a
 * failure answers `null` and is not an error.
 */
function schedulePoemTier(manifest: DictionaryManifest): void {
	const start = () => {
		loadPoemLibrary(manifest, { fetchFile: (url) => fetch(url), getStored, setStored }).then(settlePoemLibrary, () => settlePoemLibrary(null));
	};

	if (typeof requestIdleCallback === 'function') {
		requestIdleCallback(start, { timeout: 5000 });
	} else {
		setTimeout(start, 1500);
	}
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
		homographsReady: false
	};
	callbacks.onStateChange({ ...state });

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

		const cacheKey = `dict-${manifest.hash}`;

		// Support both single-file (file) and split-file (files) manifest formats
		const dictionaryFiles: string[] = manifest.files
			? manifest.files
			: manifest.file
				? [manifest.file]
				: [];

		if (dictionaryFiles.length === 0) {
			throw new Error('Dictionary manifest contains no file references.');
		}

		// Step 2: Clean legacy cache (fire-and-forget)
		cleanLegacyCache(manifest.hash, manifest.poemHash);

		// Step 3: Load and parse each dictionary file immediately after fetch.
		// Parsing into a shared object before fetching the next file allows
		// the raw lines array to be GC'd, halving peak heap on iOS Safari.
		const dictionary: Record<string, any> = {};
		const chunkWrites: Promise<boolean>[] = [];

		for (let i = 0; i < dictionaryFiles.length; i++) {
			const file = dictionaryFiles[i];
			const url = `/data/${file}`;
			const fileCacheKey = dictionaryFiles.length > 1
				? `${cacheKey}-part${i}`
				: cacheKey;

			const { lines, written } = await loadDictionaryData(fileCacheKey, url, state, callbacks);
			chunkWrites.push(written);

			state.progress = -1;
			callbacks.onStateChange({ ...state });
			
			await mergeNDJSON(lines, dictionary, (progress) => {
				state.progress = progress;
				callbacks.onStateChange({ ...state });
			});
			// lines goes out of scope here — eligible for GC before next fetch
		}

		// N.195: store the manifest only once every chunk it names is written, so
		// a stored manifest always points at a complete dictionary. Chained, not
		// awaited: the start never waits on IndexedDB (the writes were already
		// fire-and-forget). A manifest read from the store is not written back.
		if (!manifestFromStore) {
			void Promise.all(chunkWrites)
				.then((done) => (done.every(Boolean) ? setStored(MANIFEST_STORE_KEY, manifest) : false))
				.catch(() => false);
		}

		const [supplementData, blurbData] = await Promise.all([
			loadJsonFile(SUPPLEMENT_URL, SUPPLEMENT_STORE_KEY),
			loadJsonFile<BlurbData>(BLURB_URL, BLURB_STORE_KEY)
		]);

		// Step 4: Inject into Phase 1 packages
		setStressDictionary(dictionary);
		setSingerSupplement(supplementData);
		setGlossDictionary(dictionary);
		setBlurbData(blurbData);

		const entryCount = Object.keys(dictionary).length;
		const durationMs = Math.round(performance.now() - start);

		state.isLoading = false;
		state.entryCount = entryCount;
		state.durationMs = durationMs;
		state.progress = 1;
		callbacks.onStateChange({ ...state });

		// Tier 2: schedule the lazy gloss tier (full E/F glosses) now that
		// the app is interactive. Non-blocking; failures are non-fatal.
		scheduleGlossTier(manifest, dictionary);
		scheduleHomographTier(dictionary, () => {
			state.homographsReady = true;
			callbacks.onStateChange({ ...state });
		});
		schedulePoemTier(manifest);
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		console.error('[Ilya] Dictionary loading failed:', message);

		state.isLoading = false;
		state.error = message;
		state.progress = 0;
		callbacks.onStateChange({ ...state });
		settlePoemLibrary(null);
	}
}

// -------------------------------------------------------------------
// Dictionary Loading (chunked cache → network with progress)
// -------------------------------------------------------------------

/**
 * Load dictionary lines from IndexedDB chunked cache or network.
 * Returns an array of NDJSON lines ready for mergeNDJSON(), and `written`,
 * which resolves true once those lines are complete in the chunked cache
 * (already, for a hit) and false if a write failed. Nothing waits on it.
 *
 * Cache read path: chunked IDB (v3) → legacy single-key IDB (v2) → network
 * Cache write path: chunked IDB only (v3)
 */
async function loadDictionaryData(
	cacheKey: string,
	url: string,
	state: LoaderState,
	callbacks: LoaderCallbacks
): Promise<{ lines: string[]; written: Promise<boolean> }> {
	// Try chunked cache first (v3)
	const cachedLines = await getCachedChunked(cacheKey);
	if (cachedLines) {
		state.progress = 1;
		callbacks.onStateChange({ ...state });
		return { lines: cachedLines, written: Promise.resolve(true) };
	}

	// Try legacy single-key cache (v2 — handles existing installations)
	const legacyText = await getCachedLegacy(cacheKey);
	if (legacyText) {
		state.progress = 1;
		callbacks.onStateChange({ ...state });
		const lines = legacyText.split(/\r?\n/).filter((l) => l.trim());
		// Migrate to chunked cache in the background
		return { lines, written: setCacheChunked(cacheKey, lines) };
	}

	// Cache miss — fetch with progress
	const text = await fetchWithProgress(url, (progress) => {
		state.progress = progress;
		callbacks.onStateChange({ ...state });
	});

	const lines = text.split(/\r?\n/).filter((l) => l.trim());

	// Write to chunked cache in the background
	return { lines, written: setCacheChunked(cacheKey, lines) };
}
