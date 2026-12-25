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
