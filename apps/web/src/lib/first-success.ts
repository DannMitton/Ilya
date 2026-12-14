/**
 * THE FIRST SUCCESS (phone fixes, lane 148, fix 3; Dann 2026-12-14). The install banner waits until the singer has
 * seen Ilya work once: the first time TEXT shows lines or a score is read. The moment is stored, so the banner never
 * waits again on this device, and a returning singer who already has songs counts as past it.
 *
 * Plain TypeScript, as `install-decline.ts` is: the component and the page read and write storage; this file rules.
 */

/** The stored key: the ISO time of the first success. Its presence is what counts. */
export const FIRST_SUCCESS_KEY = 'ilya:firstSuccessAt';

/** Has this device seen a first success? A stored value of any kind counts; a library with songs counts too. */
export function pastFirstSuccess(stored: string | null, songCount: number): boolean {
	return stored !== null || songCount > 0;
}

/** Record the first success once. Storage that throws (private browsing) records nothing and the banner simply waits. */
export function recordFirstSuccess(store: Pick<Storage, 'getItem' | 'setItem'>, now: Date): void {
	try {
		if (store.getItem(FIRST_SUCCESS_KEY) === null) store.setItem(FIRST_SUCCESS_KEY, now.toISOString());
	} catch {
		// localStorage unavailable
	}
}

/** The banner's accessible name: its heading with the markup taken out (the italic stays on screen only). */
export const plainLabel = (html: string): string => html.replace(/<[^>]+>/g, '');
