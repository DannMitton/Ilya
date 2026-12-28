/**
 * The score reader's guard: which path the recognizer is made for, and the
 * one retry on WebAssembly. homr-web is not run here; `makeReader` takes a
 * fake `choose` (the feature test's answer) and a fake `create` (the
 * recognizer), so every branch is a unit test with no browser.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Recognizer } from 'homr-web';
import { wideStaves, withoutCovers } from './assemble-song';
import { makeReader, type ReaderDeps } from './homr-reader';
import { joinLookingAtPages } from './look-over-pages';
import { joinPages } from './join-pages';
import type { PathChoice, PreferredBackend } from './path-choice';
import { readUnreadPages } from './unread-bars';

const PAGE_XML = readFileSync(new URL('./fixtures/tch-1.musicxml', import.meta.url), 'utf8');
const pages = (n: number) => Array.from({ length: n }, () => new Blob(['png'], { type: 'image/png' }));

type Answer = { ok: true; musicXml: string } | { ok: false; error: string; log: string };
const MUSIC: Answer = { ok: true, musicXml: PAGE_XML };
const NOT_MUSIC: Answer = { ok: false, error: 'not_music', log: 'no staves' };
const ENGINE: Answer = { ok: false, error: 'engine_missing', log: 'shader did not compile' };

/** A recognizer that answers each page from `answers` in turn (the last answer repeats). */
function fake(backend: string, answers: Answer[], backendReason = `${backend}: stand-in`) {
	const calls = { pages: 0, disposed: 0 };
	const rec = {
		backend,
		backendReason,
		recognizePage: async () => {
			const a = answers[Math.min(calls.pages, answers.length - 1)];
			calls.pages++;
			return a;
		},
		dispose: async () => void calls.disposed++,
	} as unknown as Recognizer;
	return { rec, calls };
}

/** Deps whose recognizers are made by `make`, which is told which path was asked for. */
function deps(choice: PathChoice, make: (prefer: PreferredBackend) => Promise<Recognizer>) {
	const created: PreferredBackend[] = [];
	let chosen = 0;
	const d: ReaderDeps = {
		choose: async () => (chosen++, choice),
		create: (prefer) => (created.push(prefer), make(prefer)),
	};
	return { d, created, chosenCount: () => chosen };
}

const WEBGPU: PathChoice = { prefer: 'webgpu', reason: null };
const NO_F16: PathChoice = { prefer: 'wasm-threads', reason: 'the WebGPU adapter lacks shader-f16, which the fp16 models need' };

describe('where the staves of each page stand (row 112)', () => {
	const wide = (n: number) => Array.from({ length: n }, (_, i) => ({ cx: 0.5, cy: 0.1 * (i + 1), w: 0.8, h: 0.025, index: i }));
	it('gives a page of music its boxes, a page with none and a cover null, and says nothing of a page whose answer did not', async () => {
		const cover = { ...MUSIC, staves: wide(1) };
		const music = { ...MUSIC, staves: wide(2) };
		const { d } = deps(NO_F16, async () => fake('wasm', [cover, NOT_MUSIC, music, MUSIC] as Answer[]).rec);
		const result = await makeReader(d).read(pages(4));
		expect(result.ok && result.pageStaves).toEqual([null, null, wide(2), undefined]);
	});
});

