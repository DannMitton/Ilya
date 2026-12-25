/**
 * locks.ts: Web Locks, for questions between tabs (lane 204).
 *
 * A lock is let go by the browser when its page goes away, so "is this song open
 * somewhere?" and "is that tab still here?" have true answers with nothing to clean up.
 */

/** Hold a lock until the function returned is called or the page goes. Null: not granted in time, or no Web Locks. */
export function holdLock(name: string, mode: LockMode, waitMs?: number): Promise<(() => void) | null> {
	const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
	if (!locks) return Promise.resolve(null);
	return new Promise((resolve) => {
		const giveUp = new AbortController();
		const timer = waitMs === undefined ? undefined : setTimeout(() => giveUp.abort(), waitMs);
		locks
			.request(name, { mode, signal: giveUp.signal }, () => {
				clearTimeout(timer);
				return new Promise<void>((release) => resolve(release));
			})
			.catch(() => resolve(null));
	});
}

/** Long enough for a page being reloaded to let go of its locks, and short at boot. */
export const LOCK_WAIT_MS = 500;

/** Every tab with a song open shares its lock. A tab that would change the song from outside needs it alone. */
export const songLock = (id: string): string => `ilya-song:${id}`;
