/**
 * QUEUE row 163 step 1. `static/sw.js` is run in a stub scope: the page is fetched from the network first
 * while online and served from the stored copy offline or after the wait; everything else stays
 * stale-while-revalidate. A stub proves the worker's logic, not Chrome's or Vercel's behaviour.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SW = readFileSync(join(__dirname, '../../static/sw.js'), 'utf8');

type Handler = (event: { request: Request; respondWith: (p: Promise<Response>) => void; waitUntil: (p: Promise<unknown>) => void }) => void;

function boot(fetchImpl: (req: Request) => Promise<Response>, stored: Record<string, string> = {}) {
	const handlers: Record<string, Handler> = {};
	const store = new Map<string, Response>(Object.entries(stored).map(([k, v]) => [k, new Response(v)]));
	const key = (r: Request | string) => new URL(typeof r === 'string' ? r : r.url, 'https://ilya.test').pathname;
	const cache = {
		match: async (r: Request | string) => store.get(key(r))?.clone(),
		put: async (r: Request, res: Response) => void store.set(key(r), res),
		addAll: async () => {},
		add: async () => {},
	};
	const scope = {
		addEventListener: (type: string, h: Handler) => void (handlers[type] = h),
	};
	const caches = { open: async () => cache, keys: async () => [], delete: async () => true, match: async () => undefined };
	new Function('self', 'caches', 'fetch', SW)(scope, caches, fetchImpl);
	const ask = (req: Request) => {
		let answer: Promise<Response> | undefined;
		const waits: Promise<unknown>[] = [];
		handlers.fetch({ request: req, respondWith: (p) => (answer = p), waitUntil: (p) => waits.push(p) });
		return { answer, waits };
	};
	return { ask, store };
}

/** A same-origin reply: a real `fetch` types it 'basic', which the worker requires before it stores one. */
const basic = (body: string) => Object.defineProperty(new Response(body), 'type', { value: 'basic' });

