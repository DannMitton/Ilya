/**
 * How the desk shares a window between CONTROLS and the page, and where the phone's layout begins (Dann 2026-12-22: "I want them both").
 * Both are full size from a sum of three widths, 1400. Below it the room comes from the margins first, then from CONTROLS, and only then from
 * the page, which `PageFit` scales. Below 1024 the layout is the phone's.
 *
 * - `DRAWER_WIDTH` 520 is the drawer's ruled width (the page's `drawerWidth`, which widens only for the word card).
 * - `SHEET_WIDTH` 816 is `PAGE_SIZES.letter.width` in `$lib/page-config.ts`. A4 is narrower, so it fits wherever letter does.
 * - `DESK_PADDING` 32 is `.main-content`'s `padding: 2rem`, spent on both sides of the sheet.
 *
 * The three numbers are copied, not imported: this file is plain TypeScript so that vitest can reach it, and two of them live
 * in a component's inline style and a stylesheet. The test beside this file pins the sum. The CSS cannot import it either:
 * every `@media` that switches layout carries `1023px` as a literal and names this file.
 */

import { PAGE_SIZES } from '$lib/page-config';

/** The drawer's ruled width on the desk. */
export const DRAWER_WIDTH = 520;

/** `PAGE_SIZES.letter.width`, which `TitlePage` sets in pixels. */
export const SHEET_WIDTH = PAGE_SIZES.letter.width;

/** `.main-content`'s `padding: 2rem`, one side. */
export const DESK_PADDING = 32;

/** The narrowest viewport that holds the drawer and a whole sheet side by side, both at full size. */
export const DESK_FULL_WIDTH = DRAWER_WIDTH + SHEET_WIDTH + DESK_PADDING * 2;

/** The narrowest CONTROLS gets. The phone draws the same groups in a 390 px screen. */
export const DRAWER_MIN_WIDTH = 400;

/** The desk's side margin below `DESK_FULL_WIDTH`. */
export const DESK_PADDING_NARROW = 24;

/** Where the phone's layout begins. The stylesheets carry it as `max-width: 1023px`. */
export const DESK_LAYOUT_MIN_WIDTH = 1024;

/** The width CONTROLS takes in this window, given the width it would like. */
export function deskDrawerWidth(viewportWidth: number, wanted: number = DRAWER_WIDTH): number {
	if (viewportWidth >= DESK_FULL_WIDTH) return wanted;
	return Math.max(DRAWER_MIN_WIDTH, Math.min(wanted, viewportWidth - SHEET_WIDTH - DESK_PADDING_NARROW * 2));
}

/** Whether this viewport gets the desk's layout. The one owner of the question: the page publishes the answer as `phoneLayout`, which every component reads. */
export function isDeskLayout(viewportWidth: number): boolean {
	return viewportWidth >= DESK_LAYOUT_MIN_WIDTH;
}