describe('the path the recognizer is made for', () => {
	it('asks for WebGPU where the feature test says so, and reads once', async () => {
		const g = fake('webgpu', [MUSIC]);
		const { d, created } = deps(WEBGPU, async () => g.rec);
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu']);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.backend).toBe('webgpu');
			expect(result.pathNote).toBeUndefined();
		}
		expect(g.calls.pages).toBe(1);
		// Disposed once its pages are read, so its Worker's memory goes back to the browser.
		expect(g.calls.disposed).toBe(1);
	});

	it('asks for WebAssembly where the adapter lacks shader-f16, and carries the reason', async () => {
		const w = fake('wasm', [MUSIC]);
		const { d, created } = deps(NO_F16, async () => w.rec);
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['wasm-threads']);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.backend).toBe('wasm');
			expect(result.pathNote).toBe(NO_F16.reason);
		}
	});

	it('makes a fresh recognizer for each scan, disposes it once its pages are read, and asks the browser once', async () => {
		const w = fake('wasm', [MUSIC]);
		const { d, created, chosenCount } = deps(NO_F16, async () => w.rec);
		const reader = makeReader(d);
		expect(reader.started()).toBe(false);
		await reader.read(pages(1));
		await reader.read(pages(1));
		expect(created).toEqual(['wasm-threads', 'wasm-threads']);
		expect(w.calls.disposed).toBe(2);
		expect(chosenCount()).toBe(1);
		expect(reader.started()).toBe(true);
	});

	it('disposes the recognizer once its pages are read, while the words under the staff are still being read', async () => {
		const w = fake('wasm', [MUSIC]);
		const { d } = deps(NO_F16, async () => w.rec);
		const disposedWhenWordsRead: number[] = [];
		d.underlay = async () => {
			await new Promise((r) => setTimeout(r, 10));
			disposedWhenWordsRead.push(w.calls.disposed);
			return null;
		};
		(w.rec as unknown as { recognizePage: () => Promise<unknown> }).recognizePage = async () => ({ ...MUSIC, staves: [] });
		const result = await makeReader(d).read(pages(1));
		expect(result.ok).toBe(true);
		expect(disposedWhenWordsRead).toEqual([1]);
	});

	it('writes the tempo marks of each page into the song, and reads the song without them where the reader fails', async () => {
		const page = { ...MUSIC, staves: [] } as Answer;
		const { d } = deps(NO_F16, async () => fake('wasm', [page]).rec);
		const mark = { text: 'Andante', kind: 'steady' as const, bar: 0, note: 0, raw: 'Andante' };
		const steps: string[] = [];
		const read = await makeReader({ ...d, tempo: async () => [mark] }).read(pages(1), (p) => void steps.push(`${p.stage} ${p.done}/${p.total}`));
		expect(read.ok && read.musicXml.match(/<words>[^<]*/g)).toEqual(['<words>Andante']);
		expect(steps).toEqual(['words 0/1', 'words 1/1']);
		const failed = await makeReader({ ...d, tempo: () => Promise.reject(new Error('no model')) }).read(pages(1));
		expect(failed.ok && failed.musicXml).not.toContain('<direction');
	});

	it('keeps one recognizer while two scans overlap, and disposes it when the last has its pages', async () => {
		let release: () => void = () => undefined;
		const gate = new Promise<void>((r) => (release = r));
		const w = fake('wasm', [MUSIC]);
		const first = w.rec.recognizePage;
		(w.rec as unknown as { recognizePage: typeof first }).recognizePage = async (...a: Parameters<typeof first>) => (await gate, first(...a));
		const { d, created } = deps(NO_F16, async () => w.rec);
		const reader = makeReader(d);
		const one = reader.read(pages(1));
		const two = reader.read(pages(1));
		release();
		await Promise.all([one, two]);
		expect(created).toHaveLength(1);
		expect(w.calls.disposed).toBe(1);
	});

	it('gives homr-web\'s own reason where it is not on WebGPU and no reason of ours says why', async () => {
		const w = fake('wasm-threads', [MUSIC], 'wasm-threads: navigator.gpu granted no adapter');
		const { d } = deps(WEBGPU, async () => w.rec);
		const result = await makeReader(d).read(pages(1));
		expect(result.ok && result.pathNote).toBe('wasm-threads: navigator.gpu granted no adapter');
	});
});

