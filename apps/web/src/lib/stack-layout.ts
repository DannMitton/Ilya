/**
 * The layout of a line of verse in TEXT, in one place: the sheet, its printout, the probe that counts pages, and the phone's
 * reading view all take their numbers from here and draw a line through `components/Paper/VerseLine.svelte`.
 *
 * THE STACK (Dann, 2026-12-28, "A one size"): the IPA, the Russian, and the meaning stand on three equal steps, at one size.
 *
 * THE TRANSLATION, AFTER NICO CASTEL'S LIBRETTO BOOKS (Dann, 2026-12-28): it stands in parentheses one step under the last line
 * it covers, and a line with none has no fourth step. Its space stays when the singer switches the translations off, so the rows
 * and the page breaks are the same either way.
 */

/** From one baseline to the next (px at a 16 px root). `--stack-step` in `app.css` is this in rem; `stack-layout.test.ts` holds the two together. */
export const STACK_STEP = 19;

/** The one size of type in a stack on the page (px). `--stack-type` in `app.css` is `--text-3`, which is this. */
export const STACK_TYPE = 16;

/**
 * The one size of type in a stack in the reading view (px), which a phone opens TEXT in. Smaller than the page's, so more of a
 * line of verse stays on one row of a narrow screen. Claude's choice, 2026-12-28, not ruled by Dann: change this number and the
 * steps follow.
 */
export const READING_TYPE = 14;

/** The reading view's stack, in the page's proportions and in rem, so a reader's own font size still works. */
export const READING_STACK = `--stack-type: ${READING_TYPE / 16}rem; --stack-step: ${Math.round((READING_TYPE * STACK_STEP) / STACK_TYPE) / 16}rem`;

/** A line of verse without a translation: the IPA, the Russian, and the meaning (px). A wrapped line and a translation grow beyond it. */
export const ROW_HEIGHT = 3 * STACK_STEP;

/**
 * The space between lines of verse, and between the rows of a wrapped one (px). It never stretches. 17 and not a full step:
 * it is the widest that keeps eight lines, each with its translation, on Letter's page 1 when a legend stands in the footer,
 * and it is what the mark over a word (ё, R) needs.
 */
export const ROW_GAP = 17;
