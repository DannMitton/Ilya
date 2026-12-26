/**
 * What a click on MELODY's page means for the Loupe: with the Loupe up it may send the Loupe away, and with the Loupe down it may
 * raise it on the note nearest the finger.
 *
 * `onLoupe` is the swipe's own answer to where the gesture began, read at `pointerdown`. A click's target cannot give it: a click
 * that changes the score, or the press that closes the Loupe, has redrawn the page by the time the click reaches the window, and
 * its target is then in no document.
 */
import { COARSE_TAP_SPACES, FINE_TAP_SPACES, nearestTarget, tapBand } from './loupe';

/** What stands over the page while the Loupe is up. The two overlays belong to the time and key signatures being changed there. */
const LOUPE_AND_ITS_OVERLAYS = '.loupe, .surface, [data-ts-overlay], [data-ks-overlay]';
/** What a press may land on that is not the page. A button may move the page, and so put a note under the finger. */
const NOT_THE_PAGE = '.loupe, .dock, .surface, .drawer, [data-transposition-ribbon], button, a';

const isOn = (e: MouseEvent, selector: string): boolean => !!(e.target as Element | null)?.closest?.(selector);

/**
 * A click on a sheet, outside the Loupe, sends it away (Dann 2026-08-27). The page asks this for a mouse only: on glass a stray tap
 * is easy to make, and no Undo restores a lost place.
 *
 * The sheets are found by their boxes. While the Loupe is up the page takes no pointer, so `elementFromPoint` never answers with one.
 */
export function clickLeavesLoupe(e: MouseEvent, onLoupe: boolean): boolean {
	if (onLoupe || isOn(e, LOUPE_AND_ITS_OVERLAYS)) return false;
	return [...document.querySelectorAll('.score-page')].some((sheet) => {
		const box = sheet.getBoundingClientRect();
		return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
	});
}

/**
 * The note or rest nearest a tap on the page, or null for a tap that means nothing. A tap needs no aim at a 7 px notehead, but it
 * must land within the staff's band (`tapBand`): a tap in the title or the margins does nothing.
 *
 * `x` and `y` are the finger's own point (`LoupeSwipe.tapPoint`). `elementFromPoint` asks what is topmost there, so a page under the
 * open drawer is not tapped.
 */
export function entryTapped(e: MouseEvent, onLoupe: boolean, [x, y]: readonly [number, number]): string | null {
	if (onLoupe || isOn(e, NOT_THE_PAGE)) return null;
	const sheet = document.elementFromPoint(x, y)?.closest('.score-page');
	if (!sheet) return null;
	// Read at each tap: a trackpad can be plugged into a tablet.
	const spaces = window.matchMedia?.('(pointer: coarse)').matches ? COARSE_TAP_SPACES : FINE_TAP_SPACES;
	const targets = [...sheet.querySelectorAll('[data-hit], [data-verse-hit]')].map((el) => {
		const box = el.getBoundingClientRect();
		return {
			// A later verse's copy of a note names its verse.
			id: el.getAttribute('data-hit') ?? el.getAttribute('data-verse-hit') ?? '',
			cx: box.left + box.width / 2,
			cy: box.top + box.height / 2,
			...tapBand(box.top, box.height, spaces),
		};
	});
	return nearestTarget(targets, x, y) || null;
}