describe('the one retry on WebAssembly', () => {
	it('reads again on WebAssembly where every page of a WebGPU read is not_music', async () => {
		const g = fake('webgpu', [NOT_MUSIC]);
		const w = fake('wasm', [MUSIC]);
		const { d, created } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const result = await makeReader(d).read(pages(2));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(g.calls.pages).toBe(2);
		expect(g.calls.disposed).toBe(1);
		expect(w.calls.pages).toBe(2);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.backend).toBe('wasm');
			expect(result.pagesRead).toBe(2);
			expect(result.pathNote).toContain('every page answered not_music');
		}
	});

	it('reads again on WebAssembly where a WebGPU read ends in an engine error', async () => {
		const g = fake('webgpu', [ENGINE]);
		const w = fake('wasm', [MUSIC]);
		const { d, created } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(g.calls.disposed).toBe(1);
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.pathNote).toContain('error engine_missing');
	});

	it('reads again where the first page is a title page and the second is an engine error (no page read as music)', async () => {
		const g = fake('webgpu', [NOT_MUSIC, ENGINE]);
		const w = fake('wasm', [MUSIC]);
		const { d, created } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const result = await makeReader(d).read(pages(2));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(result.ok).toBe(true);
	});

	it('does not read again where the reader itself is missing on a later page, and keeps the page it read', async () => {
		const g = fake('webgpu', [MUSIC, ENGINE]);
		const { d, created } = deps(WEBGPU, async () => g.rec);
		const result = await makeReader(d).read(pages(3));
		expect(created).toEqual(['webgpu']);
		expect(g.calls.pages).toBe(2);
		expect(result.ok && [result.pagesRead, readUnreadPages(result.musicXml)]).toEqual([1, [[2, 3]]]);
	});

	it('answers not_music, with the retry in the log, where WebAssembly also finds no music', async () => {
		const g = fake('webgpu', [NOT_MUSIC]);
		const w = fake('wasm', [NOT_MUSIC]);
		const { d, created } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error).toBe('not_music');
			expect(result.log).toContain('read again on WebAssembly');
		}
	});

	it('never retries a read that ran on WebAssembly, for not_music or for an error', async () => {
		for (const answer of [NOT_MUSIC, ENGINE]) {
			const w = fake('wasm', [answer]);
			const { d, created } = deps(NO_F16, async () => w.rec);
			const result = await makeReader(d).read(pages(2));
			expect(created).toEqual(['wasm-threads']);
			expect(result.ok).toBe(false);
			// Disposed once, after its pages, and never for a retry.
			expect(w.calls.disposed).toBe(1);
		}
	});

	it('never retries a read that asked for WebGPU but ran on WebAssembly (homr-web stepped down itself)', async () => {
		const w = fake('wasm-threads', [NOT_MUSIC]);
		const { d, created } = deps(WEBGPU, async () => w.rec);
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu']);
		expect(result.ok).toBe(false);
	});

	it('keeps the WebAssembly path for the next scan, and does not ask for WebGPU again', async () => {
		const g = fake('webgpu', [NOT_MUSIC]);
		const w = fake('wasm', [MUSIC]);
		const { d, created, chosenCount } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const reader = makeReader(d);
		await reader.read(pages(1));
		const again = await reader.read(pages(1));
		expect(created).toEqual(['webgpu', 'wasm-threads', 'wasm-threads']);
		expect(chosenCount()).toBe(1);
		expect(g.calls.pages).toBe(1);
		expect(again.ok).toBe(true);
	});

	it('retries only once: a WebAssembly read that fails is not read a third time', async () => {
		const g = fake('webgpu', [ENGINE]);
		const w = fake('wasm', [ENGINE]);
		const { d, created } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g.rec : w.rec));
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error).toBe('engine_missing');
	});
});

