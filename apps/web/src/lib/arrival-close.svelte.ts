/**
 * CONTROLS STEPS ASIDE AFTER AN ARRIVAL (phone fixes, lane 148, fix 1; Dann 2026-12-14). Wherever the CONTROLS pull
 * exists (`isMobile`), a real paste that changes the text, or a score read that succeeds, closes the drawer so the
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

/** Called by the field on every input event, with the text it held before and holds after. */
export function noteInput(e: Event, before: string, after: string): void {
	if (isRealPaste((e as InputEvent).inputType, before, after)) arrivals.pastes += 1;
}

/** Should this arrival close the drawer? Only where the pull exists and the drawer is up. */
export function closesDrawer(isMobile: boolean, raised: boolean): boolean {
	return isMobile && raised;
}
