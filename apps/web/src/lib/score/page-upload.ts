/**
 * What a dropped picture or PDF holds: a score, a poem, or neither. The singer is never asked (Dann 2026-09-16).
 *
 * A picture goes to the score reader. A PDF goes there too, unless its first pages show no staves and it has text of its own (`routePdf`).
 * Where the reader finds no music, or was never tried, the page is read as a poem: a PDF's own text first, then the letters of the picture.
 *
 * `ScoreUploader.svelte` owns the screen, and lends it as `PageUploadHooks`.
 */
import { isOffline, partMissing, pdfReaderMissing } from '$lib/offline';
import { inkPng, toGreyscalePng } from '$lib/reader/page-image';
import { readPhoto, readScan, readScanAsScore } from '$lib/omr/scan';
import type { KeptReading } from '$lib/library/kept-reading';
import { undecodablePictureMessage } from './ingest-error-copy';
import { waitFor, type LateArrival } from './late-arrival';
import { routePdf, type PdfRoute } from './ingestion/first-staved-page';
import { readPoemPicture } from './ingestion/poem-picture';
import { decidePoemOrScore, firstReading } from './ingestion/poem-or-score';

type PageKind = 'image' | 'pdf';

export interface PageUploadHooks {
	T(key: string): string;
	/** The song the file was dropped into. */
	songId: string;
	busy(label: string): void;
	refuse(message: string): void;
	/** Parse the score that was read and show it. Answers whether it was a score; one whose song is no longer open counts, since it waits for that song. */
	seat(musicXml: File, scanKind: PageKind): Promise<boolean>;
	/** The dictionary's judge of a word, once the dictionary has loaded or failed to. */
	knownWord(): Promise<(token: string) => boolean>;
}

/** The score or the poem found in the page, or null once `refuse` has said why there is none. */
export async function takePage(file: File, kind: PageKind, hooks: PageUploadHooks): Promise<LateArrival | null> {
	const { T } = hooks;
	hooks.busy(T('upload.status.reading'));
	const page = await inkOf(file, kind, T);
	if ('refusal' in page) {
		hooks.refuse(page.refusal);
		return null;
	}
	const { ink } = page;
	const route = page.route ?? null;
	if (firstReading(kind, route) !== 'reader') return readPdfAsPoem(file, ink, false, null, hooks);
	const stavesFound = route?.to === 'reader' && route.stavesFound;
	const wait = waitFor(hooks.songId);
	let found: LateArrival | null = null;
	const readerMissing = () => hooks.refuse(T(isOffline() ? 'offline.reader' : 'upload.err.readerLoadFailed'));
	await readScanAsScore(
		file,
		kind,
		{
			busy: wait.busy,
			ingest: async (xml: File, reading: KeptReading, poem?: string) => {
				if (await hooks.seat(xml, kind)) found = { kind: 'score', file, reading, scanKind: kind, poem };
			},
			knownWord: hooks.knownWord,
			poem: async (down) => {
				found = await (kind === 'pdf'
					? readPdfAsPoem(file, ink, stavesFound, stavesFound ? false : null, hooks)
					: readPictureAsPoem(inkPng(file, ink), null, false, null, hooks));
				// No poem either, and the score reader never ran: the picture is not at fault.
				if (down && !found) readerMissing();
			},
			fail: async (key) => hooks.refuse(T(kind === 'pdf' && (await pdfReaderMissing()) ? 'offline.part' : key)),
			readerDown: readerMissing,
		},
		readScan,
		wait,
	);
	return found;
}

/** The page's ink and, for a PDF, its route; or the words that refuse a file which cannot be drawn at all. */
async function inkOf(file: File, kind: PageKind, T: PageUploadHooks['T']): Promise<{ ink: ArrayBuffer; route?: PdfRoute } | { refusal: string }> {
	if (kind === 'image') {
		try {
			return { ink: await toGreyscalePng(file) };
		} catch (err) {
			console.error('[ScoreUploader] the picture could not be rasterized:', err);
			return { refusal: partMissing(err) ? T('offline.part') : await undecodablePictureMessage(file, T) };
		}
	}
	const { PdfUnreadableError, PdfJbig2UndecodedError, PdfSignsUndrawnError } = await import('$lib/reader/page-pdf');
	try {
		const found = await routePdf(file);
		if (!found) throw new PdfUnreadableError('this PDF has no pages');
		return found;
	} catch (err) {
		if (partMissing(err) || (await pdfReaderMissing())) return { refusal: T('offline.part') };
		if (err instanceof PdfJbig2UndecodedError) return { refusal: T('upload.err.pdfJbig2') };
		if (err instanceof PdfSignsUndrawnError) return { refusal: T('upload.err.pdfSigns') };
		if (!(err instanceof PdfUnreadableError)) console.error('[ScoreUploader] the PDF could not be rasterized:', err);
		return { refusal: T('upload.err.pdfUnreadable') };
	}
}

/** A PDF as a poem: the text it carries, or, for a scan, which carries none, the letters of its picture. */
async function readPdfAsPoem(file: File, ink: ArrayBuffer, stavesFound: boolean, sungLineFound: boolean | null, hooks: PageUploadHooks): Promise<LateArrival | null> {
	hooks.busy(hooks.T('intake.pdf.reading'));
	let text: string;
	try {
		const { extractPdfText } = await import('$lib/reader/page-pdf');
		text = await extractPdfText(file);
	} catch (err) {
		console.error('[ScoreUploader] the PDF text could not be read:', err);
		hooks.refuse(hooks.T(partMissing(err) || (await pdfReaderMissing()) ? 'offline.part' : 'upload.err.pdfUnreadable'));
		return null;
	}
	if (text.trim() !== '') return { kind: 'poem', text };
	return readPictureAsPoem(inkPng(file, ink), text, stavesFound, sungLineFound, hooks);
}

/**
 * The page's letters as a poem. It is the last reading tried, so `decidePoemOrScore` has every outcome here: no staves or no sung line, no text of
 * its own, and what the letters say. A reading that is mostly not Russian words is refused. `textLayer` is null for a picture, which can have none.
 */
async function readPictureAsPoem(file: File, textLayer: string | null, stavesFound: boolean, sungLineFound: boolean | null, hooks: PageUploadHooks): Promise<LateArrival | null> {
	hooks.busy(hooks.T('intake.picture.reading'));
	let ocrText = '';
	try {
		ocrText = await readPoemPicture((model) => readPhoto(file, model), hooks.knownWord);
	} catch (err) {
		console.error('[ScoreUploader] the picture could not be recognised:', err);
		hooks.refuse(hooks.T(isOffline() ? 'offline.part' : 'upload.err.wordsUnread'));
		return null;
	}
	// With no letters there is nothing to judge, so it does not wait for the dictionary.
	const result = decidePoemOrScore({ stavesFound, sungLineFound, textLayer, ocrText }, ocrText.trim() === '' ? () => true : await hooks.knownWord());
	if (result.kind === 'poem') return { kind: 'poem', text: result.text };
	hooks.refuse(hooks.T(textLayer === null && !stavesFound ? 'upload.err.wordsUnclear' : 'upload.err.pictureUnclear'));
	return null;
}
