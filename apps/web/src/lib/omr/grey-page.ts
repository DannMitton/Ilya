/**
 * A page image as greyscale pixels: what every reader of a scan looks at (N.204, entry 32).
 *
 * The app stores a page as greyscale already, so one colour channel holds it all.
 */

/** A greyscale page: one byte a pixel, row by row, 0 black and 255 white. */
export interface GreyPage {
	width: number;
	height: number;
	data: Uint8Array;
}

/** The first channel of `getImageData`'s pixels, one byte a pixel. */
export function firstChannel(rgba: Uint8ClampedArray): Uint8Array {
	const data = new Uint8Array(rgba.length / 4);
	for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4];
	return data;
}

/** The most frequent grey of a page or a strip of one: the first of the 256 bins at the top. */
export function paperTone(data: ArrayLike<number>): number {
	const bins = new Array<number>(256).fill(0);
	for (let i = 0; i < data.length; i++) bins[data[i]]++;
	let best = 0;
	for (let g = 1; g < 256; g++) if (bins[g] > bins[best]) best = g;
	return best;
}

/** The grey at `share` of the pixels, darkest first. */
export function toneAt(data: ArrayLike<number>, share: number): number {
	const bins = new Array<number>(256).fill(0);
	for (let i = 0; i < data.length; i++) bins[data[i]]++;
	return toneOfBins(bins, data.length, share);
}

/** The grey at `share` of the `count` pixels already sorted into 256 bins, darkest first. */
export function toneOfBins(bins: readonly number[], count: number, share: number): number {
	const target = Math.max(1, Math.ceil(share * count));
	let n = 0;
	for (let g = 0; g < 256; g++) {
		n += bins[g];
		if (n >= target) return g;
	}
	return 255;
}

/** The page image, decoded. Browser and Worker only: it draws on an `OffscreenCanvas`. */
export async function decodeGreyPage(image: Blob): Promise<GreyPage> {
	const bitmap = await createImageBitmap(image);
	const { width, height } = bitmap;
	const ctx = new OffscreenCanvas(width, height).getContext('2d');
	if (!ctx) throw new Error('no 2d context');
	ctx.drawImage(bitmap, 0, 0);
	bitmap.close();
	return { width, height, data: firstChannel(ctx.getImageData(0, 0, width, height).data) };
}
