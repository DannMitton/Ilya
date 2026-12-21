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
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file);
	} catch (err) {
		return heifToGreyscalePng(file, err);
	}
	try {
		const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
		const ctx = canvas.getContext('2d', { willReadFrequently: true });
		if (!ctx) throw new ImageUndecodableError('no 2d context for the page canvas');
		ctx.drawImage(bitmap, 0, 0);
		return uprightGreyscalePng(canvas, ctx);
	} finally {
		bitmap.close();
	}
}

const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

/**
 * One decode per picture. The score routes each ask for the ink of the same File
 * (the reader, the clef and key probe, the poem route), and a HEIC costs seconds
 * to decode, so the fallback's ink is kept for as long as the File is. In memory
 * only, keyed by the File object, never written anywhere. Each caller gets a copy,
 * because a caller may transfer its buffer to a Worker and detach it.
 */
const heifInk = new WeakMap<File, Promise<ArrayBuffer>>();

/** The fallback for a picture the browser would not decode: HEIF only, else the original refusal. */
async function heifToGreyscalePng(file: File, cause: unknown): Promise<ArrayBuffer> {
	if (!isHeifImage(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
		throw new ImageUndecodableError(messageOf(cause));
	}
	let ink = heifInk.get(file);
	if (!ink) {
		ink = decodeHeifToGreyscalePng(file);
		heifInk.set(file, ink);
		ink.catch(() => heifInk.delete(file));
	}
	return (await ink).slice(0);
}

async function decodeHeifToGreyscalePng(file: File): Promise<ArrayBuffer> {
	let rgba: HeicRgba;
	try {
		const { decodeHeic } = await import('./heic-decode');
		rgba = await decodeHeic(new Uint8Array(await file.arrayBuffer()));
	} catch (err) {
		throw new ImageUndecodableError(messageOf(err));
	}
	const canvas = new OffscreenCanvas(rgba.width, rgba.height);
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new ImageUndecodableError('no 2d context for the page canvas');
	ctx.putImageData(new ImageData(rgba.data, rgba.width, rgba.height), 0, 0);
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
 * set upright from its staff lines (lane 176, `page-orientation.ts`) before it
 * is encoded. A phone held flat over a book writes the wrong orientation, or
 * none, and the reader cannot read a page lying on its side.
 *
 * The turn is part of the ink, so every caller of `toGreyscalePng` (the read,
 * the band strip cut from the stored scan, the poem route) sees the same turned
 * page, and the page is only ever turned from its own pixels: the same photo
 * turns the same way every time. PDFs are not turned: a PDF page carries its
 * own rotation, which pdf.js applies.
 */
async function uprightGreyscalePng(
	canvas: OffscreenCanvas,
	ctx: OffscreenCanvasRenderingContext2D
): Promise<ArrayBuffer> {
	const image = flattenToGrey(canvas, ctx);
	const turn = detectPageOrientation(image.data, canvas.width, canvas.height);
	if (turn.quarterTurns === 0 && turn.deskewDegrees === 0) return encodePng(canvas);
	return encodePng(turned(canvas, turn));
}

/**
 * The page drawn on a new canvas, turned clockwise by `quarterTurns` quarters
 * and then anticlockwise by `deskewDegrees`. The canvas grows to hold the whole
 * turned page, and the corners a tilt uncovers are white paper. A turn of whole
 * quarters moves pixels without resampling them; a tilt resamples, which is why
 * a small one is left alone (`DESKEW_MIN_DEGREES`).
 */
function turned(source: OffscreenCanvas, { quarterTurns, deskewDegrees }: PageOrientation): OffscreenCanvas {
	const radians = (quarterTurns * Math.PI) / 2 - (deskewDegrees * Math.PI) / 180;
	const cos = Math.abs(Math.cos(radians));
	const sin = Math.abs(Math.sin(radians));
	// Rounded, so a quarter turn's sine of 6e-17 cannot add a column.
	const width = Math.round(source.width * cos + source.height * sin);
	const height = Math.round(source.width * sin + source.height * cos);
	const out = new OffscreenCanvas(width, height);
	const ctx = out.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new ImageUndecodableError('no 2d context for the turned page canvas');
	ctx.fillStyle = '#fff';
	ctx.fillRect(0, 0, width, height);
	ctx.translate(width / 2, height / 2);
	ctx.rotate(radians);
	ctx.drawImage(source, -source.width / 2, -source.height / 2);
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

async function encodePng(canvas: OffscreenCanvas): Promise<ArrayBuffer> {
	const blob = await canvas.convertToBlob({ type: 'image/png' });
	return blob.arrayBuffer();
}
