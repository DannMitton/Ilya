/**
 * The one thing to do next, after Text, Score, or Voice on the first page. Dann, 2026-12-29 04:26 UTC: "I'm never sure
 * what to do next", and yes to a ring around that one thing, in the colour of the heading. It is real focus, so a keyboard and a screen reader
 * land there too, and the ring stays still until the singer acts. VOICE rings Start beside the voice's name, or the door to the vowels once there is a voice.
 *
 * SCORE rings all of INPUT's box, which takes a dropped score anywhere (Dann, 15:13 UTC: "purple perimeter around input"). The focus goes to the
 * box's file link, so Enter opens the picker and a screen reader hears what a score can be.
 *
 * ON A PHONE Text focuses the field's frame and not the field: a focused field can raise the keyboard over what the singer is reading.
 */
import type { FirstPlace } from './first-steps.svelte';

const RING: Record<FirstPlace, { target: string; around?: string; colour: string }> = {
	text: { target: '#intake-view-panel textarea', colour: 'var(--sage-ink)' },
	score: { target: '.intake .caption-link', around: '.intake', colour: 'var(--lavender-ink)' },
	voice: { target: '.ps-first .ps-primary, .vp-door', colour: 'var(--rose-ink)' }
};
const FRAME = '#intake-view-panel';
/** How long CONTROLS may take to open before the ring gives up. */
const PATIENCE_MS = 3000;

let clear: () => void = () => {};

function draw(el: HTMLElement, colour: string): void {
	el.style.outline = `3px solid ${colour}`;
	el.style.outlineOffset = '3px';
	if (el.matches(FRAME)) el.style.borderRadius = '6px'; // the field's own corner
	const done = new AbortController();
	const on = { signal: done.signal };
	clear = () => {
		done.abort();
		el.style.outline = el.style.outlineOffset = '';
		if (el.matches(FRAME)) el.style.borderRadius = '';
	};
	el.addEventListener('input', clear, on);
	el.addEventListener('drop', clear, on);
	if (el.tagName === 'BUTTON') el.addEventListener('click', clear, on);
	// To another control, and not to another window: a singer who leaves to copy a poem finds the ring where it was.
	el.addEventListener('focusout', (e) => e.relatedTarget && !el.contains(e.relatedTarget as Node) && clear(), on);
}

export function ringNext(place: FirstPlace): void {
	clear();
	const { target, around, colour } = RING[place];
	const frame = place === 'text' && matchMedia('(pointer: coarse)').matches;
	const until = performance.now() + PATIENCE_MS;
	let last = NaN;
	const look = () => {
		const el = document.querySelector<HTMLElement>(frame ? FRAME : target);
		const top = el?.getBoundingClientRect().top ?? NaN;
		const settled = !!el && el.checkVisibility() && !el.closest('[inert]') && !el.matches(':disabled') && top === last;
		last = top;
		if (!settled) {
			if (performance.now() < until) requestAnimationFrame(look);
			return;
		}
		if (frame) el.tabIndex = -1;
		el.focus({ preventScroll: true });
		el.scrollIntoView({ block: 'nearest' });
		draw((around && el.closest<HTMLElement>(around)) || el, colour);
	};
	requestAnimationFrame(look);
}
