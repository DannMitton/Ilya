/**
 * Where the desk ends and the phone begins (Dann 2026-09-02): "Desk, at every width where the 520 px drawer and the paper
 * both fit ... Below that width the layout is the phone's." So the breakpoint is a sum of the widths the desk holds side by
 * side, 1400:
 *
 * - `DRAWER_WIDTH` 520 is the drawer's ruled width (the page's `drawerWidth`, which widens only for the word card).
 * - `SHEET_WIDTH` 816 is `PAGE_SIZES.letter.width` in `$lib/page-config.ts`. The sheet does not shrink on the desk: `PageFit`
 *   scales only when `fit` is true, and `fit` is this very test.
 * - `DESK_PADDING` 32 is `.main-content`'s `padding: 2rem`, spent on both sides of the sheet.
 *
 * The three numbers are copied, not imported: this file is plain TypeScript so that vitest can reach it, and two of them live
 * in a component's inline style and a stylesheet. The test beside this file pins the sum. The CSS cannot import it either:
 * every `@media` that switches layout carries `1399px` as a literal and names this file.
 */

import { PAGE_SIZES } from '$lib/page-config';

/** The drawer's ruled width on the desk. */
export const DRAWER_WIDTH = 520;

/** `PAGE_SIZES.letter.width`, which `TitlePage` sets in pixels. */
export const SHEET_WIDTH = PAGE_SIZES.letter.width;

/** `.main-content`'s `padding: 2rem`, one side. */
export const DESK_PADDING = 32;

/**
 * The narrowest viewport that holds the drawer and a whole sheet side by side.
 * At exactly this width both fit; one pixel less and the sheet is clipped.
 */
export const DESK_LAYOUT_MIN_WIDTH = DRAWER_WIDTH + SHEET_WIDTH + DESK_PADDING * 2;

/** Whether this viewport gets the desk's layout. The one owner of the question: the page publishes the answer as `phoneLayout`, which every component reads. */
export function isDeskLayout(viewportWidth: number): boolean {
	return viewportWidth >= DESK_LAYOUT_MIN_WIDTH;
}
