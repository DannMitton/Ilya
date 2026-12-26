/**
 * page-image — turning a singer's photograph into the ink the reader reads.
 *
 * N.59, Ruling E, reconciling the reader's working point with the ratified
 * retention ruling. The retention rule stores a picture "as its ink, in
 * greyscale at no less than the reader's working resolution with margin", and
 * NEVER binarised: turning grey into black and white is the extractor's own
 * first derivation, and doing it early and permanently destroys what a better
 * reader would need. Its precedent is the Xerox JBIG2 substitution incident.
 *
 * So there is ONE conversion here, greyscale, and it is the same bytes that are
 * read and stored. A re-read of a restored page therefore reproduces the first
 * read exactly, which is what makes step 7's restore honest rather than
 * approximate.
 *
 * The reader's own binarisation threshold (`img < 128`, `reader.py`) still
 * happens, but it happens inside the reader on every run, on the grey it was
 * given. Nothing persisted is ever binary.
 */

import { messageOf } from '../error-message';
import { isHeifImage } from './heif-brand';
import type { HeicRgba } from './heic-decode';
import { detectPageOrientation, type PageOrientation } from './page-orientation';

/** Thrown where the browser cannot decode the picture at all. */
export class ImageUndecodableError extends Error {
	readonly code = 'IMAGE_UNDECODABLE';
}

/** The file name without its extension, `page` where nothing is left. */
const stemOf = (file: File): string => file.name.replace(/\.[^.]+$/, '') || 'page';

/**
 * Decode a picture and re-encode it as a GREYSCALE PNG.
 *
 * HEIC, named: Chromium and Firefox do not decode it, so `createImageBitmap`
 * rejects. Row 113: when the bytes sniff as HEIF, the picture is decoded in
 * WebAssembly instead (`heic-decode.ts`, loaded only here, only then) and
 * drawn to the same canvas, so everything after the decode is the one path.
 * A browser that decodes HEIC itself (Safari may) never reaches the fallback;
 * whether iOS hands the page a HEIC or a JPEG is NOT ESTABLISHED. A picture the
 * fallback cannot decode either is the same `ImageUndecodableError` as before.
 *
 * PNG is chosen over JPEG deliberately: a photographed page is about to be read
 * for hairline staff rules and notehead geometry, and JPEG ringing around
 * high-contrast edges is exactly the artefact that would corrupt that. The
 * weight cost is real and is the retention ruling's own trade.
 */
export async function toGreyscalePng(file: File): Promise<ArrayBuffer> {
	let ink = inkOf.get(file);
	if (!ink) {
		ink = drawGreyscalePng(file);
		inkOf.set(file, ink);
		ink.catch(() => inkOf.delete(file));
	}
	return (await ink).slice(0);
}

/**
 * One decode per picture. The score routes each ask for the ink of the same File
 * (the staff check, the reader, the poem route), and a decode draws a phone's
 * 12-megapixel photograph whole, or costs seconds for a HEIC, so the ink (a few
 * megabytes of PNG) is kept for as long as the File is. In memory only, keyed by
 * the File object, never written anywhere. Each caller gets a copy, because a
 * caller may transfer its buffer to a Worker and detach it.
 */
const inkOf = new WeakMap<File, Promise<ArrayBuffer>>();

async function drawGreyscalePng(file: File): Promise<ArrayBuffer> {
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file);
	} catch (err) {
		return heifToGreyscalePng(file, err);
	}
	try {
		const { canvas, ctx } = pageCanvas(bitmap, bitmap.width, bitmap.height);
		bitmap.close();
		return uprightGreyscalePng(canvas, ctx);
	} finally {
		bitmap.close();
	}
}

