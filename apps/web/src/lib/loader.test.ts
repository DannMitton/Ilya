/**
 * Homograph tier installation tests (N.14).
 *
 * The shards hold exactly one entry per headword, so a spelling with two
 * stress positions can only ship one of them. data/homographs.json supplies
 * the rest, and installHomographEntries puts them into the live dictionary
 * that @ilya/phonology and @ilya/dictionary both hold by reference.
 *
 * What is pinned down here is the plumbing that could silently lie rather
 * than throw:
 *
 *  - the raw payload needs mapSingleEntry's composed `g`, or lookupStress
 *    reads an undefined gloss and every printed gloss for these 6,763 words
 *    goes blank;
 *  - element 0 must remain the entry the shards shipped, because
 *    lookupStress returns entry[0] and nothing a singer has transcribed may
 *    move;
 *
 * Lane 146b: the app no longer runs these rules (the compiler does, and
 * packages/dictionary/tests/compact-dictionary.test.ts proves the result key
 * for key); `installHomographEntries` stays for the tools that build a plain
 * dictionary from the JSON. The mergeGlossTier tests went with mergeGlossTier;
 * the reader's own tests cover E/F on element 0 of a homograph array.
 *
 * The fixtures use горе, whose four readings are the case that prompted the
 * item. Glosses are copied from the payload the build produces.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { GraysonEngine } from '@ilya/phonology';
import { lookupFullEntry } from '@ilya/dictionary';
import { installHomographEntries, loadDictionary, type LoaderState } from './loader';
import { binaryResponse, compactFixture, type CompactFixture, packedFixture } from './compact-fixture.test-support';

/** As the shards ship it: the locative of гора, one entry, mapped on parse. */
function shippedGore() {
	return { s: 1, e: 'mountain', f: 'peine, chagrin', p: 'noun', l: 'гора', g: { en: 'mountain', fr: 'peine, chagrin' } };
}

/** As data/homographs.json holds it: raw, unmapped, shipped entry first. */
function payloadGore() {
	return {
		горе: [
			{ s: 1, e: 'mountain', f: 'peine, chagrin', p: 'noun', l: 'гора' },
			{ s: 1, e: 'up', p: 'adv', l: 'горе' },
			{ s: 0, e: 'grief, distress, sadness', p: 'noun', l: 'горе' },
		],
	};
}

describe('installHomographEntries (N.14)', () => {
	it('replaces the scalar entry with the array', () => {
		const dict: Record<string, any> = { горе: shippedGore() };
		const installed = installHomographEntries(dict, payloadGore());
		expect(installed).toBe(1);
		expect(Array.isArray(dict.горе)).toBe(true);
		expect(dict.горе).toHaveLength(3);
	});

	it('leaves element 0 as the reading the shards shipped', () => {
		const dict: Record<string, any> = { горе: shippedGore() };
		installHomographEntries(dict, payloadGore());
		// lookupStress returns entry[0]. If this moves, every existing score moves.
		expect(dict.горе[0].s).toBe(1);
		expect(dict.горе[0].l).toBe('гора');
	});

	it('composes g on every entry, not only the first', () => {
		const dict: Record<string, any> = { горе: shippedGore() };
		installHomographEntries(dict, payloadGore());
		// normalizeEntry reads `gloss ?? g`. Without this the page goes blank.
		expect(dict.горе[0].g).toEqual({ en: 'mountain', fr: 'peine, chagrin' });
		expect(dict.горе[1].g).toEqual({ en: 'up', fr: '' });
		expect(dict.горе[2].g).toEqual({ en: 'grief, distress, sadness', fr: '' });
	});

	it('skips a word the shards never shipped', () => {
		const dict: Record<string, any> = {};
		expect(installHomographEntries(dict, payloadGore())).toBe(0);
		expect(dict.горе).toBeUndefined();
	});

	it('is a no-op on a second run', () => {
		const dict: Record<string, any> = { горе: shippedGore() };
		expect(installHomographEntries(dict, payloadGore())).toBe(1);
		expect(installHomographEntries(dict, payloadGore())).toBe(0);
		expect(dict.горе).toHaveLength(3);
	});

	it('ignores a payload value that is not a real alternative', () => {
		const dict: Record<string, any> = { горе: shippedGore(), мука: { s: 1, e: 'flour', p: 'noun', l: 'мука' } };
		installHomographEntries(dict, { горе: [{ s: 1, e: 'mountain', p: 'noun', l: 'гора' }], мука: [] } as any);
		expect(Array.isArray(dict.горе)).toBe(false);
		expect(Array.isArray(dict.мука)).toBe(false);
	});
});