describe('where a recognizer does not start', () => {
	it('asks for WebAssembly where the WebGPU recognizer did not start', async () => {
		const w = fake('wasm', [MUSIC]);
		const { d, created } = deps(WEBGPU, async (prefer) => {
			if (prefer === 'webgpu') throw new Error('device lost');
			return w.rec;
		});
		const result = await makeReader(d).read(pages(1));
		expect(created).toEqual(['webgpu', 'wasm-threads']);
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.pathNote).toContain('device lost');
	});

	it('answers start_failed where a WebAssembly recognizer does not start, with no second try', async () => {
		const { d, created } = deps(NO_F16, async () => {
			throw new Error('no worker');
		});
		const reader = makeReader(d);
		const result = await reader.read(pages(1));
		expect(created).toEqual(['wasm-threads']);
		expect(result).toMatchObject({ ok: false, error: 'start_failed' });
		expect(reader.started()).toBe(false);
	});
});

describe('a cover in front of the song', () => {
	it('leaves out a page with one staff before the first page with two or more, and keeps every other page', () => {
		// Gurilyov, «Раскаяние»: a title page whose border homr reads as one staff, then two pages of systems.
		expect(withoutCovers(['cover', 'p2', 'p3'], [1, 8, 8])).toEqual(['p2', 'p3']);
		// A single staff after the music has begun is kept.
		expect(withoutCovers(['p1', 'p2', 'end'], [8, 8, 1])).toEqual(['p1', 'p2', 'end']);
		// A song printed on single staves throughout is kept whole.
		expect(withoutCovers(['p1', 'p2'], [1, 1])).toEqual(['p1', 'p2']);
		// A page whose answer does not say is kept.
		expect(withoutCovers(['p1', 'p2'], [null, 8])).toEqual(['p1', 'p2']);
	});

	it('joins the song without the cover and counts the pages read without it', async () => {
		const staves = (n: number) => Array.from({ length: n }, (_, index) => ({ cx: 0.5, cy: 0.1 * (index + 1), h: 0.05, index, w: 0.9 }));
		const COVER = { ok: true, musicXml: PAGE_XML.replace(/<measure /, '<measure data-cover="yes" '), staves: staves(1) } as unknown as Answer;
		const SONG = { ok: true, musicXml: PAGE_XML, staves: staves(6) } as unknown as Answer;
		const g = fake('webgpu', [COVER, SONG]);
		const { d } = deps(WEBGPU, async () => g.rec);
		const result = await makeReader(d).read(pages(2));
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.pagesRead).toBe(1);
			expect(result.pages).toBe(2);
			expect(result.musicXml).not.toContain('data-cover');
		}
	});
});

describe('a decorative cover that homr reads as several staves', () => {
	it('leaves out two cover pages whose staff boxes are narrow, however many staves homr found on them', async () => {
		// Lyadov, «Колыбельная», Belaieff 1898: pages 1 and 2 are a cover and a decorative title page. homr found
		// 4 and 3 "staves" in the borders and lettering, 0.60, 0.03, 0.03, 0.04 and 0.13, 0.02, 0.32 of the page wide.
		const boxes = (ws: number[]) => ws.map((w, index) => ({ cx: 0.5, cy: 0.1 * (index + 1), h: 0.02, index, w }));
		expect(wideStaves(boxes([0.6, 0.03, 0.03, 0.04]))).toBe(1);
		expect(wideStaves(boxes([0.13, 0.02, 0.32]))).toBe(0);
		expect(wideStaves(boxes([0.8, 0.8, 0.8]))).toBe(3);
		expect(wideStaves(undefined)).toBeNull();
		expect(withoutCovers(['cover', 'title', 'p3'], [1, 0, 3])).toEqual(['p3']);
		const COVER1 = { ok: true, musicXml: PAGE_XML.replace(/<measure /, '<measure data-cover="one" '), staves: boxes([0.6, 0.03, 0.03, 0.04]) } as unknown as Answer;
		const COVER2 = { ok: true, musicXml: PAGE_XML.replace(/<measure /, '<measure data-cover="two" '), staves: boxes([0.13, 0.02, 0.32]) } as unknown as Answer;
		const SONG = { ok: true, musicXml: PAGE_XML, staves: boxes([0.8, 0.8, 0.8, 0.8]) } as unknown as Answer;
		const g = fake('webgpu', [COVER1, COVER2, SONG]);
		const { d } = deps(WEBGPU, async () => g.rec);
		const result = await makeReader(d).read(pages(3));
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.pagesRead).toBe(1);
			expect(result.pages).toBe(3);
			expect(result.musicXml).not.toContain('data-cover');
		}
	});
});