/**
 * The longest side a photograph's ink is given, in pixels (desk ask 2026-12-21). A phone
 * photograph is 12 megapixels (4032 x 3024), and the page held it whole several times over (the
 * decode, the canvas, its pixels, the PNG): the desk measured about 1.3 GB before the reader's
 * models arrived and 2.2 GB at the peak, and iPhone Safari reloads a tab that large. The reader
 * works at 1,920 pixels wide whatever it is given (homr's `RESIZE_TARGET_WIDTH`). PDFs are not
 * capped: they keep Ruling E's 400 dpi (`page-pdf.ts`; Dann, 2026-12-21 03:10 UTC).
 */
export const INK_LONG_SIDE = 2400;

/**
 * A canvas holding the picture at no more than `INK_LONG_SIDE` on its long side, scaled down
 * with the browser's best smoothing where it is larger, drawn as it is where it is not.
 */
function pageCanvas(
	source: CanvasImageSource,
	width: number,
	height: number
): { canvas: OffscreenCanvas; ctx: OffscreenCanvasRenderingContext2D } {
	const scale = Math.min(1, INK_LONG_SIDE / Math.max(width, height));
	const w = Math.max(1, Math.round(width * scale));
	const h = Math.max(1, Math.round(height * scale));
	const canvas = new OffscreenCanvas(w, h);
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new ImageUndecodableError('no 2d context for the page canvas');
	// Paper first: a picture with a transparent background would otherwise turn black when its alpha is dropped.
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, w, h);
	if (scale < 1) {
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(source, 0, 0, w, h);
	} else {
		ctx.drawImage(source, 0, 0);
	}
	return { canvas, ctx };
}

