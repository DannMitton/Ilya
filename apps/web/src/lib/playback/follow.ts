/**
 * The mark that follows the music on MELODY's page, and the scroll that keeps its
 * system in sight.
 *
 * The mark is a rectangle put into the injected SVG from outside, as the selection
 * ring is (`MarkupPane.svelte`), over the note's own tap rectangle and under the
 * ink. It never prints. The note is found by the ids the renderer gives it: a later
 * verse's carry `data-verse-hit` (`render-seam.ts`), and a bar printed only as a
 * later pass keeps its source id.
 */
import { calmScroll } from '$lib/calm-scroll';
import { selectionAnchor } from '$lib/score/crossing-ring';

const MARK = 'data-playback-mark';
/** After the singer scrolls, the page stays theirs this long. */
const HANDS_OFF_MS = 4000;
/** The height at the foot of the window that the player and the CONTROLS pull cover, and at its head the tabs. */
const FOOT_PX = 190;
const HEAD_PX = 90;

function hitOf(page: ParentNode, id: string): Element | null {
	const bare = id.replace(/~v\d+/, '');
	return (
		page.querySelector(`[data-hit="${CSS.escape(id)}"]`) ??
		page.querySelector(`[data-verse-hit="${CSS.escape(id)}"]`) ??
		(bare === id ? null : page.querySelector(`[data-hit="${CSS.escape(bare)}"]`))
	);
}

export interface Follower {
	/**
	 * Mark this event, or none, and bring the system of `near` into view if it is out of it. In a bar with no event of its own,
	 * `near` is the next one that sounds. `moves` counts the singer's own presses:
	 * after a new one the page goes there at once, even just after they scrolled it.
	 */
	mark(id: string | null, near: string | null, moves: number): void;
	destroy(): void;
}

export function createFollower(): Follower {
	let touched = -Infinity;
	let shown: Element | null = null;
	let answered = 0;
	const hands = () => (touched = performance.now());
	const opts = { passive: true, capture: true } as const;
	window.addEventListener('wheel', hands, opts);
	window.addEventListener('touchmove', hands, opts);

	function clear() {
		shown = null;
		for (const el of document.querySelectorAll(`[${MARK}]`)) el.remove();
	}

	return {
		mark(id, near, moves) {
			const page = document.querySelector('.markup-paper-container');
			const hit = page && near ? hitOf(page, near) : null;
			const system = hit?.closest('[data-system], [data-verse-system]');
			const was = shown;
			clear();
			if (!hit || !system) return;
			if (id) {
				const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
				rect.setAttribute(MARK, '');
				for (const a of ['x', 'y', 'width', 'height']) rect.setAttribute(a, hit.getAttribute(a) ?? '0');
				rect.setAttribute('rx', '4');
				system.insertBefore(rect, selectionAnchor(system));
			}
			shown = system;
			const asked = moves !== answered;
			answered = moves;
			if (!asked && (was === system || performance.now() - touched < HANDS_OFF_MS)) return;
			const box = system.getBoundingClientRect();
			if (box.top < HEAD_PX || box.bottom > window.innerHeight - FOOT_PX) system.scrollIntoView({ block: 'center', behavior: calmScroll() });
		},
		destroy() {
			clear();
			window.removeEventListener('wheel', hands, opts);
			window.removeEventListener('touchmove', hands, opts);
		},
	};
}
