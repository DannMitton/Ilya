/**
 * The tempo reader's Worker (N.178): one page in; its systems, its lifted rows as pictures, and the page itself, small, out. The reading is
 * the page thread's (`tempo-client.ts`), because tesseract.js makes a Worker of its own.
 */
import { firstChannel, type GreyPage } from '../grey-page';
import type { StaffBoxLike } from '../staff-geometry';
import { describeError } from '../words/underlay-reader';
import { BORDER, liftWords, TEMPO_PAGE, type LiftedRow } from './tempo-lift';
import { NUMBER_SPACE, numberShape, STRIP, type PrintedNote } from './tempo-number';
import { placesOnPage, type PagePlaces } from './tempo-systems';

/** Where a heading stands, on the small page: its metronome mark is looked for beside it. */
export interface Heading {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
}

/** The figures beside a heading, as pictures of one size and larger, and the note before them; `'unplain'` and null as `numberShape` says. */
export type NumberPictures = { note: PrintedNote; count: number; looks: Blob[] } | 'unplain' | null;

export interface PageRequest {
	id: number;
	image: Blob;
	musicXml: string;
	staves: StaffBoxLike[];
}

/** A lifted row as the reader is given it, and how its pixels go back to the small page's. */
export interface RowPicture {
	picture: Blob;
	x: number;
	y: number;
	/** How much larger the picture is than the page. */
	grown: number;
}

export interface NumberRequest {
	id: number;
	image: Blob;
	headings: Heading[];
	space: number;
	scale: number;
}
export type TempoRequest = PageRequest | NumberRequest;

export type TempoResponse =
	| { id: number; ok: true; numbers: NumberPictures[] }
	| { id: number; ok: true; page: Blob; rows: RowPicture[]; places: PagePlaces | null; scale: number; ms: number }
	| { id: number; ok: false; error: string };

/** A staff space is this many pixels in a row's picture, so its letters stand near the size the reader learnt; never grown more than threefold. */
const ROW_SPACE = 24;
const GROWN_MOST = 3;

const scope = self as unknown as { onmessage: ((e: MessageEvent<TempoRequest>) => void) | null; postMessage: (m: TempoResponse) => void };

function canvasOf(width: number, height: number): { canvas: OffscreenCanvas; ctx: OffscreenCanvasRenderingContext2D } {
	const canvas = new OffscreenCanvas(width, height);
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('no 2d context');
	ctx.fillStyle = '#fff';
	ctx.fillRect(0, 0, width, height);
	ctx.imageSmoothingQuality = 'high';
	return { canvas, ctx };
}

/** The page at the size this reader works on, as pixels and as a picture. A page no larger is taken as it is. */
async function smallPage(image: Blob, bitmap: ImageBitmap): Promise<{ grey: GreyPage; page: Blob; scale: number }> {
	const scale = Math.min(1, TEMPO_PAGE / Math.max(bitmap.width, bitmap.height));
	const width = Math.round(bitmap.width * scale);
	const height = Math.round(bitmap.height * scale);
	const { canvas, ctx } = canvasOf(width, height);
	ctx.drawImage(bitmap, 0, 0, width, height);
	return { grey: { width, height, data: firstChannel(ctx.getImageData(0, 0, width, height).data) }, page: scale === 1 ? image : await canvas.convertToBlob({ type: 'image/png' }), scale };
}

/** A row cut from the page at its full size, brought to the reader's size once, with every pixel that is not the row's left white. */
async function pictureOf(row: LiftedRow, bitmap: ImageBitmap, scale: number, space: number): Promise<RowPicture> {
	const grown = Math.min(GROWN_MOST, ROW_SPACE / space);
	const w = Math.round(row.width * grown);
	const h = Math.round(row.height * grown);
	const { canvas, ctx } = canvasOf(w + 2 * BORDER.x, h + 2 * BORDER.y);
	ctx.drawImage(bitmap, row.x / scale, row.y / scale, row.width / scale, row.height / scale, BORDER.x, BORDER.y, w, h);
	const picture = ctx.getImageData(BORDER.x, BORDER.y, w, h);
	for (let y = 0; y < h; y++) {
		const from = Math.min(row.height - 1, Math.floor(y / grown)) * row.width;
		for (let x = 0; x < w; x++) if (!row.mine[from + Math.min(row.width - 1, Math.floor(x / grown))]) picture.data.fill(255, (y * w + x) * 4, (y * w + x) * 4 + 4);
	}
	ctx.putImageData(picture, BORDER.x, BORDER.y);
	return { picture: await canvas.convertToBlob({ type: 'image/png' }), x: row.x, y: row.y, grown };
}

/** The figures are looked at in these sizes, one after another. */
const SIZES = [1, 1.6, 1.6, 2.2];
const ROUND_FIGURES = 20;

/** The metronome mark beside a heading, cut from the page at its full size. */
async function numberOf(h: Heading, bitmap: ImageBitmap, { space: sp, scale }: NumberRequest): Promise<NumberPictures> {
	const x = Math.max(0, h.x0);
	const y = Math.max(0, h.y0 - STRIP.above * sp);
	const w = Math.min(bitmap.width * scale, h.x1 + STRIP.long * sp) - x;
	const tall = Math.min(bitmap.height * scale, h.y1 + STRIP.below * sp) - y;
	const grown = NUMBER_SPACE / sp;
	const { canvas, ctx } = canvasOf(Math.max(1, Math.round(w * grown)), Math.max(1, Math.round(tall * grown)));
	ctx.drawImage(bitmap, x / scale, y / scale, w / scale, tall / scale, 0, 0, canvas.width, canvas.height);
	const strip = { width: canvas.width, height: canvas.height, data: firstChannel(ctx.getImageData(0, 0, canvas.width, canvas.height).data) };
	const shape = numberShape(strip);
	if (!shape || shape === 'unplain') return shape;
	const own = canvasOf(shape.width, shape.height);
	const picture = ctx.getImageData(shape.x, shape.y, shape.width, shape.height);
	shape.mine.forEach((is, at) => is || picture.data.fill(255, at * 4, at * 4 + 4));
	own.ctx.putImageData(picture, 0, 0);
	const looks = SIZES.map((size) => {
		const look = canvasOf(Math.round(shape.width * size) + 2 * ROUND_FIGURES, Math.round(shape.height * size) + 2 * ROUND_FIGURES);
		look.ctx.drawImage(own.canvas, ROUND_FIGURES, ROUND_FIGURES, shape.width * size, shape.height * size);
		return look.canvas.convertToBlob({ type: 'image/png' });
	});
	return { note: shape.note, count: shape.count, looks: await Promise.all(looks) };
}

scope.onmessage = async (e) => {
	const { id, image } = e.data;
	try {
		if ('headings' in e.data) {
			const bitmap = await createImageBitmap(image);
			const numbers: NumberPictures[] = [];
			for (const h of e.data.headings) numbers.push(await numberOf(h, bitmap, e.data));
			bitmap.close();
			scope.postMessage({ id, ok: true, numbers });
			return;
		}
		const { musicXml, staves } = e.data;
		const t0 = performance.now();
		const bitmap = await createImageBitmap(image);
		const { grey, page, scale } = await smallPage(image, bitmap);
		const places = placesOnPage(grey, musicXml, staves, scale);
		const rows = places ? await Promise.all(liftWords(grey, places).map((row) => pictureOf(row, bitmap, scale, places.space))) : [];
		bitmap.close();
		scope.postMessage({ id, ok: true, page, rows, places, scale, ms: performance.now() - t0 });
	} catch (err) {
		scope.postMessage({ id, ok: false, error: describeError(err) });
	}
};
