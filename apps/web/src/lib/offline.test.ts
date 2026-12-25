import { afterEach, describe, expect, it, vi } from 'vitest';
import { partMissing, pdfReaderMissing } from './offline';

describe('partMissing', () => {
	it.each([
		'Failed to fetch dynamically imported module: https://ilya.test/_app/immutable/chunks/a.js',
		'error loading dynamically imported module: https://ilya.test/_app/immutable/chunks/a.js',
		'Importing a module script failed.',
		'Unable to preload CSS for /_app/immutable/assets/GuideContent.css',
		'Failed to fetch',
		'NetworkError when attempting to fetch resource.',
		'Load failed',
	])('a part that did not arrive: %s', (message) => expect(partMissing(new TypeError(message))).toBe(true));

	it.each(['not a HEIF image the decoder can read', 'this PDF has no pages', 'Invalid PDF structure.', 'No password given'])(
		'a file that cannot be read: %s',
		(message) => expect(partMissing(new Error(message))).toBe(false),
	);
});

describe('pdfReaderMissing', () => {
	const WORKER = '/_app/immutable/workers/pdf-worker-a1.js';
	const DECODER = '/pdfjs-wasm/jbig2.wasm';
	const TABLE = '/pdfjs-cmaps/UniGB-UCS2-H.bcmap';
	const browser = (onLine: boolean, kept: string[] | null) => {
		const list = { files: { [WORKER]: '1', [DECODER]: '2', [TABLE]: '4', '/heif/libheif.wasm': '3' } };
		vi.stubGlobal('navigator', { onLine });
		vi.stubGlobal('caches', {
			match: async (url: string) => (kept && (url === '/offline-files.json' || kept.includes(url)) ? new Response(JSON.stringify(list)) : undefined),
		});
	};
	afterEach(() => vi.unstubAllGlobals());

	it.each([
		['the worker is not kept', false, [DECODER, TABLE], true],
		['a picture decoder is not kept', false, [WORKER, TABLE], true],
		['a character table is not kept', false, [WORKER, DECODER], true],
		['nothing is kept', false, null, true],
		['all of it is kept, though another part is not', false, [WORKER, DECODER, TABLE], false],
		['there is a connection', true, null, false],
	] as const)('%s', async (_, onLine, kept, missing) => {
		browser(onLine, kept && [...kept]);
		expect(await pdfReaderMissing()).toBe(missing);
	});
});
