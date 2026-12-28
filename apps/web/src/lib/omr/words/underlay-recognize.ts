/**
 * The reader of the framed rows: tesseract.js with the fine-tuned float model
 * (N.135).
 *
 * The model is `rus_prereform_r2_29000`, in its float form
 * (`rus_prereform_r2_29000.traineddata`, 7,827,478 bytes), read at page
 * segmentation mode 7 (one line). Every path names Ilya's own origin: the
 * defaults of `createWorker` are a CDN, and this stage adds no CDN fetch. The
 * core is named as the file itself, `tesseract-core-simd-lstm.wasm.js`, because
 * the relaxed-SIMD core that tesseract.js picks from a directory aborts on
 * every float model (`docs/memory/ENVIRONMENT.md`, "A FLOAT MODEL LOADS WHEN
 * corePath NAMES THE SIMD CORE FILE"). The call follows the desk's harness
 * (`measure-row82-retrain_2026-10-15/harness/chrome-load-d.mjs`): `gzip: false`
 * (the model is not gzipped), `cacheMethod: 'none'` (the service worker
 * keeps it, `static/sw.js`), `workerBlobURL: false`.
 *
 * `createWorker` runs in THE PAGE'S THREAD, and makes its own Worker. It is not
 * nested inside `underlay.worker.ts`: whether the nested form loads has not been
 * measured.
 *
 * The files are served: `scripts/copy-underlay-model.mjs` runs in `dev` and
 * `build`. Where they are not (a site built without that script), `createWorker` rejects, the page answers null, and the song is joined
 * as it was. One reader is kept for the session and made again after a failure.
 */
import type { WordBox } from './underlay-page';
import { describeError } from './underlay-reader';

/** Where the model and the core are served: under `/omr/`, which the service worker answers from the network first. */
export const UNDERLAY_BASE = '/omr/models/underlay';
export const UNDERLAY_LANG = 'rus_prereform_r2_29000';
export const UNDERLAY_CORE = 'tesseract-core-simd-lstm.wasm.js';
export const UNDERLAY_WORKER = 'worker.min.js';

/**
 * THE PHOTO READER'S ARGUMENTS (closing polish lane). A photograph of a poem is read by `createWorker('rus')`, which, given no
 * paths, fetched its worker, its core, and the Russian model from cdn.jsdelivr.net. These are Ilya's own: the worker and the SIMD core
 * the scan reader is served (`recognizerPaths`).
 *
 * TWO MODELS (Dann 2026-11-22 20:03, `docs/memory/OPEN.md` after-release list item 20; `score/ingestion/poem-picture.ts` says which is used when):
 * the scan reader's own pre-1918 model, which is not gzipped; and, for a poem in the modern spelling, the model the photo path read
 * before, `4.0.0_best_int/rus.traineddata.gz` of `@tesseract.js-data/rus` 1.0.0, served as `/omr/models/underlay/rus.traineddata.gz`.
 * `cacheMethod` keeps tesseract's default for both, so each is kept on the device once read.
 */
export const PHOTO_LANG = 'rus';
type PhotoOptions = { workerPath: string; corePath: string; langPath: string; gzip?: false };
export function photoWorkerArgs(origin: string, model: 'pre1918' | 'modern'): [string, number, PhotoOptions] {
	return model === 'pre1918' ? [UNDERLAY_LANG, 1, { ...recognizerPaths(origin), gzip: false }] : [PHOTO_LANG, 1, recognizerPaths(origin)];
}

/**
 * The photo reader on one model. tesseract.js never settles `createWorker` where a model cannot be fetched (`createWorker.js` ends its chain
 * in an empty `catch`), and tells only `errorHandler`, so offline the wait had no end.
 */
export async function startPhotoReader(model: 'pre1918' | 'modern') {
	const { createWorker } = await import('tesseract.js');
	const [lang, engine, options] = photoWorkerArgs(location.origin, model);
	return new Promise<Awaited<ReturnType<typeof createWorker>>>((resolve, reject) => {
		createWorker(lang, engine, { ...options, errorHandler: reject }).then(resolve, reject);
	});
}

/** A photographed page read with one model, its reader ended before the answer. */
export async function readPhoto(file: File, model: 'pre1918' | 'modern'): Promise<string> {
	const worker = await startPhotoReader(model);
	try {
		return (await worker.recognize(file)).data.text;
	} finally {
		await worker.terminate();
	}
}

/** The paths `createWorker` is given, from an origin. */
export function recognizerPaths(origin: string): { workerPath: string; corePath: string; langPath: string } {
	return {
		workerPath: `${origin}${UNDERLAY_BASE}/${UNDERLAY_WORKER}`,
		corePath: `${origin}${UNDERLAY_BASE}/${UNDERLAY_CORE}`,
		langPath: `${origin}${UNDERLAY_BASE}`,
	};
}

