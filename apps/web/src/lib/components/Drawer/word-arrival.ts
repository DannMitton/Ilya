/**
 * word-arrival.ts: THE WORD CARD ARRIVES (lane 178, Dann's VoiceOver walk, 2026-12-21).
 *
 * RULED BY DANN: opening a word, from TEXT or the reading view, brings ANALYSIS into view and moves focus to the
 * word card, which signals its arrival once with a soft perimeter expansion and retraction, in Calm Authority's
 * register. Under `prefers-reduced-motion` it shows a brief steady outline instead. Nothing else closes or moves.
 *
 * The scroll decision is a pure function, so vitest can reach it; `arriveAtCard` measures, scrolls, focuses, and
 * plays the signal. `Drawer.svelte` calls it after its own reveal scroll, on a word tap only.
 */
import type { Span } from './reveal-scroll';

/** The card's selector: `InspectorPanel.svelte`'s root, a `region` named by the word with `tabindex="-1"`. */
export const WORD_CARD = '.inspector-panel';

/** The signal's numbers, decided under Dann's delegation of small parameters: one breath, not a flash. */
export const ARRIVAL = {
	/** The ring's widest spread, in px, under a soft blur. */
	spread: 3,
	/** The blur at the widest, in px: the edge is a glow, not a line. */
	blur: 12,
	/** The whole out-and-back, in ms. */
	durationMs: 700,
	/** The reduced-motion outline's stay, in ms. */
	steadyMs: 900,
	/** The ring's strength at its widest, against the sage jewel tone. */
	alpha: 0.55,
} as const;

/**
 * The scrollTop that brings the card into view, or null when it is already wholly in view.
 *
 * ANALYSIS's head goes to the window's top, so the band's name, the word, and the start of the card read together.
 * A card taller than the window still starts in view, because it sits under the head.
 */
export function cardScrollTop(input: { scrollTop: number; window: Span; head: Span | null; card: Span }): number | null {
	const { window: win, card, head } = input;
	if (card.top >= win.top && card.bottom <= win.bottom) return null;
	const anchor = head ?? card;
	return Math.max(0, input.scrollTop + (anchor.top - win.top));
}

function prefersReducedMotion(): boolean {
	return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Plays the arrival on the card. Web Animations leave no class or style behind, so a second word replays it. */
export function signalArrival(card: HTMLElement): void {
	if (typeof card.animate !== 'function') return;
	const ink = getComputedStyle(card).getPropertyValue('--sage-jewel').trim() || '#4f6b49';
	const tone = (a: number) => `color-mix(in srgb, ${ink} ${Math.round(a * 100)}%, transparent)`;
	if (prefersReducedMotion()) {
		const ring = { outline: `2px solid ${ink}`, outlineOffset: '2px' };
		card.animate([ring, ring], { duration: ARRIVAL.steadyMs });
		return;
	}
	card.animate(
		[
			{ boxShadow: `0 0 0 0 ${tone(ARRIVAL.alpha)}` },
			{ boxShadow: `0 0 ${ARRIVAL.blur}px ${ARRIVAL.spread}px ${tone(ARRIVAL.alpha)}`, offset: 0.45 },
			{ boxShadow: `0 0 ${ARRIVAL.blur}px 0 ${tone(0)}` },
		],
		{ duration: ARRIVAL.durationMs, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
	);
}

/** After the reveal scroll: bring the card wholly into view where it is not, move focus to it, and signal. */
export function arriveAtCard(scroller: HTMLElement): void {
	const card = scroller.querySelector<HTMLElement>(WORD_CARD);
	if (!card) return;
	const win = scroller.getBoundingClientRect();
	const head = scroller.querySelector('[data-band-head="analysis"]')?.getBoundingClientRect() ?? null;
	const box = card.getBoundingClientRect();
	const to = cardScrollTop({
		scrollTop: scroller.scrollTop,
		window: { top: win.top, bottom: win.bottom },
		head: head ? { top: head.top, bottom: head.bottom } : null,
		card: { top: box.top, bottom: box.bottom },
	});
	if (to !== null) scroller.scrollTop = to;
	card.focus({ preventScroll: true });
	signalArrival(card);
}