describe('joining while looking at the pages', () => {
	it('reads the region of the page around each group the join asks about, and joins as before where it cannot be read', async () => {
		const attrs = '<attributes><divisions>2</divisions><time><beats>2</beats><beat-type>4</beat-type></time></attributes>';
		const e = (x: number) => `<note><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><type>eighth</type><voice>1</voice><staff>1</staff><!-- imgpos: ${x}, 700 --></note>`;
		const q = '<note><pitch><step>D</step><octave>5</octave></pitch><duration>2</duration><type>quarter</type><voice>1</voice><staff>1</staff></note>';
		const xml = `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1">${attrs}${q}${q}</measure><measure number="2">${e(1000)}${e(1100)}${e(1200)}${q}</measure></part></score-partwise>`;
		const regions: { x: number; y: number; width: number; height: number }[] = [];
		const image = new Blob(['png'], { type: 'image/png' });
		const out = await joinLookingAtPages([xml], [image], async (_img, region) => (regions.push(region), null));
		expect(regions).toEqual([{ x: 360, y: 60, width: 1480, height: 1280 }]);
		expect(out.looked).toBe(0);
		expect(out.musicXml).toBe(joinPages([xml]));
		// The numerals' templates do not load: the pages still join, with no number read (N.204 k-D4).
		const grey = { data: new Uint8Array(1480 * 1280).fill(255), width: 1480, height: 1280 };
		const without = await joinLookingAtPages([xml], [image], async () => grey, () => Promise.reject(new Error('Failed to fetch')));
		expect(without.numbers).toEqual([]);
		expect(without.musicXml).toContain('<measure number="2"');
	});
});

describe('what the reader tells the wait (lane 147)', () => {
	/** A recognizer that reports a `models` event on homr-web's every-model total, then answers music with one staff box. */
	function reporting(backend: string, answer: Answer) {
		return {
			backend,
			backendReason: 'stand-in',
			recognizePage: async (_: Blob, o: { onProgress?: (p: { stage: string; done: number; total: number }) => void }) => {
				o.onProgress?.({ stage: 'models', done: 500, total: 189_231_827 });
				o.onProgress?.({ stage: 'xml', done: 1, total: 1 });
				return answer.ok ? { ...answer, staves: [{ x: 0, y: 0, w: 0.8, h: 0.1 }] } : answer;
			},
			dispose: async () => undefined,
		} as unknown as Recognizer;
	}

	it('gives the bytes a read fetches as the models total, and starts and settles each page\'s words and metre', async () => {
		const seen: string[] = [];
		const { d } = deps(NO_F16, async () => reporting('wasm', MUSIC));
		d.metres = async () => null;
		d.underlay = async () => null;
		await makeReader(d).read(pages(2), (p) => seen.push(`${p.page}/${p.pages} ${p.stage} ${p.done}/${p.total}`));
		expect(seen[0]).toBe('1/2 models 500/157482318');
		for (const page of [1, 2]) {
			for (const tail of ['metre', 'words']) {
				expect(seen).toContain(`${page}/2 ${tail} 0/1`);
				expect(seen).toContain(`${page}/2 ${tail} 1/1`);
			}
		}
	});

	it('marks the second pass on WebAssembly with a retry', async () => {
		const seen: string[] = [];
		const g = reporting('webgpu', NOT_MUSIC);
		const w = reporting('wasm', MUSIC);
		const { d } = deps(WEBGPU, async (prefer) => (prefer === 'webgpu' ? g : w));
		await makeReader(d).read(pages(1), (p) => seen.push(`${p.stage} ${p.total}`));
		expect(seen).toEqual(['models 102443298', 'xml 1', 'retry 0', 'models 157482318', 'xml 1']);
	});
});