/** The one part of a tesseract.js worker this module uses. */
export interface TesseractLike {
	setParameters(params: Record<string, string>): Promise<unknown>;
	recognize(image: Blob, options: object, output: { blocks: boolean }): Promise<{ data: { blocks: TesseractBlock[] | null } }>;
	terminate(): Promise<unknown>;
}
type TesseractBox = { x0: number; y0: number; x1: number; y1: number };
interface TesseractBlock {
	/** `symbols` are the reader's letter boxes (tesseract.js 7, `Word.symbols`); a reader that gives none leaves a word without them. */
	paragraphs?: { lines?: { words?: { text: string; bbox: TesseractBox; confidence?: number; symbols?: { text: string; bbox: TesseractBox }[] }[] }[] }[];
}

/**
 * The words of each line of a recognition's blocks, in the order tesseract gave them, each with its letter boxes where the reader gave
 * them (row 181: `letterBoxes` (`underlay-units.ts`) reads them, for `splitTokens` and `cutUnits`; a word without `symbols` has no `symbols` key, so it is exactly the word of before).
 */
export function wordLinesOf(blocks: TesseractBlock[] | null | undefined): WordBox[][] {
	return (blocks ?? []).flatMap((b) =>
		(b.paragraphs ?? []).flatMap((p) =>
			(p.lines ?? []).map((l) =>
				(l.words ?? []).map((w) => ({
					text: w.text,
					x0: w.bbox.x0,
					y0: w.bbox.y0,
					x1: w.bbox.x1,
					y1: w.bbox.y1,
					...(w.confidence === undefined ? {} : { conf: w.confidence }),
					...(w.symbols ? { symbols: w.symbols.map((y) => ({ text: y.text, x0: y.bbox.x0, y0: y.bbox.y0, x1: y.bbox.x1, y1: y.bbox.y1 })) } : {}),
				})),
			),
		),
	);
}

/** The words of a recognition's blocks, the lines run together. */
export const wordsOf = (blocks: TesseractBlock[] | null | undefined): WordBox[] => wordLinesOf(blocks).flat();

/** The lines of a recognition's blocks, as text. */
export function linesOf(blocks: TesseractBlock[] | null | undefined): string[] {
	return (blocks ?? []).flatMap((b) => (b.paragraphs ?? []).flatMap((p) => (p.lines ?? []).map((l) => (l.words ?? []).map((w) => w.text).join(' '))));
}

/** A reader of rows, and of whole blocks of lines with the same worker. */
export interface HeldReader {
	(row: Blob): Promise<WordBox[]>;
	/** The text of a block of lines, one printed line to a line (page segmentation mode 6). The worker goes back to reading rows. */
	block(image: Blob): Promise<string>;
	/** Ends the worker, so its memory goes back. The next read makes another. */
	end(): Promise<void>;
}

/** One reader for the session, made on the first row and made again after a failure. */
export function makeRecognizer(create: () => Promise<TesseractLike>): HeldReader {
	let held: Promise<TesseractLike> | null = null;
	const worker = (): Promise<TesseractLike> => {
		if (!held) {
			const mine = create().then(async (w) => {
				await w.setParameters({ tessedit_pageseg_mode: '7', preserve_interword_spaces: '1' });
				return w;
			});
			held = mine;
			mine.catch(() => {
				if (held === mine) held = null;
			});
		}
		return held;
	};
	/** The block being read, which a row waits for: the two need different modes of one worker. */
	let block: Promise<unknown> = Promise.resolve();
	const row = async (image: Blob): Promise<WordBox[]> => {
		await block;
		return wordsOf((await (await worker()).recognize(image, {}, { blocks: true })).data.blocks);
	};
	return Object.assign(row, {
		block(image: Blob): Promise<string> {
			const mine = block.then(async () => {
				const w = await worker();
				await w.setParameters({ tessedit_pageseg_mode: '6' });
				try {
					return linesOf((await w.recognize(image, {}, { blocks: true })).data.blocks).join('\n');
				} finally {
					await w.setParameters({ tessedit_pageseg_mode: '7' });
				}
			});
			block = mine.catch(() => {});
			return mine;
		},
		async end(): Promise<void> {
			const last = held;
			held = null;
			await last?.then((w) => w.terminate()).catch(() => {});
		},
	});
}

/**
 * Starts tesseract.js on the model and files of this origin. tesseract.js
 * rejects with the `message` of its Worker's error event, which is undefined
 * when a script or a model fails to load (a 404 on `worker.min.js`), so a
 * rejection is reported with where it was looking.
 */
export async function startTesseract(
	createWorker: (lang: string, oem: number, options: object) => Promise<unknown>,
	origin: string,
): Promise<TesseractLike> {
	try {
		return (await createWorker(UNDERLAY_LANG, 1, {
			...recognizerPaths(origin),
			gzip: false,
			cacheMethod: 'none',
			workerBlobURL: false,
		})) as TesseractLike;
	} catch (err) {
		throw new Error(`tesseract.js did not start from ${UNDERLAY_BASE} (${describeError(err)}); are ${UNDERLAY_WORKER}, ${UNDERLAY_CORE}, and ${UNDERLAY_LANG}.traineddata served there?`);
	}
}

/** The reader in the browser: tesseract.js, fetched only when the first row is read. */
export const recognizeRow = makeRecognizer(async () => startTesseract((await import('tesseract.js')).createWorker as never, location.origin));
