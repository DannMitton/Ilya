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
import { marksOnPage, tempoMarks, type SeatedMark, type TempoMark } from './tempo-marks';
import { agreedNumber, numberBeside } from './tempo-number';
import type { NumberRequest, RowPicture, TempoRequest, TempoResponse } from './tempo.worker';

/** One page's tempo marks, or null where it could not be read. */
export type ReadTempo = (image: Blob, musicXml: string, staves: readonly StaffBoxLike[]) => Promise<TempoMark[] | null>;

const ask = workerClient<TempoRequest, TempoResponse>('the tempo reader', () => new Worker(new URL('./tempo.worker.ts', import.meta.url), { type: 'module' }));

/** The published Italian model asks for a list of words that is not published with it, and says so in the console for each page. It is told to ask for none. */
const NO_OWN_WORDS = 'user_words_suffix \n';

/** tesseract also counts the specks above the letters of scattered print, as an error in the console. Its remarks go nowhere. */
const NO_REMARKS = { debug_file: '/dev/null' };

/** Starts the Italian reader. tesseract.js tells only `errorHandler` of a model that did not load. */
async function start(): Promise<TesseractLike> {
	const { createWorker } = await import('tesseract.js');
	return new Promise((resolve, reject) => {
		createWorker('ita', 1, { ...recognizerPaths(location.origin), cacheMethod: 'none', workerBlobURL: false, errorHandler: reject }, NO_OWN_WORDS).then((w) => resolve(w as unknown as TesseractLike), reject);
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
	await w.setParameters({ tessedit_pageseg_mode: ONE_LINE, user_defined_dpi: '200', ...NO_REMARKS });
	for (const row of rows) lines.push(...(await read(row.picture)).map((line) => line.map((word) => onPage(word, row))));
	await w.setParameters({ tessedit_pageseg_mode: SCATTERED });
	lines.push(...(await read(page)));
	return lines;
}

/** The figures' looks: as a line of print, and once as a single word. */
const LOOKS = [ONE_LINE, ONE_LINE, '8', ONE_LINE];

/** The metronome mark beside each heading. */
async function readNumbers(w: TesseractLike, headings: SeatedMark[], lines: readonly (readonly ReadWord[])[], request: Omit<NumberRequest, 'id' | 'headings'>): Promise<void> {
	const made = await ask({ ...request, headings: headings.map(({ x0, x1, y0, y1 }) => ({ x0, x1, y0, y1 })) });
	if (!('numbers' in made)) return;
	for (const [i, mark] of headings.entries()) {
		const found = made.numbers[i];
		if (!found || found === 'unplain') {
			if (found || lines.some((line) => numberBeside(line, mark, request.space))) mark.metronome = 'unread';
			continue;
		}
		const looks: string[] = [];
		for (const [k, picture] of found.looks.entries()) {
			await w.setParameters({ tessedit_pageseg_mode: LOOKS[k], tessedit_char_whitelist: '0123456789' });
			looks.push(wordLinesOf((await w.recognize(picture, {}, { blocks: true })).data.blocks).flat().map((word) => word.text).join(''));
		}
		const perMinute = agreedNumber(looks, found.count);
		mark.metronome = perMinute === null ? 'unread' : { note: found.note, perMinute };
	}
}

/** The pages wait for each other. */
let last: Promise<unknown> = Promise.resolve();

/**
 * One page's reading, after the one before it. The reader is started for the page and ended after it: a page is read in seconds and homr
 * takes far longer over the next, and on a phone the memory is homr's to use meanwhile.
 */
function inTurn<T>(read: (w: TesseractLike) => Promise<T>): Promise<T> {
	const reading = last.then(async () => {
		const w = await start();
		try {
			return await read(w);
		} finally {
			await w.terminate();
		}
	});
	last = reading.catch(() => {});
	return reading;
}

const said = (m: TempoMark['metronome']): string => (!m ? '' : m === 'unread' ? ', its number not read' : `, ${m.note.unit}${m.note.dots ? '.' : ''} = ${m.perMinute}`);

export const readTempoInWorker: ReadTempo = async (image, musicXml, staves) => {
	try {
		const made = await ask({ image, musicXml, staves: staves.map((s) => ({ ...s })) });
		if (!('places' in made) || !made.places) return [];
		const { places, page, rows, scale } = made;
		const t0 = performance.now();
		const marks = await inTurn(async (w) => {
			const lines = await readLines(w, page, rows);
			const seated = marksOnPage(lines, places);
			const headings = seated.filter((m) => m.kind === 'steady');
			if (headings.length) await readNumbers(w, headings, lines, { image, space: places.space, scale });
			return tempoMarks(seated, places, musicXml, scale);
		});
		console.info(`[omr] tempo: ${rows.length} rows lifted in ${Math.round(made.ms)} ms and read in ${Math.round(performance.now() - t0)} ms${marks.length ? `: ${marks.map((m) => `bar ${m.bar + 1} « ${m.text} » (${m.raw})${said(m.metronome)}`).join(', ')}` : ', no mark'}`);
		return marks;
	} catch (err) {
		console.info(`[omr] tempo: the page was not read (${describeError(err)})`);
		return null;
	}
};
