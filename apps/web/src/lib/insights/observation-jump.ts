/**
 * LANE 151: TAP "BAR 11" TO REACH THE OBSERVATION IT NAMES (Dann 2026-12-14 06:14 UTC; brief and Fable's review in the
 * project files, `insights/bar-jump/`). A later observation points back to its full entry ("The observation at bar 11
 * explains…", `explain-once.ts`); that "bar 11" is a link. This module is the jump: it finds the full entry on the page,
 * scrolls it into view, moves focus to it, and flashes it once it arrives.
 *
 * WHERE THE ENTRY IS. The pane draws a block once per page part: a block cut at a page break draws whole in each part,
 * shifted, inside a `.part` that clips it, and "N more observations" is one block holding many. So one observation can
 * exist two or three times. The one to scroll to is the copy whose top lies inside its part (or that sits in no part);
 * every copy flashes, so both halves of a cut entry light up. The measurer sits outside `.insights-container`, and is
 * excluded anyway.
 *
 * HOW IT SCROLLS. `.part` is `overflow: hidden`, a scroll container, so `scrollIntoView` would scroll the part itself
 * and pull the next page's lines into it (Fable's amendment 1). The page scrolls `.main-content` by the measured delta
 * instead, and skips the scroll when the entry is already in view.
 *
 * Nothing here prints: the flash is screen-only, and the link prints as plain text (`SingerBlock.svelte`).
 */

/** How long the entry stays lit, in ms. */
export const FLASH_MS = 1600;
/** Started at `scrollend`; a browser without it, or a scroll that never ends, starts it after this. */
const ARRIVE_FALLBACK_MS = 700;

/** The copies of the observation on the page, the measurer's excluded. */
export function copiesOf(root: ParentNode, id: string): HTMLElement[] {
	return [...root.querySelectorAll<HTMLElement>(`[data-observation="${CSS.escape(id)}"]`)].filter((el) => !el.closest('.measurer'));
}

/** The copy to scroll to: the first whose top lies inside its part's rectangle, or that sits in no part. */
export function landingCopy(copies: readonly HTMLElement[]): HTMLElement | null {
	for (const el of copies) {
		const part = el.parentElement?.closest<HTMLElement>('.part');
		if (!part) return el;
		const top = el.getBoundingClientRect().top;
		const box = part.getBoundingClientRect();
		if (top >= box.top - 1 && top < box.bottom) return el;
	}
	return copies[0] ?? null;
}

/** The vertical scroll that centres `target` in `scroller`, or 0 when the whole of it is already in view. */
export function scrollDelta(target: DOMRect, scroller: DOMRect): number {
	if (target.top >= scroller.top && target.bottom <= scroller.bottom) return 0;
	return target.top + target.height / 2 - (scroller.top + scroller.height / 2);
}

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The jump. `from` is the link the singer pressed. Returns the copy it landed on, or null when the page holds no such
 * observation (then nothing moves).
 */
export function jumpToObservation(from: Element, id: string): HTMLElement | null {
	const root = from.closest('.insights-container') ?? document;
	const copies = copiesOf(root, id);
	const target = landingCopy(copies);
	if (!target) return null;

	// Focus on demand: the entry is focusable only while it holds the focus, so a click never focuses it (amendment 6).
	target.setAttribute('tabindex', '-1');
	target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
	target.focus({ preventScroll: true });

	const flash = () => {
		for (const el of copies) el.setAttribute('data-jump-flash', '');
		setTimeout(() => copies.forEach((el) => el.removeAttribute('data-jump-flash')), FLASH_MS);
	};
	const scroller = target.closest<HTMLElement>('.main-content') ?? (document.scrollingElement as HTMLElement | null);
	const delta = scroller ? scrollDelta(target.getBoundingClientRect(), scroller === document.scrollingElement ? new DOMRect(0, 0, window.innerWidth, window.innerHeight) : scroller.getBoundingClientRect()) : 0;
	if (!scroller || delta === 0) {
		flash();
		return target;
	}
	const smooth = !reducedMotion();
	let done = false;
	const arrive = () => {
		if (done) return;
		done = true;
		flash();
	};
	if (smooth) {
		scroller.addEventListener('scrollend', arrive, { once: true });
		setTimeout(arrive, ARRIVE_FALLBACK_MS);
	}
	scroller.scrollBy({ top: delta, behavior: smooth ? 'smooth' : 'auto' });
	if (!smooth) arrive();
	return target;
}
