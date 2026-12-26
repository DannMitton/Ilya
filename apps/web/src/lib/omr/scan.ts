/**
 * A dropped scan, read by homr: the file in, one MusicXML string out.
 *
 * `ScoreUploader.svelte` calls `readScanAsScore` for a PDF or a picture that
 * shows staves. (Ilya's own page reader and its `?reader=ilya` route were
 * retired on 2026-10-27.) The MusicXML that comes back is ingested the way a
 * dropped MusicXML file is, through the component's own `handleFile`, which
 * the component passes in as `ingest`.
 *
 * The pages are rasterized by `rasterizePdf` (every page of a PDF, greyscale
 * PNG at 400 dpi) and `toGreyscalePng` (a picture). homr-web and pdf.js are both imported only
 * here, with dynamic `import()`, so a drop of any other kind pays for neither.
 */
import { toGreyscalePng } from '$lib/reader/page-image';
import { keepPrintedWords, type PrintedWord } from '$lib/reader/printed-words';
import type { OmrProgress, OmrReadResult } from './homr-reader';
import type { KeptReading } from '$lib/library/kept-reading';
import { maybeMeasureStrips } from './band-strip';
import { scanStamp } from './words/underlay-switch';
import { readingWait, type WaitHooks } from './reading-wait.svelte';
import { describeError } from './words/underlay-reader';
import { readerDown } from './reader-down';

export type { OmrProgress, OmrReadResult };
/** The app's one wait, re-exported for the component that echoes it in the drawer. */
export { readingWait };
export { readPhoto } from './words/underlay-recognize';

/** A read, with the page pictures it was made from (none where a page could not be drawn, or a test gave none). */
type ScanRead = OmrReadResult & { images?: readonly Blob[] };

/** The error of a PDF whose printed signs this browser could not draw (`reader/pdf-fonts-drawn.ts`): no page of it is read. */
export const SIGNS_UNDRAWN = 'signs_undrawn';
/** The message a failed read shows, where it is not the usual one. */
export const failKey = (error: string): 'upload.err.pdfSigns' | 'upload.err.parseFailed' => (error === SIGNS_UNDRAWN ? 'upload.err.pdfSigns' : 'upload.err.parseFailed');

/** Reads every page of the scan with homr. Never rejects. */
export async function readScan(
	file: File,
	kind: 'image' | 'pdf',
	onProgress?: (p: OmrProgress) => void,
): Promise<ScanRead> {
	let inks: ArrayBuffer[];
	const texts: { words: PrintedWord[]; picture: ArrayBuffer | null }[] = [];
	try {
		if (kind === 'pdf') {
			const { rasterizePdf } = await import('$lib/reader/page-pdf');
			inks = await rasterizePdf(file, undefined, undefined, (page, words, picture) => (texts[page - 1] = { words, picture }));
		} else {
			inks = [await toGreyscalePng(file)];
		}
	} catch (err) {
		return { ok: false, error: (err as { code?: unknown } | null)?.code === 'PDF_SIGNS_UNDRAWN' ? SIGNS_UNDRAWN : 'bad_input', log: describeError(err) };
	}
	const homr = await import('./homr-reader').catch(describeError);
	if (typeof homr === 'string') return { ok: false, error: 'start_failed', log: homr };
	const png = (ink: ArrayBuffer) => new Blob([ink], { type: 'image/png' });
	const pages = inks.map(png);
	pages.forEach((page, i) => texts[i] && keepPrintedWords(page, texts[i].words, texts[i].picture ? png(texts[i].picture) : page));
	return { ...(await homr.readScanPages(pages, onProgress)), images: pages };
}

/** What `readScanAsScore` asks of the component that owns the screen. */
export interface ScanHooks {
	/** Show a wait, named by one of the upload strings. */
	busy: (key: 'upload.status.preparingReader' | 'upload.status.readingPage') => void;
	/**
	 * Ingest this MusicXML file as a dropped MusicXML file is ingested. `reading`
	 * is the same MusicXML with the reader's stamp, for the caller to keep with
	 * the song (`stamp.ts`). `poem` is the poem printed in the score, '' where there is none or none was looked for.
	 */
	ingest: (musicXml: File, reading: KeptReading, poem: string) => Promise<void>;
	/** The dictionary, once it has loaded or failed. Given, a poem printed outside the systems is looked for (row 112); absent (a stored scan read again), none is, because the song's Poem is the singer's. */
	knownWord?: () => Promise<(word: string) => boolean>;
	/** homr found no music on any page, or (a picture) could not read it at all: try the poem route instead. `readerDown`: the reader never ran. */
	poem: (readerDown: boolean) => Promise<void>;
	/** homr could not read a PDF for any other reason, named by its message's key (`failKey`). */
	fail: (key: ReturnType<typeof failKey>) => void | Promise<void>;
	/** The reader itself could not load (its models did not download, or it did not start): say so, so the singer can retry. */
	readerDown: () => void;
}

