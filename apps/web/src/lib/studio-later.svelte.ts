/**
 * Fetches `studio-parts.ts` after the first page, so that the first page comes sooner. The service worker keeps it for use offline with the rest
 * of the app's scripts (`stamp-sw.mjs`, `shell`).
 */
type Parts = typeof import('./studio-parts');

class StudioLater {
	parts = $state.raw<Parts | null>(null);
	failed = $state(false);
	#loading = false;

	/** Safe to call at any time. After a failure, the next call tries again. */
	load(): void {
		if (this.parts || this.#loading) return;
		this.#loading = true;
		this.failed = false;
		import('./studio-parts')
			.then((parts) => (this.parts = parts))
			.catch(() => (this.failed = true))
			.finally(() => (this.#loading = false));
	}
}
export const studioLater = new StudioLater();