/** The fallback for a picture the browser would not decode: HEIF only, else the original refusal. */
async function heifToGreyscalePng(file: File, cause: unknown): Promise<ArrayBuffer> {
	if (!isHeifImage(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
		throw new ImageUndecodableError(messageOf(cause));
	}
	return decodeHeifToGreyscalePng(file);
}

async function decodeHeifToGreyscalePng(file: File): Promise<ArrayBuffer> {
	let rgba: HeicRgba;
	try {
		const { decodeHeic } = await import('./heic-decode');
		rgba = await decodeHeic(new Uint8Array(await file.arrayBuffer()));
	} catch (err) {
		throw new ImageUndecodableError(messageOf(err));
	}
	// The decode is drawn whole once, then capped: the whole copy is dropped as soon as the capped one is made.
	const whole = new OffscreenCanvas(rgba.width, rgba.height);
	const wholeCtx = whole.getContext('2d');
	if (!wholeCtx) throw new ImageUndecodableError('no 2d context for the page canvas');
	wholeCtx.putImageData(new ImageData(rgba.data, rgba.width, rgba.height), 0, 0);
	const { canvas, ctx } = pageCanvas(whole, rgba.width, rgba.height);
	whole.width = whole.height = 0;
	return uprightGreyscalePng(canvas, ctx);
}

/**
 * The ink as a PNG file named for the picture it came from. The poem route
 * hands this to the OCR in place of the original, so tesseract reads the
 * greyscale the score routes read and never has to decode a HEIC, a JPEG, or a
 * PNG of its own.
 */
export function inkPng(source: File, ink: ArrayBuffer): File {
	return new File([ink], `${stemOf(source)}.png`, { type: 'image/png' });
}

/**
 * Flatten whatever has been drawn on a canvas to greyscale, in place, and
 * encode it as a PNG. Shared by the photograph path above and the PDF
 * rasterizer, so both produce the SAME kind of ink and the reader cannot tell
 * them apart. Exported for that reason and no other.
 */
export async function greyscaleCanvasToPng(
	canvas: OffscreenCanvas,
	ctx: OffscreenCanvasRenderingContext2D
): Promise<ArrayBuffer> {
	flattenToGrey(canvas, ctx);
	return encodePng(canvas);
}

/**
 * A PHOTOGRAPH's ink: flattened to grey as `greyscaleCanvasToPng` does, then
 * set upright from its staff lines (`page-orientation.ts`) before it
 * is encoded. A phone held flat over a book writes the wrong orientation, or
 * none, and the reader cannot read a page lying on its side, or upside down.
 * Only whole quarter turns are made: levelling a small tilt as well lost 9 of
 * the desk's 48 test photos that read with the turns alone (desk, iMac,
 * 2026-12-21), so the tilt is left to the reader, which levels each staff.
 *
 * The turn is part of the ink, so every caller of `toGreyscalePng` (the read,
 * the band strip cut from the stored scan, the poem route) sees the same turned
 * page, and the page is only ever turned from its own pixels: the same photo
 * turns the same way every time. A PDF page that is a picture and nothing else
 * is turned too (`page-pdf.ts`), after pdf.js has applied the page's own
 * rotation. `isMusic`: a page of which it is false is left as it came.
 */
async function uprightGreyscalePng(
	canvas: OffscreenCanvas,
	ctx: OffscreenCanvasRenderingContext2D,
	isMusic: (page: PageOrientation) => boolean = () => true
): Promise<ArrayBuffer> {
	return encodePng(uprightSheet(canvas, ctx, isMusic));
}

/** The canvas flattened to grey and set upright: the same canvas where the page already stands, a new one where it was turned, and then the old one is given back. */
export function uprightSheet(canvas: OffscreenCanvas, ctx: OffscreenCanvasRenderingContext2D, isMusic: (page: PageOrientation) => boolean): OffscreenCanvas {
	const turn = orientationOf(canvas, flattenToGrey(canvas, ctx));
	return turn.quarterTurns === 0 || !isMusic(turn) ? canvas : turned(canvas, turn.quarterTurns);
}

/**
 * Which way up the page is, judged at the size a photograph has. A PDF page is drawn larger, and its staff lines, averaged down from there,
 * were too faint to count on a page that bends (IMG_6465 in a PDF: no staff found of the 9 found in the photograph).
 */
function orientationOf(canvas: OffscreenCanvas, image: ImageData): PageOrientation {
	if (Math.max(canvas.width, canvas.height) <= INK_LONG_SIDE) return detectPageOrientation(image.data, canvas.width, canvas.height);
	const small = pageCanvas(canvas, canvas.width, canvas.height);
	const { width, height } = small.canvas;
	return detectPageOrientation(small.ctx.getImageData(0, 0, width, height).data, width, height);
}

/**
 * The page drawn on a new canvas, turned clockwise by `quarterTurns` quarters.
 * A whole quarter turn moves pixels without resampling them.
 */
function turned(source: OffscreenCanvas, quarterTurns: PageOrientation['quarterTurns']): OffscreenCanvas {
	const sideways = quarterTurns % 2 === 1;
	const out = new OffscreenCanvas(sideways ? source.height : source.width, sideways ? source.width : source.height);
	const ctx = out.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new ImageUndecodableError('no 2d context for the turned page canvas');
	ctx.translate(out.width / 2, out.height / 2);
	ctx.rotate((quarterTurns * Math.PI) / 2);
	ctx.drawImage(source, -source.width / 2, -source.height / 2);
	source.width = source.height = 0;
	return out;
}

function flattenToGrey(canvas: OffscreenCanvas, ctx: OffscreenCanvasRenderingContext2D): ImageData {
	const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
	const px = image.data;
	for (let i = 0; i < px.length; i += 4) {
		// Rec. 601 luma, the same weighting OpenCV's own COLOR_BGR2GRAY uses, so
		// the grey the reader sees here matches the grey it sees when a harness
		// fixture is read from disk.
		const y = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
		px[i] = px[i + 1] = px[i + 2] = y;
		px[i + 3] = 255;
	}
	ctx.putImageData(image, 0, 0);
	return image;
}

export async function encodePng(canvas: OffscreenCanvas): Promise<ArrayBuffer> {
	const blob = await canvas.convertToBlob({ type: 'image/png' });
	return blob.arrayBuffer();
}