/**
 * Begins the wait for a read, and gives what follows the read's progress: the wait drawn on the Paper, and the line in the drawer, which
 * says the reader is preparing until homr reports its first stage after the models. `behind`: the song is on the page meanwhile.
 */
export function followRead(busy: ScanHooks['busy'], wait: WaitHooks, behind = false): (p: OmrProgress) => void {
	busy('upload.status.preparingReader');
	wait.begin(behind);
	let reading = false;
	return (p) => {
		wait.progress(p);
		if (reading || p.stage === 'models') return;
		reading = true;
		busy('upload.status.readingPage');
	};
}

type FindPoem = typeof import('./poem/poem-finder').findPoemInBrowser;

/**
 * Reads a scan with homr and hands the joined MusicXML to `hooks.ingest` as
 * a file named after the scan (`song.pdf` becomes `song.musicxml`). The wait
 * follows the read (`followRead`). `read` is `readScan` and `wait`
 * is the app's one wait, except in tests; so is `find`, `poem-finder.ts`.
 */
export async function readScanAsScore(
	file: File,
	kind: 'image' | 'pdf',
	hooks: ScanHooks,
	read: typeof readScan = readScan,
	wait: WaitHooks = readingWait,
	find: FindPoem = async (...args) => (await import('./poem/poem-finder')).findPoemInBrowser(...args),
): Promise<void> {
	const result = await read(file, kind, followRead(hooks.busy, wait));
	if (!result.ok) {
		wait.cancel();
		console.error(`[omr] homr did not read ${file.name}: ${result.error}`, result.log);
		// A picture goes to the poem route on any failure, so a photographed poem still reads offline; a
		// score photo the reader failed gets the OCR attempt and its refusal. But a picture the light check
		// sees staves on is music, and OCR made a "poem" of its noteheads: it takes the failure instead, as a PDF does,
		// and a reader that never loaded says so.
		if (result.error !== 'not_music' && (kind === 'pdf' || (await showsStaves(file)))) return readerDown(result) ? hooks.readerDown() : hooks.fail(failKey(result.error));
		if (result.error === 'not_music' || kind === 'image') return hooks.poem(readerDown(result));
		return hooks.fail(failKey(result.error));
	}
	const poem = hooks.knownWord && result.images && result.pageStaves ? await find(result.images, result.pageStaves, hooks.knownWord) : '';
	wait.complete();
	logRead(file, result);
	await hooks.ingest(readingFile(file, result.musicXml), { musicXml: result.musicXml, stamp: scanStamp(), ...(result.bands ? { bands: result.bands } : {}) }, poem);
	maybeMeasureStrips(file, kind, result.bands);
}

/** The light staff check (`staff-detect.ts`) on a picture; false where the picture cannot be checked. */
async function showsStaves(file: File): Promise<boolean> {
	try {
		const { hasStaves } = await import('$lib/reader/staff-detect');
		return await hasStaves(await toGreyscalePng(file));
	} catch {
		return false;
	}
}

/** The console line for a read that succeeded: pages, time, and the path. */
export function logRead(file: File, result: Extract<OmrReadResult, { ok: true }>): void {
	console.info(
		`[omr] homr read ${result.pagesRead} of ${result.pages} pages of ${file.name} in ${result.durationMs} ms on ${result.backend}` +
			(result.pathNote ? ` (${result.pathNote})` : ''),
	);
}

/** A reading as a file to ingest: `song.pdf` becomes `song.musicxml`. */
export function readingFile(scan: File, musicXml: string): File {
	const stem = scan.name.replace(/\.[^.]+$/, '') || 'score';
	return new File([musicXml], `${stem}.musicxml`, { type: 'application/vnd.recordare.musicxml+xml' });
}
