/**
 * A table wider than the phone scrolls sideways inside the page (`ReadingPaper.svelte`). Chromium and Firefox let a
 * keyboard reach such a table by themselves; Safari does not, so its last columns were out of reach (lane 192, WCAG
 * 2.1.1). This gives each table a Tab stop while it overflows, and takes it back when it fits.
 */
export function scrollStops(root: HTMLElement): { destroy: () => void } | undefined {
	if (typeof ResizeObserver === 'undefined') return;
	const mark = (table: HTMLElement) => {
		if (table.scrollWidth > table.clientWidth + 1 && getComputedStyle(table).overflowX === 'auto') table.setAttribute('tabindex', '0');
		else if (table.getAttribute('tabindex') === '0') table.removeAttribute('tabindex');
	};
	const sizes = new ResizeObserver((entries) => entries.forEach((e) => mark(e.target as HTMLElement)));
	const seen = new WeakSet<Element>();
	const find = () => {
		for (const table of root.querySelectorAll('table')) {
			if (seen.has(table)) continue;
			seen.add(table);
			sizes.observe(table);
		}
	};
	// The text arrives late (it is loaded on demand) and is replaced when the language changes.
	const arrivals = new MutationObserver(find);
	arrivals.observe(root, { childList: true, subtree: true });
	find();
	return {
		destroy() {
			sizes.disconnect();
			arrivals.disconnect();
		},
	};
}
