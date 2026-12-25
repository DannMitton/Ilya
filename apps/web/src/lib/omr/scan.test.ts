/**
 * readScanAsScore: where a scan goes after homr has read it, or failed to.
 * homr itself is not run here (it needs a browser, a Worker, and 213 MB of
 * models); `read` stands in for it.
 */
import { describe, expect, it, vi } from 'vitest';
import { failKey, readScanAsScore, SIGNS_UNDRAWN, type ScanHooks } from './scan';
import type { OmrReadResult } from './homr-reader';

// Lane 180: the light staff check, stubbed. `staves.found` is what it says of the picture.
const staves = vi.hoisted(() => ({ found: false }));
vi.mock('$lib/reader/page-image', () => ({ toGreyscalePng: async () => new ArrayBuffer(8) }));
vi.mock('$lib/reader/staff-detect', () => ({ hasStaves: async () => staves.found }));

function hooks() {
	const calls: string[] = [];
	const ingested: File[] = [];
	const h: ScanHooks = {
		busy: (key) => void calls.push(`busy ${key}`),
		ingest: async (f) => {
			calls.push('ingest');
			ingested.push(f);
		},
		poem: async (down) => void calls.push(down ? 'poem, reader down' : 'poem'),
		fail: () => void calls.push('fail'),
		readerDown: () => void calls.push('readerDown'),
	};
	return { h, calls, ingested };
}

const scan = new File([new Uint8Array([1, 2, 3])], 'tchaikovsky-op38-3.pdf', { type: 'application/pdf' });
const quiet = () => vi.spyOn(console, 'error').mockImplementation(() => {});

describe('readScanAsScore', () => {
	it('ingests the joined MusicXML as a .musicxml file named after the scan', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const { h, calls, ingested } = hooks();
		const read = async (_f: File, _k: 'image' | 'pdf', onProgress?: (p: never) => void): Promise<OmrReadResult> => {
			onProgress?.({ page: 1, pages: 1, stage: 'models', done: 0, total: 9 } as never);
			onProgress?.({ page: 1, pages: 1, stage: 'segment', done: 0, total: 4 } as never);
			onProgress?.({ page: 1, pages: 1, stage: 'staff', done: 1, total: 4 } as never);
			return { ok: true, musicXml: '<score-partwise/>', pagesRead: 3, pages: 3, backend: 'webgpu', durationMs: 1 };
		};
		await readScanAsScore(scan, 'pdf', h, read);
		expect(calls).toEqual(['busy upload.status.preparingReader', 'busy upload.status.readingPage', 'ingest']);
		expect(ingested[0].name).toBe('tchaikovsky-op38-3.musicxml');
		expect(await ingested[0].text()).toBe('<score-partwise/>');
	});

	it('names the path in the console line, with the reason where it is not WebGPU', async () => {
		const info = vi.spyOn(console, 'info').mockImplementation(() => {});
		info.mockClear();
		const { h } = hooks();
		const read = async (): Promise<OmrReadResult> => ({
			ok: true,
			musicXml: '<score-partwise/>',
			pagesRead: 1,
			pages: 1,
			backend: 'wasm',
			durationMs: 7,
			pathNote: 'the WebGPU adapter lacks shader-f16, which the fp16 models need',
		});
		await readScanAsScore(scan, 'pdf', h, read);
		expect(info).toHaveBeenCalledWith(
			'[omr] homr read 1 of 1 pages of tchaikovsky-op38-3.pdf in 7 ms on wasm (the WebGPU adapter lacks shader-f16, which the fp16 models need)',
		);
	});

	it('prints no reason in the console line where the read ran on WebGPU', async () => {
		const info = vi.spyOn(console, 'info').mockImplementation(() => {});
		info.mockClear();
		const { h } = hooks();
		const read = async (): Promise<OmrReadResult> => ({
			ok: true,
			musicXml: '<score-partwise/>',
			pagesRead: 1,
			pages: 1,
			backend: 'webgpu',
			durationMs: 7,
		});
		await readScanAsScore(scan, 'pdf', h, read);
		expect(info).toHaveBeenCalledWith('[omr] homr read 1 of 1 pages of tchaikovsky-op38-3.pdf in 7 ms on webgpu');
	});

	it('tries the poem route where homr finds no music', async () => {
		quiet();
		const { h, calls } = hooks();
		await readScanAsScore(scan, 'pdf', h, async () => ({ ok: false, error: 'not_music', log: '' }));
		expect(calls).toEqual(['busy upload.status.preparingReader', 'poem']);
	});

	it('shows the failure for any other error on a PDF, and never the poem route', async () => {
		quiet();
		const { h, calls } = hooks();
		await readScanAsScore(scan, 'pdf', h, async () => ({ ok: false, error: 'bad_input', log: '' }) as OmrReadResult);
		expect(calls).toEqual(['busy upload.status.preparingReader', 'fail']);
	});

	it('a PDF whose printed signs were not drawn says so, and is never read or taken for a poem', async () => {
		quiet();
		const { h, calls } = hooks();
		const keys: string[] = [];
		await readScanAsScore(scan, 'pdf', { ...h, fail: (key) => void keys.push(key) }, async () => ({ ok: false, error: SIGNS_UNDRAWN, log: '' }) as OmrReadResult);
		expect(calls).toEqual(['busy upload.status.preparingReader']);
		expect(keys).toEqual(['upload.err.pdfSigns']);
		expect(failKey('bad_input')).toBe('upload.err.parseFailed');
	});

	it('lane 180: a PDF whose reader did not load says so', async () => {
		quiet();
		for (const [error, log] of [['engine_missing', ''], ['start_failed', ''], ['engine_failed', 'TypeError: Failed to fetch (no WebGPU adapter)']]) {
			const { h, calls } = hooks();
			await readScanAsScore(scan, 'pdf', h, async () => ({ ok: false, error, log }) as OmrReadResult);
			expect(calls).toEqual(['busy upload.status.preparingReader', 'readerDown']);
		}
		const { h, calls } = hooks();
		await readScanAsScore(scan, 'pdf', h, async () => ({ ok: false, error: 'engine_failed', log: 'onnxruntime: out of memory' }) as OmrReadResult);
		expect(calls).toEqual(['busy upload.status.preparingReader', 'fail']);
	});

	it('lane 175: tries the poem route for a picture on any failure, where the picture shows no staves', async () => {
		quiet();
		staves.found = false;
		const photo = new File([new Uint8Array([1, 2, 3])], 'poem.jpg', { type: 'image/jpeg' });
		for (const error of ['not_music', 'engine_missing', 'start_failed', 'engine_failed', 'bad_input']) {
			const { h, calls } = hooks();
			await readScanAsScore(photo, 'image', h, async () => ({ ok: false, error, log: 'TypeError: Failed to fetch' }) as OmrReadResult);
			expect(calls).toEqual(['busy upload.status.preparingReader', error === 'not_music' || error === 'bad_input' ? 'poem' : 'poem, reader down']);
		}
	});

	it('lane 180: a picture of staves the reader failed is never read as a poem', async () => {
		quiet();
		staves.found = true;
		const page = new File([new Uint8Array([1, 2, 3])], 'page.png', { type: 'image/png' });
		const cases: Array<[string, string, string]> = [
			['engine_missing', '', 'readerDown'],
			['start_failed', '', 'readerDown'],
			['engine_failed', 'TypeError: Failed to fetch', 'readerDown'],
			['engine_failed', 'onnxruntime: out of memory', 'fail'],
			['bad_input', '', 'fail'],
			['not_music', '', 'poem'],
		];
		for (const [error, log, call] of cases) {
			const { h, calls } = hooks();
			await readScanAsScore(page, 'image', h, async () => ({ ok: false, error, log }) as OmrReadResult);
			expect(calls, `${error} ${log}`).toEqual(['busy upload.status.preparingReader', call]);
		}
		staves.found = false;
	});
});

