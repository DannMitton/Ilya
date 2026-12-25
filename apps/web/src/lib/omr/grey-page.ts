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

/** The page image, decoded. Browser and Worker only: it draws on an `OffscreenCanvas`. */
export async function decodeGreyPage(image: Blob): Promise<GreyPage> {
	const bitmap = await createImageBitmap(image);
	const { width, height } = bitmap;
	const ctx = new OffscreenCanvas(width, height).getContext('2d');
	if (!ctx) throw new Error('no 2d context');
	ctx.drawImage(bitmap, 0, 0);
	bitmap.close();
	const rgba = ctx.getImageData(0, 0, width, height).data;
	const data = new Uint8Array(width * height);
	for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4];
	return { width, height, data };
}