/**
 * N.195: the dictionary starts with no connection. Lane 146b: the same
 * assertions on the compact binary's keys (`bin-<file>` in place of the
 * `dict-` chunks), plus the upgrade cases.
 *
 * These drive the exported `loadDictionary` with a mocked global `fetch` and
 * `fake-indexeddb` on `globalThis`; `openDB` and the other internals are not
 * exported and are not reached around. A fresh `IDBFactory` per test.
 */
describe('loadDictionary without a connection (N.195)', () => {
	const fixtures = new Map<string, CompactFixture>();
	const fixture = (hash: string) => {
		if (!fixtures.has(hash)) fixtures.set(hash, compactFixture(hash, ['гора', 'горе'], { гора: { E: `a mountain (${hash})` } }));
		return fixtures.get(hash)!;
	};
	const manifestFor = (hash: string) => ({ version: 't', hash, files: [`d1.${hash}.json`, `d2.${hash}.json`], glossFiles: [`g.${hash}.json`], compact: fixture(hash).compact });
	const coreKey = (hash: string) => `bin-dictionary.core.${hash}.bin`;

	interface Net {
		manifest?: object | 'reject' | 'http500';
		json?: 'ok' | 'reject' | 'http503';
		blurb?: 'reject';
		files?: 'ok' | 'reject';
		gz?: 'ok' | 'http404';
	}
	let calls: string[];

	function serve(net: Net) {
		calls = [];
		vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
			const path = new URL(String(input), 'http://x').pathname;
			calls.push(path);
			const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
			if (path.endsWith('dictionary-manifest.json')) {
				if (net.manifest === 'reject') throw new TypeError('Failed to fetch');
				if (net.manifest === 'http500') return new Response('', { status: 500 });
				return json(net.manifest);
			}
			if (path.endsWith('singer-supplement.json') || path.endsWith('blurb-composer.json')) {
				if (net.json === 'reject' || (net.blurb === 'reject' && path.endsWith('blurb-composer.json'))) throw new TypeError('Failed to fetch');
				if (net.json === 'http503') return new Response('', { status: 503 });
				return json({});
			}
			if (net.files === 'reject') throw new TypeError('Failed to fetch');
			if (net.gz === 'http404' && path.endsWith('.gz')) return new Response('', { status: 404 });
			const name = path.slice('/data/'.length);
			for (const f of fixtures.values()) {
				const bytes = f.files.get(name);
				if (bytes) return binaryResponse(bytes);
			}
			return new Response('', { status: 404 });
		});
	}

	async function start(): Promise<LoaderState> {
		let last!: LoaderState;
		await loadDictionary({ onStateChange: (s) => (last = s) });
		return last;
	}

	const get = <T>(key: string): Promise<T | undefined> =>
		new Promise((resolve, reject) => {
			const open = indexedDB.open('ilya-data', 1);
			open.onupgradeneeded = () => open.result.createObjectStore('cache');
			open.onerror = () => reject(open.error);
			open.onsuccess = () => {
				const g = open.result.transaction('cache').objectStore('cache').get(key);
				g.onsuccess = () => resolve(g.result as T | undefined);
				g.onerror = () => reject(g.error);
			};
		});
	const put = (key: string, value: unknown): Promise<void> =>
		new Promise((resolve, reject) => {
			const open = indexedDB.open('ilya-data', 1);
			open.onupgradeneeded = () => open.result.createObjectStore('cache');
			open.onerror = () => reject(open.error);
			open.onsuccess = () => {
				const tx = open.result.transaction('cache', 'readwrite');
				tx.objectStore('cache').put(value, key);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			};
		});
	const keys = (): Promise<string[]> =>
		new Promise((resolve, reject) => {
			const open = indexedDB.open('ilya-data', 1);
			open.onupgradeneeded = () => open.result.createObjectStore('cache');
			open.onerror = () => reject(open.error);
			open.onsuccess = () => {
				const g = open.result.transaction('cache').objectStore('cache').getAllKeys();
				g.onsuccess = () => resolve(g.result.map(String));
				g.onerror = () => reject(g.error);
			};
		});

	beforeEach(() => {
		globalThis.indexedDB = new IDBFactory();
		// The background tiers are scheduled on idle; they are not under test.
		vi.stubGlobal('requestIdleCallback', () => 0);
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('(a) writes the manifest only after the core binary', async () => {
		const written: string[] = [];
		const original = IDBObjectStore.prototype.put;
		vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
			written.push(String(key));
			return original.call(this, value, key);
		});
		serve({ manifest: manifestFor('h1') });
		const state = await start();
		expect(state.error).toBeNull();
		await vi.waitFor(async () => expect(await get('ilya-dict-manifest')).toBeTruthy());
		const at = written.indexOf('ilya-dict-manifest');
		expect(written.indexOf(coreKey('h1'))).toBeGreaterThan(-1);
		expect(at).toBeGreaterThan(written.indexOf(coreKey('h1')));
		expect((await get<ArrayBuffer>(coreKey('h1')))?.byteLength).toBe(fixture('h1').compact.core.bytes);
	});

	// The one assertion that changes. Homographs are in the core binary, so they are ready when loading ends.
	it('homographsReady is true in the same state change that ends loading, and is announced once', async () => {
		serve({ manifest: manifestFor('h2') });
		const seen: LoaderState[] = [];
		await loadDictionary({ onStateChange: (s) => seen.push(s) });
		const last = seen[seen.length - 1];
		expect(last.isLoading).toBe(false);
		expect(last.homographsReady).toBe(true);
		expect(seen.filter((s) => s.homographsReady).length).toBe(1);
	});

	it('(a) stores no manifest when the binary write fails, so a stored manifest is never ahead of its dictionary', async () => {
		const original = IDBObjectStore.prototype.put;
		vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
			if (String(key).startsWith('bin-')) throw new Error('quota');
			return original.call(this, value, key);
		});
		serve({ manifest: manifestFor('h1') });
		expect((await start()).error).toBeNull();
		await vi.waitFor(async () => expect(await get('data-blurb-composer')).toBeDefined());
		await new Promise((r) => setTimeout(r, 50));
		expect(await get('ilya-dict-manifest')).toBeUndefined();
	});

	it('(b) a failed manifest with a stored one loads the dictionary from IndexedDB', async () => {
		serve({ manifest: manifestFor('h1') });
		expect((await start()).error).toBeNull();
		await vi.waitFor(async () => expect(await get('ilya-dict-manifest')).toBeTruthy());

		serve({ manifest: 'reject' });
		const state = await start();
		expect(state.error).toBeNull();
		expect(state.entryCount).toBe(2);
		expect(calls.some((c) => c.includes('.bin'))).toBe(false);
	});

	it('(b) a manifest that answers with an HTTP error also reads the stored one', async () => {
		serve({ manifest: manifestFor('h1') });
		await start();
		await vi.waitFor(async () => expect(await get('ilya-dict-manifest')).toBeTruthy());
		serve({ manifest: 'http500' });
		const state = await start();
		expect(state.error).toBeNull();
		expect(state.entryCount).toBe(2);
	});

	it('(c) a failed manifest with none stored gives the error it gave before', async () => {
		serve({ manifest: 'reject' });
		const state = await start();
		expect(state.error).toMatch(/^Could not load dictionary manifest\./);
		expect(state.entryCount).toBe(0);
	});

	it('(c) a stored value that does not name a dictionary is no manifest', async () => {
		serve({ manifest: manifestFor('h1') });
		await start();
		await vi.waitFor(async () => expect(await get('ilya-dict-manifest')).toBeTruthy());
		await put('ilya-dict-manifest', { hash: 7 });
		serve({ manifest: 'reject' });
		expect((await start()).error).toMatch(/^Could not load dictionary manifest\./);
	});

	it('(f) upgrade offline: a manifest stored by the NDJSON loader gives the first-open-offline error, and reads no old chunk', async () => {
		await put('ilya-dict-manifest', { version: 't', hash: 'old', files: ['d1.old.json'], glossFiles: ['g.old.json'] });
		await put('dict-old-part0-meta', 1);
		await put('dict-old-part0-chunk-0', JSON.stringify(['гора', { s: 1, e: 'x', f: 'y', p: 'noun', l: 'гора' }]));
		serve({ manifest: 'reject' });
		const state = await start();
		expect(state.error).toMatch(/^Could not load dictionary manifest\./);
		expect(state.entryCount).toBe(0);
	});

	it('(d) a new hash online replaces the stored manifest; the old binary and the v3 chunk keys go', async () => {
		await put('dict-old-part0-meta', 1);
		await put('dict-old-part0-chunk-0', 'x');
		await put('gloss-old-part0-meta', 1);
		serve({ manifest: manifestFor('h1') });
		await start();
		await vi.waitFor(async () => expect(((await get<{ hash: string }>('ilya-dict-manifest')) ?? { hash: '' }).hash).toBe('h1'));
		serve({ manifest: manifestFor('h2') });
		expect((await start()).error).toBeNull();
		await vi.waitFor(async () => expect(((await get<{ hash: string }>('ilya-dict-manifest')) ?? { hash: '' }).hash).toBe('h2'));
		const left = await keys();
		expect(left.filter((k) => k.includes('h1'))).toEqual([]);
		expect(left.filter((k) => k.startsWith('dict-') || k.startsWith('gloss-'))).toEqual([]);
		expect(left).toContain(coreKey('h2'));
	});

	it('(e) a rejected fetch of the supplement and the blurb reads the stored copies', async () => {
		serve({ manifest: manifestFor('h1') });
		await start();
		await vi.waitFor(async () => {
			expect(await get('data-singer-supplement')).toBeDefined();
			expect(await get('data-blurb-composer')).toBeDefined();
			expect(await get('ilya-dict-manifest')).toBeTruthy();
		});
		serve({ manifest: manifestFor('h1'), json: 'reject' });
		const state = await start();
		expect(state.error).toBeNull();
		expect(state.entryCount).toBe(2);
	});

	it('(e) with nothing stored, a rejected fetch of the supplement still fails the start', async () => {
		serve({ manifest: manifestFor('h1'), json: 'reject' });
		const state = await start();
		expect(state.error).toBe('Failed to fetch');
	});

	it('(e) the dictionary stands when only the card notes do not load (N.204 unit n, D6)', async () => {
		serve({ manifest: manifestFor('h1'), blurb: 'reject' });
		const state = await start();
		expect(state.error).toBeNull();
		expect(state.entryCount).toBe(2);
	});

	it('(e) a response that is not ok throws, whatever is stored', async () => {
		serve({ manifest: manifestFor('h1') });
		await start();
		await vi.waitFor(async () => {
			expect(await get('data-singer-supplement')).toBeDefined();
			expect(await get('data-blurb-composer')).toBeDefined();
		});
		serve({ manifest: manifestFor('h1'), json: 'http503' });
		const state = await start();
		expect(state.error).toMatch(/^HTTP 503/);
	});
});

