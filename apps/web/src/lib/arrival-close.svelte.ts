/**
 * CONTROLS STEPS ASIDE AFTER AN ARRIVAL (phone fixes; Dann 2026-12-14). Wherever the CONTROLS pull
 * exists (`phoneLayout`), a real paste that changes the text, or a score read that succeeds, closes the drawer so the
 * open tab shows what arrived. Nothing closes on a failed read, on the desk, or on an edit that only looks like a
 * paste (autocorrect, a drop, undo and redo: all of them "whole" arrivals in `IntakeViews.svelte`'s `arrivalOf`).
 *
 * A signal rather than a prop: the paste is seen in `IntakeViews.svelte`, three components below the page, and the
 * page is at its size ceiling. The field bumps the count; the page's one effect reads it.
 */

/** Bumped once per real paste that changed the text. */
export const arrivals = $state({ pastes: 0 });

/** Only a real paste counts, and only one that changed the text. */
export function isRealPaste(inputType: string | undefined, before: string, after: string): boolean {
	return inputType === 'insertFromPaste' && before !== after;
}

/** Called by the field on every input, with its kind and the text it held before and holds after. */
export function noteInput(inputType: string | undefined, before: string, after: string): void {
	if (isRealPaste(inputType, before, after)) arrivals.pastes += 1;
}

/** Should this arrival close the drawer? Only where the pull exists and the drawer is up. */
export function closesDrawer(phoneLayout: boolean, raised: boolean): boolean {
	return phoneLayout && raised;
}
