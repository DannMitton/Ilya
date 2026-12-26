/** One page of a stored scan as a picture, for the Loupe's aperture and the strip measure (`band-strip.ts`). */

/** Page `page` (1-based) of the stored scan, rendered as the read renders it (`reader/page-pdf.ts`, `reader/page-image.ts`). */
export async function renderScanPage(file: File, kind: 'image' | 'pdf', page: number): Promise<Blob> {
	if (kind === 'image') {
		const { toGreyscalePng } = await import('$lib/reader/page-image');
		return new Blob([await toGreyscalePng(file)], { type: 'image/png' });
	}
	const { rasterizePdf } = await import('$lib/reader/page-pdf');
	const pages = await rasterizePdf(file, page);
	return new Blob([pages[pages.length - 1]], { type: 'image/png' });
}

/** The size of a rendered page in its own pixels, for the Loupe's aperture; null where the browser cannot decode it. */
export async function measurePage(page: Blob): Promise<{ width: number; height: number } | null> {
	if (typeof createImageBitmap === 'undefined') return null;
	const bitmap = await createImageBitmap(page);
	try {
		return bitmap.width > 0 && bitmap.height > 0 ? { width: bitmap.width, height: bitmap.height } : null;
	} finally {
		bitmap.close();
	}
}
