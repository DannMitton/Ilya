/**
 * What Ilya says when a part of it is not on the device.
 *
 * The service worker keeps every part after the first visit (`static/sw.js`), so
 * this is for the singer who goes offline before that has finished, and for the
 * score reader, whose models are downloaded with the first scan.
 */

/** How Chrome, Firefox, and Safari word a script, style, or file that could not be fetched. */
const NOT_FETCHED = /dynamically imported module|importing a module script failed|unable to preload css|failed to fetch|networkerror|load failed/i;

/** True where this failure is a part that did not arrive, not a file Ilya cannot read. The readers' own errors keep the browser's message. */
export function partMissing(err: unknown): boolean {
	return NOT_FETCHED.test(err instanceof Error ? err.message : String(err));
}

/** The browser says there is no connection. False proves nothing: a connected device can still reach no host. */
export const isOffline = (): boolean => typeof navigator !== 'undefined' && navigator.onLine === false;

/** pdf.js's worker, and the picture decoders and character tables it fetches (`page-pdf.ts`). */
const PDF_READER = /^\/pdfjs-wasm\/.*\.(wasm|js)$|^\/pdfjs-cmaps\/|\/workers\/pdf-worker-/;

/**
 * True where a PDF failed because Ilya's PDF reader is not all here, offline before the worker has kept it. The failure cannot say so: a
 * browser gives no reason for a worker that did not load, and pdf.js reports a missing decoder as a bad picture. No list: nothing is kept.
 */
export async function pdfReaderMissing(): Promise<boolean> {
	if (!isOffline()) return false;
	try {
		const list = await caches.match('/offline-files.json');
		if (!list) return true;
		const urls = Object.keys(((await list.json()) as { files: Record<string, string> }).files).filter((url) => PDF_READER.test(url));
		return !(await Promise.all(urls.map((url) => caches.match(url)))).every(Boolean);
	} catch {
		return false;
	}
}