const page = (path: string, mode: RequestMode = 'navigate') => {
	const r = new Request(`https://ilya.test${path}`);
	Object.defineProperty(r, 'mode', { value: mode });
	return r;
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('the page is fetched from the network first', () => {
	it('answers a navigation from the network while online, and stores it', async () => {
		const { ask, store } = boot(async () => basic('new page'), { '/': 'old page' });
		const { answer } = ask(page('/'));
		expect(await (await answer)!.text()).toBe('new page');
		await vi.advanceTimersByTimeAsync(0);
		expect(await store.get('/')!.text()).toBe('new page');
	});

	it('answers from the stored page when the network fails', async () => {
		const { ask } = boot(async () => { throw new TypeError('offline'); }, { '/': 'old page' });
		expect(await (await ask(page('/')).answer)!.text()).toBe('old page');
	});

	it('answers an unstored path from the stored shell when offline', async () => {
		const { ask } = boot(async () => { throw new TypeError('offline'); }, { '/': 'old page' });
		expect(await (await ask(page('/library')).answer)!.text()).toBe('old page');
	});

	it('serves the stored page after 3 s and still lets the late fetch update it', async () => {
		let release!: (r: Response) => void;
		const { ask, store } = boot(() => new Promise<Response>((res) => (release = res)), { '/': 'old page' });
		const { answer } = ask(page('/'));
		await vi.advanceTimersByTimeAsync(3000);
		expect(await (await answer)!.text()).toBe('old page');
		release(basic('new page'));
		await vi.advanceTimersByTimeAsync(0);
		expect(await store.get('/')!.text()).toBe('new page');
	});

	it('holds the worker open for a fetch that loses the race', async () => {
		const { ask } = boot(async () => basic('new page'), {});
		expect(ask(page('/')).waits).toHaveLength(1);
	});

	it('waits for the network when nothing is stored', async () => {
		const { ask } = boot(async () => new Response('first visit'), {});
		const { answer } = ask(page('/'));
		await vi.advanceTimersByTimeAsync(3500);
		expect(await (await answer)!.text()).toBe('first visit');
	});
});

describe('everything else is unchanged', () => {
	it('serves a stored script stale-while-revalidate', async () => {
		const fetchSpy = vi.fn(async () => new Response('new script'));
		const { ask } = boot(fetchSpy, { '/_app/immutable/entry/start.x.js': 'old script' });
		expect(await (await ask(page('/_app/immutable/entry/start.x.js', 'cors')).answer)!.text()).toBe('old script');
		expect(fetchSpy).toHaveBeenCalledTimes(1);
	});
});

/** Cache Storage in memory: several named caches, each a map from path to reply. */
function storage() {
	const all = new Map<string, Map<string, Response>>();
	const path = (r: Request | string) => new URL(typeof r === 'string' ? r : r.url, 'https://ilya.test').pathname;
	const open = async (name: string) => {
		const held = all.get(name) ?? all.set(name, new Map()).get(name)!;
		return {
			match: async (r: Request | string) => held.get(path(r))?.clone(),
			put: async (r: Request | string, res: Response) => void held.set(path(r), res),
			add: async (r: string) => void held.set(path(r), await hosted(r)),
			addAll: async (rs: string[]) => {
				const got = await Promise.all(rs.map((r) => hosted(r)));
				if (got.some((g) => !g.ok)) throw new TypeError('a file is missing');
				rs.forEach((r, i) => held.set(path(r), got[i]));
			},
		};
	};
	let hosted: (r: Request | string) => Promise<Response> = async () => new Response('', { status: 404 });
	return {
		all,
		serve: (files: Record<string, string>, asked: string[] = []) => {
			hosted = async (r) => {
				asked.push(path(r));
				const body = files[path(r)];
				return body === undefined ? new Response('', { status: 404 }) : basic(body);
			};
			return asked;
		},
		cut: () => void (hosted = async () => { throw new TypeError('Failed to fetch'); }),
		fetch: (r: Request | string, _how?: RequestInit) => hosted(r),
		caches: {
			open,
			keys: async () => [...all.keys()],
			has: async (k: string) => all.has(k),
			delete: async (k: string) => all.delete(k),
			match: async (r: Request | string) => { for (const held of all.values()) if (held.has(path(r))) return held.get(path(r))!.clone(); },
		},
	};
}
type Disk = ReturnType<typeof storage>;
/** The worker of one build. `tell` sends it an event and waits for what it waits for. */
function worker(disk: Disk, version: string) {
	const handlers: Record<string, (e: unknown) => void> = {};
	const scope = { addEventListener: (type: string, h: (e: unknown) => void) => void (handlers[type] = h) };
	new Function('self', 'caches', 'fetch', SW.replaceAll('__BUILD_VERSION__', version))(scope, disk.caches, disk.fetch);
	const tell = async (type: string, more: object = {}) => {
		const waits: Promise<unknown>[] = [];
		let answer: Promise<Response> | undefined;
		handlers[type]({ ...more, waitUntil: (p: Promise<unknown>) => waits.push(p), respondWith: (p: Promise<Response>) => (answer = p) });
		const response = await answer;
		await Promise.all(waits);
		return response;
	};
	return { tell, held: () => disk.all.get(`ilya-${version}-static`) ?? new Map<string, Response>() };
}
const PAGE = { '/': 'page', '/favicon.png': 'f', '/icons/icon-192.png': 'i', '/icons/icon-512.png': 'j' };
const build = (n: string, files: Record<string, string>, scan: Record<string, string> = {}, light: string[] = []): Record<string, string> => ({
	...PAGE,
	[`/_app/immutable/entry/${n}.js`]: n,
	...files,
	...scan,
	'/offline-files.json': JSON.stringify({
		shell: [`/_app/immutable/entry/${n}.js`],
		files: { [`/_app/immutable/entry/${n}.js`]: n, ...files },
		scan,
		light,
	}),
});
const KEEP = { data: { type: 'keep-offline-files', all: true } };
const KEEP_LIGHT = { data: { type: 'keep-offline-files', all: false } };
const PAUSE = { data: { type: 'pause-offline-files' } };
const sha = (body: string) => createHash('sha256').update(body).digest('hex').slice(0, 12);

describe('everything Ilya promises offline is kept', () => {
	beforeEach(() => vi.useRealTimers());

	it('keeps the page with every script it names, or does not install', async () => {
		const disk = storage();
		disk.serve(build('a', {}));
		const w = worker(disk, 'a');
		await w.tell('install');
		expect([...w.held().keys()]).toEqual(expect.arrayContaining(['/', '/_app/immutable/entry/a.js', '/offline-files.json']));
		const { '/_app/immutable/entry/a.js': _, ...broken } = build('a', {});
		const bad = storage();
		bad.serve(broken);
		await expect(worker(bad, 'a').tell('install')).rejects.toThrow();
	});

	it('keeps every other file once the page asks, and finishes a download that was cut short', async () => {
		const disk = storage();
		const { '/heif/libheif.wasm': _, ...cut } = build('a', { '/heif/libheif.wasm': 'h1', '/denigma_wasm_mnx.js': 'd1' });
		disk.serve(cut);
		const w = worker(disk, 'a');
		await w.tell('install');
		await w.tell('message', KEEP);
		expect(w.held().has('/denigma_wasm_mnx.js')).toBe(true);
		expect(w.held().has('/heif/libheif.wasm')).toBe(false);
		const asked = disk.serve(build('a', { '/heif/libheif.wasm': 'h1', '/denigma_wasm_mnx.js': 'd1' }));
		await w.tell('message', KEEP);
		expect(w.held().has('/heif/libheif.wasm')).toBe(true);
		expect(asked, 'what is kept is not fetched again').not.toContain('/denigma_wasm_mnx.js');
	});

	it('never keeps the app page under the name of a missing file', async () => {
		const disk = storage();
		disk.serve(build('a', { '/heif/libheif.wasm': 'h1' }));
		const w = worker(disk, 'a');
		await w.tell('install');
		const real = disk.fetch;
		disk.fetch = async (r) => (String(r).includes('heif') ? new Response('<html>', { headers: { 'content-type': 'text/html' } }) : real(r));
		const again = worker(disk, 'a');
		await again.tell('message', KEEP);
		expect(again.held().has('/heif/libheif.wasm')).toBe(false);
	});

	it('an update that takes over offline keeps what has not changed, and downloads only what has', async () => {
		const disk = storage();
		disk.serve(build('a', { '/heif/libheif.wasm': 'h1', '/denigma_wasm_mnx.js': 'd1' }));
		const old = worker(disk, 'a');
		await old.tell('install');
		await old.tell('message', KEEP);
		const asked = disk.serve(build('b', { '/heif/libheif.wasm': 'h1', '/denigma_wasm_mnx.js': 'd2' }));
		const next = worker(disk, 'b');
		await next.tell('install');
		disk.cut();
		await next.tell('activate');
		expect(disk.all.has('ilya-a-static')).toBe(false);
		expect(next.held().has('/heif/libheif.wasm'), 'copied from the older cache').toBe(true);
		expect(next.held().has('/denigma_wasm_mnx.js'), 'the old build’s file is not passed off as the new one').toBe(false);
		expect(asked).not.toContain('/heif/libheif.wasm');
	});

	it('leaves the score reader alone until a first scan, then keeps it for every scan and every update', async () => {
		const disk = storage();
		const ORT = '/omr/ort/ort.wasm';
		disk.serve(build('a', {}, { [ORT]: 'o1' }));
		const w = worker(disk, 'a');
		await w.tell('install');
		await w.tell('message', KEEP);
		expect(w.held().has(ORT)).toBe(false);
		await w.tell('fetch', { request: page(ORT, 'cors') }); // the first scan
		disk.cut();
		expect(await (await w.tell('fetch', { request: page(ORT, 'cors') }))!.text()).toBe('o1');
		disk.serve(build('b', {}, { [ORT]: 'o2' }));
		const next = worker(disk, 'b');
		await next.tell('install');
		await next.tell('message', KEEP);
		expect(await next.held().get(ORT)!.clone().text()).toBe('o2');
	});

	it('keeps the score reader once homr has read a score, even on a page no worker controls yet', async () => {
		const disk = storage();
		const ORT = '/omr/ort/ort.wasm';
		disk.serve(build('a', {}, { [ORT]: 'o1' }));
		const w = worker(disk, 'a');
		await w.tell('install');
		await disk.caches.open('homr-web-models');
		await w.tell('message', KEEP);
		expect(w.held().has(ORT)).toBe(true);
	});

	it('where data is dear, downloads only what a page of music needs, and keeps what the browser holds', async () => {
		const disk = storage();
		const files = { '/fonts/music.otf': 'm1', '/heif/libheif.wasm': sha('heif'), '/fonts/text.woff2': sha('text'), '/guide/old.webp': sha('this build') };
		const asked = disk.serve({ ...build('a', files, {}, ['/fonts/music.otf']) });
		const browser: Record<string, string> = { '/fonts/text.woff2': 'text', '/guide/old.webp': 'an older build' };
		const online = disk.fetch;
		disk.fetch = async (r, how) => {
			if (how?.cache !== 'only-if-cached') return online(r);
			const body = browser[String(r)];
			if (body === undefined) throw new TypeError('Failed to fetch');
			return basic(body);
		};
		const w = worker(disk, 'a');
		await w.tell('install');
		await w.tell('message', KEEP_LIGHT);
		expect(w.held().has('/fonts/music.otf')).toBe(true);
		expect(w.held().has('/fonts/text.woff2'), 'already in the browser').toBe(true);
		expect(w.held().has('/guide/old.webp'), 'another build’s file').toBe(false);
		expect(asked).not.toContain('/heif/libheif.wasm');
		expect(asked).not.toContain('/fonts/text.woff2');
		await w.tell('message', KEEP); // on wifi again
		expect(w.held().has('/heif/libheif.wasm')).toBe(true);
	});

	it('where data is dear, asks by name for a part the singer has used, and for the whole score reader once it has read a score', async () => {
		const disk = storage();
		const files = { '/heif/libheif.wasm': 'h1', '/denigma_wasm_mnx.js': 'd1', '/_app/immutable/workers/homr.js': 'w1', '/omr/models/underlay/rus.traineddata.gz': 'r1' };
		disk.serve(build('a', files, { '/omr/ort/ort.wasm': 'o1' }));
		const online = disk.fetch;
		disk.fetch = async (r, how) => { // a browser that holds nothing it downloaded
			if (how?.cache === 'only-if-cached') throw new TypeError('Failed to fetch');
			return online(r);
		};
		const w = worker(disk, 'a');
		await w.tell('install');
		await w.tell('message', { data: { ...KEEP_LIGHT.data, used: ['/heif/libheif.wasm'] } });
		const kept = () => [...Object.keys(files), '/omr/ort/ort.wasm'].filter((url) => w.held().has(url));
		expect(kept()).toEqual(['/heif/libheif.wasm']);
		await disk.caches.open('homr-web-models');
		await w.tell('message', KEEP_LIGHT);
		expect(kept()).toEqual(['/heif/libheif.wasm', '/_app/immutable/workers/homr.js', '/omr/models/underlay/rus.traineddata.gz', '/omr/ort/ort.wasm']);
	});

	it('stops when the page is reading a score, and finishes when asked again', async () => {
		const disk = storage();
		disk.serve(build('a', { '/one.wasm': '1', '/two.wasm': '2', '/three.wasm': '3', '/four.wasm': '4' }));
		const online = disk.fetch;
		const cut: string[] = [];
		let begun = 0;
		let hang = true;
		disk.fetch = (r, how) => {
			if (!hang || !String(r).endsWith('.wasm')) return online(r);
			begun++;
			return new Promise((_, no) => how!.signal!.addEventListener('abort', () => (cut.push(String(r)), no(new DOMException('stopped', 'AbortError')))));
		};
		const w = worker(disk, 'a');
		await w.tell('install');
		const round = w.tell('message', KEEP);
		await vi.waitFor(() => expect(begun).toBe(2));
		await w.tell('message', PAUSE);
		await round;
		expect(cut).toHaveLength(2);
		expect(begun, 'nothing more was begun').toBe(2);
		expect([...w.held().keys()].filter((k) => k.endsWith('.wasm'))).toEqual([]);
		hang = false;
		await w.tell('message', KEEP);
		expect([...w.held().keys()].filter((k) => k.endsWith('.wasm'))).toHaveLength(4);
	});

	it('leaves homr’s models to homr-web, which keeps them itself', () => {
		const { ask } = boot(async () => basic('model'));
		expect(ask(page(`/omr/models/${'a'.repeat(64)}/encoder.onnx`, 'cors')).answer).toBeUndefined();
	});
});

describe('what the build stamps is still there', () => {
	it('carries the placeholder scripts/stamp-sw.mjs requires, and neither skipWaiting nor clients.claim as code', () => {
		expect(SW).toContain('__BUILD_VERSION__');
		const code = SW.replace(/\/\/.*$/gm, '');
		expect(code).not.toMatch(/skipWaiting|clients\.claim/);
	});
});

describe('the files the app keeps itself', () => {
	const left = (path: string) => boot(async () => basic('x')).ask(page(path, 'cors')).answer === undefined;

	it('are left alone: the dictionary, the poems, and the score reader\'s models', () => {
		for (const path of ['/data/dictionary.0123abcd-a.json', '/data/dictionary.core.0123abcd.bin', '/data/dictionary.gloss.0123abcd.bin.gz', '/data/dictionary.poems.0123abcd.json', `/omr/models/${'a'.repeat(64)}/x.onnx`]) expect(left(path), path).toBe(true);
	});

	it('and the manifest that names them is not', () => expect(left('/data/dictionary-manifest.json')).toBe(false));
});