/** N.204, rows k-D3 and k-O2: a page that fails costs that page and no other. */
describe('a page that fails', () => {
	const LOST: Answer = { ok: false, error: 'worker_lost', log: 'the Worker crashed' };
	const FAILED: Answer = { ok: false, error: 'engine_failed', log: 'out of memory' };
	/** Recognizers made in turn, the last one again and again. */
	const inTurn = (choice: PathChoice, made: ReturnType<typeof fake>[]) => {
		let n = 0;
		return deps(choice, async () => made[Math.min(n++, made.length - 1)].rec);
	};

	it('is read once more on a fresh WebAssembly recognizer, and the song has every page', async () => {
		for (const bad of [LOST, FAILED]) {
			const g = fake('webgpu', [MUSIC, bad]);
			const w = fake('wasm', [MUSIC]);
			const { d, created } = inTurn(WEBGPU, [g, w]);
			const result = await makeReader(d).read(pages(3));
			expect(created).toEqual(['webgpu', 'wasm-threads']);
			expect([g.calls.pages, w.calls.pages]).toEqual([2, 2]);
			expect([g.calls.disposed, w.calls.disposed]).toEqual([1, 1]);
			expect(result.ok && [result.pagesRead, result.backend, readUnreadPages(result.musicXml)]).toEqual([3, 'wasm', []]);
		}
	});

	it('is left out where it fails twice; the pages before and after it are kept, and the song says which it was', async () => {
		const w = fake('wasm', [MUSIC, FAILED]);
		const again = fake('wasm', [FAILED, MUSIC]);
		const { d, created } = inTurn(NO_F16, [w, again]);
		const result = await makeReader(d).read(pages(4));
		expect(created).toHaveLength(2);
		expect(result.ok && result.pageStaves?.[1]).toBeUndefined(); // it may be music, so no poem is looked for on it
		expect(result.ok && [result.pagesRead, result.pages, readUnreadPages(result.musicXml)]).toEqual([3, 4, [[2, 2]]]);
	});

	it('goes on with a third recognizer where the second one crashed too', async () => {
		const { d, created } = inTurn(NO_F16, [fake('wasm', [MUSIC, LOST]), fake('wasm', [LOST]), fake('wasm', [MUSIC])]);
		const result = await makeReader(d).read(pages(3));
		expect(created).toHaveLength(3);
		expect(result.ok && [result.pagesRead, readUnreadPages(result.musicXml)]).toEqual([2, [[2, 2]]]);
	});

	it('costs nothing else on the first page either', async () => {
		const { d } = inTurn(NO_F16, [fake('wasm', [FAILED]), fake('wasm', [FAILED, MUSIC])]);
		const result = await makeReader(d).read(pages(2));
		expect(result.ok && [result.pagesRead, readUnreadPages(result.musicXml)]).toEqual([1, [[1, 1]]]);
	});

	it('keeps what was read where no fresh recognizer starts', async () => {
		let n = 0;
		const { d } = deps(NO_F16, async () => {
			if (n++ > 0) throw new Error('no memory for a Worker');
			return fake('wasm', [MUSIC, LOST]).rec;
		});
		const result = await makeReader(d).read(pages(3));
		expect(result.ok && [result.pagesRead, readUnreadPages(result.musicXml)]).toEqual([1, [[2, 3]]]);
	});

	it('waits for the recognizer where another scan has it, and ends no recognizer another scan is reading on', async () => {
		const BUSY: Answer = { ok: false, error: 'busy', log: 'page 1 is still being read' };
		const w = fake('wasm', [MUSIC, BUSY, BUSY, MUSIC]);
		const { d, created } = inTurn(NO_F16, [w]);
		const reader = makeReader(d);
		const both = await Promise.all([reader.read(pages(1)), reader.read(pages(1))]);
		expect(both.map((x) => x.ok)).toEqual([true, true]);
		expect(created).toHaveLength(1);
		expect(w.calls.disposed).toBe(1);
	});

	it('gives up a page whose reader falls silent, and reads it again', async () => {
		const silent = fake('wasm', [MUSIC]);
		(silent.rec as unknown as { recognizePage: (b: Blob, o: { signal: AbortSignal }) => Promise<Answer> }).recognizePage = (_, o) =>
			new Promise((r) => o.signal.addEventListener('abort', () => r({ ok: false, error: (o.signal.reason as DOMException).name === 'TimeoutError' ? 'timeout' : 'cancelled', log: 'aborted' })));
		const w = fake('wasm', [MUSIC]);
		const { d } = inTurn(NO_F16, [silent, w]);
		const result = await makeReader(d, 20).read(pages(2));
		expect(result.ok && [result.pagesRead, readUnreadPages(result.musicXml)]).toEqual([2, []]);
		expect([silent.calls.disposed, w.calls.disposed]).toEqual([1, 1]);
	});

	it('is the answer where no page was read', async () => {
		const { d } = inTurn(NO_F16, [fake('wasm', [FAILED])]);
		const result = await makeReader(d).read(pages(2));
		expect(!result.ok && [result.error, result.log.includes('out of memory')]).toEqual(['engine_failed', true]);
	});
});

