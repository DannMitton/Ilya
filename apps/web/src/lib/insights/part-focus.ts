/**
 * A BLOCK CUT ACROSS TWO PAGES TAKES ONE TAB STOP PER CONTROL (lane 148, from lane 151's report, 2026-12-14). A block broken
 * between lines draws whole in each part's window (`InsightsPane.svelte`, `.part`, QUEUE row 79), so every link and button
 * in it exists twice, once clipped out of view. This action takes the clipped copies out of the Tab order and out of the
 * accessibility tree, and leaves the copy on view as it is. It reads the boxes after layout and again on resize.
 */
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/** Is a box outside the window, by more than half a pixel of rounding? */
export function outside(item: { top: number; bottom: number }, frame: { top: number; bottom: number }): boolean {
	return item.bottom <= frame.top + 0.5 || item.top >= frame.bottom - 0.5;
}

export function partFocus(node: HTMLElement, cut?: readonly number[]) {
	void cut; // the part's cut: a new one re-reads the boxes (`update`)
	let frame = 0;
	const mark = () => {
		frame = 0;
		const box = node.getBoundingClientRect();
		for (const el of node.querySelectorAll<HTMLElement>(FOCUSABLE)) {
			const hidden = outside(el.getBoundingClientRect(), box);
			if (hidden && !el.hasAttribute('data-clipped')) {
				el.setAttribute('data-clipped', el.getAttribute('tabindex') ?? '');
				el.setAttribute('tabindex', '-1');
				el.setAttribute('aria-hidden', 'true');
			} else if (!hidden && el.hasAttribute('data-clipped')) {
				const was = el.getAttribute('data-clipped');
				if (was) el.setAttribute('tabindex', was);
				else el.removeAttribute('tabindex');
				el.removeAttribute('data-clipped');
				el.removeAttribute('aria-hidden');
			}
		}
	};
	const schedule = () => { if (!frame) frame = requestAnimationFrame(mark); };
	schedule();
	const observer = new MutationObserver(schedule);
	observer.observe(node, { childList: true, subtree: true });
	window.addEventListener('resize', schedule);
	return {
		update: schedule,
		destroy() {
			observer.disconnect();
			window.removeEventListener('resize', schedule);
			if (frame) cancelAnimationFrame(frame);
		},
	};
}
