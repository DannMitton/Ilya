/**
 * How long a declined install prompt stays declined (Dann, 2026-09-01). It is
 * stored for good and not for the tab: Dann was asked ten times in one hour
 * when "Not now" lasted one page view.
 *
 * Plain TypeScript, so that a test can reach the rule. Nothing here touches
 * `localStorage`; the component reads and writes, and this file only rules on
 * what it read.
 */

/**
 * The stored key. `ilya:` prefixed, following the tree's own convention for
 * a saved preference.
 */
export const DECLINE_KEY = 'ilya:installDeclinedAt';

/**
 * The `sessionStorage` key the iOS path used before this item. Dead, and
 * removed on first run so no device carries it forward.
 */
export const DEAD_IOS_KEY = 'ilya-ios-hint-shown';

/**
 * DESK DEFAULT, 2026-09-02, Dann's to wave off: a decline lasts thirty days.
 * After that Ilya may ask once more, and a second "Not now" starts a new
 * thirty.
 */
export const DECLINE_DAYS = 30;

const DECLINE_MS = DECLINE_DAYS * 24 * 60 * 60 * 1000;

/**
 * Is a stored decline still in force?
 *
 * `stored` is whatever came out of storage, so it is `null` when nothing was
 * written and an arbitrary string when something else wrote there. Anything
 * that does not parse as a date is not a decline, and the banner may rise.
 *
 * The boundary is exclusive: at exactly `DECLINE_DAYS` the decline has run
 * out. That is the only reading under which "a decline lasts thirty days"
 * means thirty and not thirty-plus-a-tick.
 *
 * A timestamp in the future reads as fresh. It can only ever hold the banner
 * down, never raise one early, and a device with a fast clock is not a reason
 * to start asking again.
 */
export function declineIsFresh(stored: string | null, now: Date): boolean {
	if (stored === null) return false;

	const declinedAt = new Date(stored).getTime();
	if (Number.isNaN(declinedAt)) return false;

	return now.getTime() - declinedAt < DECLINE_MS;
}