/** What the compact loader fetches, reports, and injects. */
describe('loadDictionary with the compact dictionary (lane 146b)', () => {
	const f = compactFixture('c1', ['гора', 'горе', 'мир'], { гора: { E: 'a mountain', F: 'une montagne' }, горе: { E: 'grief; the mountain word' } }, {
		горе: [
			{ s: 1, e: 'mountain', f: 'peine, chagrin', p: 'noun', l: 'гора' },
			{ s: 0, e: 'grief, distress, sadness', p: 'noun', l: 'горе' }
		]
	});
	const manifest = { version: 't', hash: 'c1', files: ['d1.c1.json'], glossFiles: ['g.c1.json'], compact: f.compact };
	let calls: string[];
	let idle: (() => void)[];

	function serve(opts: { gz404?: boolean; noLength?: boolean } = {}) {
		calls = [];
		vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
			const path = new URL(String(input), 'http://x').pathname;
			calls.push(path);
			if (path.endsWith('dictionary-manifest.json')) return new Response(JSON.stringify(manifest));
			if (path.endsWith('.json')) return new Response('{}');
			if (opts.gz404 && path.endsWith('.gz')) return new Response('', { status: 404 });
			const bytes = f.files.get(path.slice('/data/'.length));
			if (!bytes) return new Response('', { status: 404 });
			return opts.noLength ? new Response(bytes.slice()) : binaryResponse(bytes);
		});
	}
	async function start(): Promise<LoaderState[]> {
		const seen: LoaderState[] = [];
		await loadDictionary({ onStateChange: (s) => seen.push(s) });
		return seen;
	}

	beforeEach(() => {
		globalThis.indexedDB = new IDBFactory();
		idle = [];
		vi.stubGlobal('requestIdleCallback', (run: () => void) => idle.push(run));
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('fetches the gzipped core, never the NDJSON shards or homographs.json, and answers lookups', async () => {
		serve();
		const seen = await start();
		const last = seen[seen.length - 1];
		expect(last.error).toBeNull();
		expect(last.entryCount).toBe(3);
		expect(calls).toContain('/data/dictionary.core.c1.bin.gz');
		expect(calls.some((c) => c.endsWith('d1.c1.json') || c.endsWith('homographs.json'))).toBe(false);
		expect(GraysonEngine.lookupStress('мир')?.source).toBe('dictionary');
		const gore = lookupFullEntry('горе');
		expect(Array.isArray(gore) && gore.length).toBe(2);
	});

	it('reports compressed bytes of the core against its size, and ends at 1', async () => {
		serve();
		const seen = await start();
		const total = f.compact.core.gzBytes;
		expect(seen.every((s) => s.totalBytes === null || s.totalBytes === total)).toBe(true);
		const last = seen[seen.length - 1];
		expect(last).toMatchObject({ progress: 1, receivedBytes: total, totalBytes: total });
		const progress = seen.map((s) => s.progress).filter((p) => p >= 0);
		expect(progress).toEqual([...progress].sort((a, b) => a - b));
		expect(seen.some((s) => s.progress === -1)).toBe(false);
	});

	it('takes the size from the manifest when Content-Length is missing', async () => {
		serve({ noLength: true });
		const seen = await start();
		expect(seen.some((s) => s.progress === -1)).toBe(false);
		expect(seen[seen.length - 1].totalBytes).toBe(f.compact.core.gzBytes);
	});

	it('falls back to the raw .bin when the .gz is not served', async () => {
		serve({ gz404: true });
		const seen = await start();
		expect(seen[seen.length - 1].error).toBeNull();
		expect(calls).toContain('/data/dictionary.core.c1.bin');
	});

	it('fetches the raw .bin where DecompressionStream is missing', async () => {
		vi.stubGlobal('DecompressionStream', undefined);
		serve();
		const seen = await start();
		expect(seen[seen.length - 1].error).toBeNull();
		expect(calls).toContain('/data/dictionary.core.c1.bin');
		expect(calls.some((c) => c.endsWith('.gz'))).toBe(false);
	});

	it('a warm open reads the stored binary, fetches nothing but the manifest and small files, and goes from 0 to 1 at once', async () => {
		serve();
		await start();
		await vi.waitFor(async () => {
			const stored = await new Promise((resolve) => {
				const open = indexedDB.open('ilya-data', 1);
				open.onsuccess = () => {
					const g = open.result.transaction('cache').objectStore('cache').get('ilya-dict-manifest');
					g.onsuccess = () => resolve(g.result);
				};
			});
			expect(stored).toBeTruthy();
		});
		serve();
		const seen = await start();
		expect(calls.some((c) => c.includes('.bin'))).toBe(false);
		expect(seen.map((s) => s.progress)).toEqual([0, 1, 1]);
	});

	it('the gloss binary loads in idle time and fills E/F into entries already handed out', async () => {
		serve();
		await start();
		const gora = lookupFullEntry('гора') as Record<string, unknown>;
		const gore = lookupFullEntry('горе') as Record<string, unknown>[];
		expect(gora.E).toBeUndefined();
		expect(calls.some((c) => c.includes('gloss'))).toBe(false);
		idle.forEach((run) => run());
		await vi.waitFor(() => expect(gora.E).toBe('a mountain'));
		expect(gora.F).toBe('une montagne');
		expect(gore[0].E).toBe('grief; the mountain word');
		expect(gore[1].E).toBeUndefined();
		expect(lookupFullEntry('гора')).toBe(gora);
	});
});

