/**
 * THE WELCOME SHEET'S LEAVING, as two numbers. Begin fades the scrim out in `LEAVE_MS` and the sheet in `SHEET_LEAVE_MS`, as the draft it was drawn from has
 * them (`docs/sessions/welcome-sheet/ilya-welcome-draft-17.html`, the transitions of `.scrim` and `.sheet`; `welcome-sheet.test.ts` reads that file for them).
 * `LEAVE_MS` is the longer of the two, so it is also how long the sheet stays mounted after Begin.
 */
export const LEAVE_MS = 260;
/** The sheet's own fade and rise on leaving, ms. */
export const SHEET_LEAVE_MS = 180;
