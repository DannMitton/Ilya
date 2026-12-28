/**
 * Reads the tempo marks of one page (N.178): the Worker lifts the words (`tempo.worker.ts`), tesseract.js reads them, and the closed list
 * and homr's systems say which are tempos and where they belong (`tempo-marks.ts`).
 *
 * THE MODEL IS TESSERACT'S ITALIAN, as published (`4.0.0_best_int/ita.traineddata.gz` of `@tesseract.js-data/ita` 1.0.0, 1.7 MB), beside the
 * Russian one that reads the sung words: nearly every score marks its tempo in Italian, and the Russian model writes « rit. » in Cyrillic.
 * It is served from Ilya's own origin, as every model is (`copy-underlay-model.mjs`).
 *
 * `homr-reader.ts` imports this file with a dynamic `import()`. Never rejects: a page that cannot be read has no marks, one console line
 * says why, and the song is as it was before this reader existed.
 */
import type { StaffBoxLike } from '../staff-geometry';
import { workerClient } from '../worker-client';
import { describeError } from '../words/underlay-reader';
import { recognizerPaths, wordLinesOf, type TesseractLike } from '../words/underlay-recognize';
import type { WordBox } from '../words/underlay-page';
import { BORDER } from './tempo-lift';
import type { ReadWord } from './tempo-list';
import { tempoMarks, type TempoMark } from './tempo-marks';
import type { RowPicture, TempoRequest, TempoResponse } from './tempo.worker';

/** One page's tempo marks, or null where it could not be read. */
export type ReadTempo = (image: Blob, musicXml: string, staves: readonly StaffBoxLike[]) => Promise<TempoMark[] | null>;

const ask = workerClient<TempoRequest, TempoResponse>('the tempo reader', () => new Worker(new URL('./tempo.worker.ts', import.meta.url), { type: 'module' }));

/** Starts the Italian reader. tesseract.js tells only `errorHandler` of a model that did not load. */
async function start(): Promise<TesseractLike> {
	const { createWorker } = await import('tesseract.js');
	return new Promise((resolve, reject) => {
		createWorker('ita', 1, { ...recognizerPaths(location.origin), cacheMethod: 'none', workerBlobURL: false, errorHandler: reject }).then((w) => resolve(w as unknown as TesseractLike), reject);
	});
}

/** One line of print, and print scattered over a page. */
const ONE_LINE = '7';
const SCATTERED = '11';

const sure = (w: WordBox): ReadWord => ({ text: w.text, conf: w.conf ?? 0, x0: w.x0, y0: w.y0, x1: w.x1, y1: w.y1 });
/** A word of a row's picture, back on the page. */
const onPage = (w: ReadWord, row: RowPicture): ReadWord => ({
	...w,
	x0: row.x + (w.x0 - BORDER.x) / row.grown,
	x1: row.x + (w.x1 - BORDER.x) / row.grown,
	y0: row.y + (w.y0 - BORDER.y) / row.grown,
	y1: row.y + (w.y1 - BORDER.y) / row.grown,
});

async function readLines(w: TesseractLike, page: Blob, rows: readonly RowPicture[]): Promise<ReadWord[][]> {
	const read = async (image: Blob) => wordLinesOf((await w.recognize(image, {}, { blocks: true })).data.blocks).map((line) => line.map(sure));
	const lines: ReadWord[][] = [];
	await w.setParameters({ tessedit_pageseg_mode: ONE_LINE, user_defined_dpi: '200' });
	for (const row of rows) lines.push(...(await read(row.picture)).map((line) => line.map((word) => onPage(word, row))));
	await w.setParameters({ tessedit_pageseg_mode: SCATTERED });
	lines.push(...(await read(page)));
	return lines;
}

/** The pages wait for each other. */
let last: Promise<unknown> = Promise.resolve();

/**
 * One page's reading, after the one before it. The reader is started for the page and ended after it: a page is read in seconds and homr
 * takes far longer over the next, and on a phone the memory is homr's to use meanwhile.
 */
function inTurn(page: Blob, rows: readonly RowPicture[]): Promise<ReadWord[][]> {
	const reading = last.then(async () => {
		const w = await start();
		try {
			return await readLines(w, page, rows);
		} finally {
			await w.terminate();
		}
	});
	last = reading.catch(() => {});
	return reading;
}

export const readTempoInWorker: ReadTempo = async (image, musicXml, staves) => {
	try {
		const made = await ask({ image, musicXml, staves: staves.map((s) => ({ ...s })) });
		const { places } = made;
		if (!places) return [];
		const t0 = performance.now();
		const marks = tempoMarks(await inTurn(made.page, made.rows), places, musicXml, made.scale);
		console.info(`[omr] tempo: ${made.rows.length} rows lifted in ${Math.round(made.ms)} ms and read in ${Math.round(performance.now() - t0)} ms${marks.length ? `: ${marks.map((m) => `bar ${m.bar + 1} « ${m.text} » (${m.raw})`).join(', ')}` : ', no mark'}`);
		return marks;
	} catch (err) {
		console.info(`[omr] tempo: the page was not read (${describeError(err)})`);
		return null;
	}
};