describe('the packed dictionary, which is fetched first', () => {
	const f = packedFixture(['гора', 'мир'], { гора: { E: 'a mountain', F: 'une montagne' } });
	const { core, gloss } = f.compact;
	const manifest = { version: 't', hash: 'p1', files: [], glossFiles: [], compact: f.compact };
	let calls: string[];
	let idle: (() => void)[];
	let progress: LoaderState[];

	/** `packed` answers for the packed files; the rest is served as the build has it. */
	async function start(packed?: (bytes: Uint8Array) => Response | Promise<Response>): Promise<LoaderState> {
		calls = [];
		progress = [];
		vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
			const path = new URL(String(input), 'http://x').pathname;
			if (path.endsWith('dictionary-manifest.json')) return new Response(JSON.stringify(manifest));
			if (path.endsWith('.json')) return new Response('{}');
			const name = path.slice('/data/'.length);
			calls.push(name);
			const bytes = f.files.get(name)!;
			return packed && name.includes('.packed.') ? packed(bytes) : binaryResponse(bytes);
		});
		await loadDictionary({ onStateChange: (state) => progress.push(state) });
		return progress[progress.length - 1];
	}
	const opened = (state: LoaderState) => {
		expect(state).toMatchObject({ error: null, isLoading: false, entryCount: 2 });
		expect(GraysonEngine.lookupStress('мир')?.source).toBe('dictionary');
	};

	beforeEach(() => {
		globalThis.indexedDB = new IDBFactory();
		idle = [];
		vi.stubGlobal('requestIdleCallback', (run: () => void) => idle.push(run));
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('is the one file fetched, and its size is the one that the progress counts', async () => {
		opened(await start());
		expect(calls).toEqual([core.packed.file]);
		expect(progress.every((state) => state.totalBytes === null || state.totalBytes === core.packed.bytes)).toBe(true);
	});

	it('brings the full glosses too', async () => {
		await start();
		const gora = lookupFullEntry('гора') as Record<string, unknown>;
		idle.forEach((run) => run());
		await vi.waitFor(() => expect(gora.E).toBe('a mountain'));
		expect(calls).toEqual([core.packed.file, gloss.packed.file]);
	});

	it.each<[string, (bytes: Uint8Array) => Response]>([
		['is not served', () => new Response('', { status: 404 })],
		['is the app’s page instead', () => new Response('<!doctype html>')],
		['is cut short', (bytes) => new Response(bytes.slice(0, -20))],
		['unpacks to another dictionary', () => new Response(packedFixture(['дом']).files.get(packedFixture(['дом']).compact.core.packed.file)!.slice())],
	])('gives way to the .gz where it %s', async (_, packed) => {
		opened(await start(packed));
		expect(calls).toEqual([core.packed.file, `${core.file}.gz`]);
	});

	it('is not tried where the browser cannot inflate', async () => {
		vi.stubGlobal('DecompressionStream', undefined);
		opened(await start());
		expect(calls).toEqual([core.file]);
	});

	it('a lost connection ends the load with an error, as before, and nothing is stored', async () => {
		const state = await start(() => Promise.reject(new TypeError('Failed to fetch')));
		expect(state).toMatchObject({ isLoading: false, entryCount: 0, error: 'Failed to fetch' });
		expect(calls).toEqual([core.packed.file]);
	});
});
