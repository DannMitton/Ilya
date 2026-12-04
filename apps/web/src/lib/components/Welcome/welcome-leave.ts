/**
 * THE WELCOME SHEET'S LEAVING, as two numbers. Begin fades the scrim out in `LEAVE_MS` and the sheet in `SHEET_LEAVE_MS`, ease-out, opacity and (for the sheet)
 * transform only, as the ratified prototype has them (`docs/sessions/welcome-sheet/ilya-welcome-draft-17.html`, lines 24 and 27; `welcome-sheet.test.ts` reads
 * that file for them). The desk's amendment of 2026-11-16, item 4, moved the scrim from 180 to 260 ms; `LEAVE_MS` is the longer of the two, so it is also how
 * long the sheet stays mounted after Begin.
 *
 * Moved here from `welcome-motion.ts` by the rebuild of 2026-12-04 (`docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`, section 6), which
 * deleted the plate and its motion. Names and values are unchanged.
 */
export const LEAVE_MS = 260;
/** The sheet's own fade and rise on leaving, ms. */
export const SHEET_LEAVE_MS = 180;
