/**
 * Where a PDF goes: to the score reader or to the poem route. Scans often open with a cover, which has no staves, so the search goes page by page from the
 * first to the first with staves, and looks at `COVER_SEARCH_PAGES` at most. Staves on any of them send the whole PDF to the reader, which drops
 * the pages with no music.
 *
 * The render stops at the first page with staves. A later page that cannot be drawn ends the search and does not fail the drop.
 */

/** How many pages the search looks at, from the first. DESK DEFAULT. */
export const COVER_SEARCH_PAGES = 4;

/** A page as it is shown to the search: the ink as a PNG, and its pixels, read only when asked for. */
type Pixels = () => ImageData;

export interface StavedSearch {
	/** Page 1's ink, which the poem route takes if no page has staves. */
	ink: ArrayBuffer;
	/** The 1-based page that has staves, or null when none of the pages searched did. */
	stavedPage: number | null;
}

/** The pages a render yields to a `stop` callback; `rasterizePdf`'s shape. */
export type Rasterize = (
	limit: number,
	stop: (ink: ArrayBuffer, page: number, pixels: Pixels) => Promise<boolean>
) => Promise<ArrayBuffer[]>;

/**
 * The pure core. `rasterize` renders pages in order up to `limit`, showing each
 * to `stop`; `has` answers "does this page show staves". Throws only if page 1
 * itself cannot be rendered or there is no page at all (`undefined` from the
 * caller's perspective: the caller names that failure).
 */
export async function searchForStaves(
	rasterize: Rasterize,
	has: (pixels: Pixels) => boolean,
	limit: number = COVER_SEARCH_PAGES
): Promise<StavedSearch | null> {
	let first: ArrayBuffer | null = null;
	let stavedPage: number | null = null;
	try {
		const pages = await rasterize(limit, async (ink, n, pixels) => {
			if (n === 1) first = ink;
			if (has(pixels)) {
				stavedPage = n;
				return true;
			}
			return false;
		});
		first ??= pages[0] ?? null;
	} catch (err) {
		// Page 1 in hand and no staves yet: a later page's failure ends the search, not the drop.
		if (first === null) throw err;
	}
	return first === null ? null : { ink: first, stavedPage };
}

/**
 * A PDF with no text of its own goes to the reader, whatever the staff check says. That check is a light one, and refuses worn and skewed scans that
 * the reader reads. Such a PDF cannot be a typed poem, and a scanned poem comes back from the reader as `not_music`.
 *
 * "Text of its own" is at least `MIN_TEXT_LETTERS` letters. 20 is a choice: a typed stanza has well over 100, and a scan's watermark may have a few.
 */
export const MIN_TEXT_LETTERS = 20;

export const lettersIn = (text: string): number => (text.match(/\p{L}/gu) ?? []).length;

/** Where a PDF goes. `stavesFound` is what the poem route is told if the reader finds no music. */
export type PdfRoute = { to: 'reader'; stavesFound: boolean } | { to: 'poem' };

/** The three branches. Pure. `text` is null when the layer could not be read: then it is treated as a typed PDF (the poem route, as before). */
export function decidePdfRoute(stavedPage: number | null, text: string | null): PdfRoute {
	if (stavedPage !== null) return { to: 'reader', stavesFound: true };
	if (text !== null && lettersIn(text) < MIN_TEXT_LETTERS) return { to: 'reader', stavesFound: false };
	return { to: 'poem' };
}

export interface PdfIntake {
	ink: ArrayBuffer;
	route: PdfRoute;
}

/** The search and the decision on a real PDF. Null when the PDF has no pages. */
export async function routePdf(file: File): Promise<PdfIntake | null> {
	const [{ rasterizePdf, extractPdfText }, { showsStaves }] = await Promise.all([import('$lib/reader/page-pdf'), import('$lib/reader/staff-detect')]);
	const found = await searchForStaves((limit, stop) => rasterizePdf(file, limit, stop), (pixels) => showsStaves(pixels()));
	if (!found) return null;
	let text: string | null = null;
	if (found.stavedPage === null) {
		try {
			text = await extractPdfText(file);
		} catch {
			text = null;
		}
	}
	return { ink: found.ink, route: decidePdfRoute(found.stavedPage, text) };
}