describe('the wait drawn on the Paper', () => {
	const recorder = () => {
		const log: string[] = [];
		return {
			log,
			wait: {
				begin: () => log.push('begin'),
				progress: (p: { page: number }) => log.push(`progress ${p.page}`),
				complete: () => log.push('complete'),
				cancel: () => log.push('cancel'),
			},
		};
	};

	it('begins, follows the progress, and completes before the ingest', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const { h } = hooks();
		const { log, wait } = recorder();
		const read = async (_f: File, _k: 'image' | 'pdf', onProgress?: (p: never) => void): Promise<OmrReadResult> => {
			onProgress?.({ page: 1, pages: 2, stage: 'staff', done: 1, total: 4 } as never);
			return { ok: true, musicXml: '<score-partwise/>', pagesRead: 2, pages: 2, backend: 'wasm', durationMs: 1 };
		};
		await readScanAsScore(scan, 'pdf', h, read, wait);
		expect(log).toEqual(['begin', 'progress 1', 'complete']);
	});

	it('is gone at once on the poem route and on a failure', async () => {
		quiet();
		for (const error of ['not_music', 'engine_missing']) {
			const { h } = hooks();
			const { log, wait } = recorder();
			await readScanAsScore(scan, 'pdf', h, async () => ({ ok: false, error, log: '' }) as OmrReadResult, wait);
			expect(log).toEqual(['begin', 'cancel']);
		}
	});
});

describe('the poem printed in a score (row 112)', () => {
	const images = [new Blob(['1'])];
	const read = async () => ({ ok: true as const, musicXml: '<score-partwise/>', pagesRead: 1, pages: 1, backend: 'wasm', durationMs: 1, pageStaves: [null], images });
	const known = async () => () => true;

	it('is looked for on the pages that were read, and handed over with the song', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const { h } = hooks();
		const ingest = vi.fn(async () => {});
		const find = vi.fn(async () => 'Мой гений');
		await readScanAsScore(scan, 'pdf', { ...h, ingest, knownWord: known }, read, undefined, find);
		expect(find).toHaveBeenCalledWith(images, [null], known);
		expect(ingest).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'Мой гений');
	});

	it('is not looked for where a stored scan is read again', async () => {
		vi.spyOn(console, 'info').mockImplementation(() => {});
		const { h } = hooks();
		const find = vi.fn(async () => 'Мой гений');
		await readScanAsScore(scan, 'pdf', h, read, undefined, find);
		expect(find).not.toHaveBeenCalled();
	});
});