describe('verses written out as their own systems', () => {
	const note = (step: string) => `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><voice>1</voice></note>`;
	const XML = `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1">${['C', 'D', 'C', 'D']
		.map((s, i) => `<measure number="${i + 1}">${i ? '' : '<attributes><divisions>4</divisions><time><beats>1</beats><beat-type>4</beat-type></time></attributes>'}${note(s)}</measure>`)
		.join('')}</part></score-partwise>`;
	const staves = [0.2, 0.6].map((cy, index) => ({ cx: 0.5, cy, w: 0.8, h: 0.02, index }));
	const words = ['да', 'нет', 'ты', 'я'].map((text, i) => ({ syllables: [{ note: i, text, syllabic: 'single', sustained: false }] }));
	const page = {
		systems: [0.25, 0.65].map((y0, i) => ({ written: true, bars: [2 * i + 1, 2 * i + 2], why: null, band: { x0: 0, x1: 1, y0, y1: y0 + 0.02, space: 0.004 } })),
		words,
		stats: { unseated: 0 },
	};

	async function read(margins: ReaderDeps['margins']) {
		const { d } = deps(NO_F16, async () => fake('wasm', [{ ok: true, musicXml: XML, staves } as Answer]).rec);
		const r = await makeReader({ ...d, underlay: async () => page as never, margins }).read(pages(1));
		if (!r.ok) throw new Error(r.log);
		return { bars: r.musicXml.match(/<measure[\s>]/g)!.length, xml: r.musicXml, bands: r.bands };
	}

	it('reads the margins of the systems that begin alike, and folds the verses they label', async () => {
		const r = await read(async (_, at) => at.map((_m, i) => `Купл. ${i + 1}.`));
		expect(r.bars).toBe(2);
		expect(r.xml).toMatch(/<lyric number="1">\s*<syllabic>single<\/syllabic>\s*<text>да[\s\S]*?<lyric number="2">\s*<syllabic>single<\/syllabic>\s*<text>ты/);
		expect(r.bands).toHaveLength(1);
	});

	it('leaves the song as printed where the margins are bare, or cannot be read', async () => {
		expect((await read(async (_, at) => at.map(() => ''))).bars).toBe(4);
		const failed = await read(async () => Promise.reject(new Error('no canvas')));
		expect(failed.bars).toBe(4);
		expect(failed.bands).toHaveLength(2);
	});
});
