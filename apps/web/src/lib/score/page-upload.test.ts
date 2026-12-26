/** What a dropped picture or PDF is taken for, and what the singer is told when it is neither a score nor a poem. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScanHooks } from '$lib/omr/scan';
import type { PdfIntake } from './ingestion/first-staved-page';

const INK = new ArrayBuffer(4);
const READING = { musicXml: '<score-partwise/>', stamp: 'stamp' };
/** What each step answers; every test sets what differs. */
const page = vi.hoisted(() => ({
	/** What the score reader does with the hooks it is given. */
	reader: null as null | ((hooks: ScanHooks) => Promise<void>),
	picture: null as null | (() => Promise<ArrayBuffer>),
	pdf: null as null | (() => Promise<PdfIntake | null>),
	pdfText: null as null | (() => Promise<string>),
	letters: null as null | (() => Promise<string>),
}));

vi.mock('$lib/reader/page-image', () => ({ toGreyscalePng: () => page.picture!(), inkPng: (file: File) => file }));
vi.mock('$lib/omr/scan', () => ({ readScan: vi.fn(), readPhoto: () => page.letters!(), readScanAsScore: (_file: File, _kind: string, hooks: ScanHooks) => page.reader!(hooks) }));
vi.mock('./late-arrival', () => ({ waitFor: () => ({ busy: () => {} }) }));
vi.mock('./ingestion/first-staved-page', () => ({ routePdf: () => page.pdf!() }));
vi.mock('$lib/reader/page-pdf', () => {
	class PdfUnreadableError extends Error {}
	class PdfJbig2UndecodedError extends Error {}
	class PdfSignsUndrawnError extends Error {}
	return { PdfUnreadableError, PdfJbig2UndecodedError, PdfSignsUndrawnError, extractPdfText: () => page.pdfText!() };
});

const { takePage } = await import('./page-upload');
const errors = (await import('$lib/reader/page-pdf')) as unknown as Record<string, new (message?: string) => Error>;

const POEM = 'Я помню чудное мгновенье передо мной явилась ты';
const picture = new File(['p'], 'photo.png');
const pdf = new File(['%PDF'], 'page.pdf');

function screen(over: { seated?: boolean; knows?: boolean } = {}) {
	const said: string[] = [];
	const refused: string[] = [];
	return {
		said,
		refused,
		hooks: {
			T: (key: string) => key,
			songId: 'song-1',
			busy: (label: string) => void said.push(label),
			refuse: (message: string) => void refused.push(message),
			seat: async () => over.seated ?? true,
			knownWord: async () => () => over.knows ?? true,
		},
	};
}

beforeEach(() => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	page.picture = async () => INK;
	page.reader = async (hooks) => hooks.ingest(new File(['x'], 'photo.musicxml'), READING as never, '');
	page.pdf = async () => ({ ink: INK, route: { to: 'reader', stavesFound: true } }) as PdfIntake;
	page.pdfText = async () => '';
	page.letters = async () => '';
});

describe('a picture', () => {
	it('is read as a score, and keeps the scan with its reading', async () => {
		const { hooks, refused } = screen();
		expect(await takePage(picture, 'image', hooks)).toEqual({ kind: 'score', file: picture, reading: READING, scanKind: 'image', poem: '' });
		expect(refused).toEqual([]);
	});

	it('brings nothing where the score that was read does not parse', async () => {
		const { hooks } = screen({ seated: false });
		expect(await takePage(picture, 'image', hooks)).toBeNull();
	});

	it('is read as a poem where the reader finds no music', async () => {
		page.reader = (hooks) => hooks.poem(false);
		page.letters = async () => POEM;
		const { hooks, said } = screen();
		expect(await takePage(picture, 'image', hooks)).toEqual({ kind: 'poem', text: POEM });
		expect(said).toEqual(['upload.status.reading', 'intake.picture.reading']);
	});

	it('is refused where its letters are mostly not Russian words, and where it has none', async () => {
		page.reader = (hooks) => hooks.poem(false);
		for (const letters of [POEM, '']) {
			page.letters = async () => letters;
			const { hooks, refused } = screen({ knows: false });
			expect(await takePage(picture, 'image', hooks)).toBeNull();
			expect(refused).toEqual(['upload.err.wordsUnclear']);
		}
	});

	it('says so when the reader could not load, and never makes a poem of it', async () => {
		page.reader = async (hooks) => hooks.readerDown();
		page.letters = async () => POEM;
		const { hooks, refused } = screen();
		expect(await takePage(picture, 'image', hooks)).toBeNull();
		expect(refused).toEqual(['upload.err.readerLoadFailed']);
	});

	it('is refused in its own words where the browser cannot draw it', async () => {
		page.picture = async () => Promise.reject(new Error('no'));
		const { hooks, refused } = screen();
		expect(await takePage(picture, 'image', hooks)).toBeNull();
		expect(refused).toEqual(['upload.err.imageUndecodable']);
	});

	it('says so when the letters could not be read at all', async () => {
		page.reader = (hooks) => hooks.poem(false);
		page.letters = async () => Promise.reject(new Error('no'));
		const { hooks, refused } = screen();
		expect(await takePage(picture, 'image', hooks)).toBeNull();
		expect(refused).toEqual(['upload.err.wordsUnread']);
	});
});

describe('a PDF', () => {
	it('with text and no staves is a poem, and the score reader is never asked', async () => {
		page.pdf = async () => ({ ink: INK, route: { to: 'poem' } }) as PdfIntake;
		page.pdfText = async () => POEM;
		page.reader = async () => expect.unreachable();
		const { hooks } = screen();
		expect(await takePage(pdf, 'pdf', hooks)).toEqual({ kind: 'poem', text: POEM });
	});

	it('of a scanned poem has no text, so its letters are read', async () => {
		page.reader = (hooks) => hooks.poem(false);
		page.letters = async () => POEM;
		const { hooks, said } = screen();
		expect(await takePage(pdf, 'pdf', hooks)).toEqual({ kind: 'poem', text: POEM });
		expect(said).toEqual(['upload.status.reading', 'intake.pdf.reading', 'intake.picture.reading']);
	});

	it.each([
		['PdfUnreadableError', 'upload.err.pdfUnreadable'],
		['PdfJbig2UndecodedError', 'upload.err.pdfJbig2'],
		['PdfSignsUndrawnError', 'upload.err.pdfSigns'],
	])('is refused by what stopped it: %s', async (name, words) => {
		page.pdf = async () => Promise.reject(new errors[name]('x'));
		const { hooks, refused } = screen();
		expect(await takePage(pdf, 'pdf', hooks)).toBeNull();
		expect(refused).toEqual([words]);
	});
});
