/**
 * The tempo reader's Worker (N.178): one page in; its systems, its lifted rows as pictures, and the page itself, small, out. The reading is
 * the page thread's (`tempo-client.ts`), because tesseract.js makes a Worker of its own.
 */
import { firstChannel, type GreyPage } from '../grey-page';
import type { StaffBoxLike } from '../staff-geometry';
import { describeError } from '../words/underlay-reader';
import { BORDER, liftWords, TEMPO_PAGE, type LiftedRow } from './tempo-lift';
import { placesOnPage, type PagePlaces } from './tempo-systems';

export interface TempoRequest {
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

export type TempoResponse =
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

scope.onmessage = async (e) => {
	const { id, image, musicXml, staves } = e.data;
	try {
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
