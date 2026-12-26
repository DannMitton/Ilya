<script lang="ts">
	/*
	 * The music in the Loupe: a window onto the strip that `loupe-engraver.ts` draws, its panels side by side, and the taps on its notes and carets.
	 * To a screen reader the strip is silent: it is the page again, larger, and the card's own lines name what is taken.
	 */
	import { tick } from 'svelte';
	import { nearestTarget } from './loupe';
	import { GUTTER, type Frame } from './loupe-engraver';
	import { followEntry } from './loupe-hold';
	import type { StavePanel } from './loupe-meter';

	interface Props {
		frame: Frame;
		isPhone: boolean;
		/** Whether the carets show, and answer a tap. */
		caretsOn: boolean;
		selectedEventId: string | null;
		inGap: boolean;
		onpick: (eventId: string) => void;
		onpickgap: (after: string | null) => void;
	}
	let { frame, isPhone, caretsOn, selectedEventId, inGap, onpick, onpickgap }: Props = $props();

	let windowEl = $state<HTMLElement | undefined>(undefined);

	/* A tap takes the nearest note or caret, so that a tap between two always has one answer. Only the body's targets count: the other panels hold hidden copies. */
	function handleTap(e: MouseEvent): void {
		const targets = (kind: 'hit' | 'gap') =>
			[...(windowEl?.querySelectorAll(`.loupe-body [data-loupe-${kind}]`) ?? [])].map((el) => {
				const r = el.getBoundingClientRect();
				return { id: `${kind}:${el.getAttribute(`data-loupe-${kind}`) ?? ''}`, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
			});
		const nearest = nearestTarget([...targets('hit'), ...(caretsOn ? targets('gap') : [])], e.clientX, e.clientY);
		if (nearest?.startsWith('hit:')) onpick(nearest.slice(4));
		else if (nearest) onpickgap(nearest.slice(4) || null);
	}
	/* Attached here and not in the markup, because what is tapped is the render's own SVG; the keyboard's way to every entry is the page's stepper. */
	$effect(() => {
		const el = windowEl;
		if (!el) return;
		el.addEventListener('click', handleTap);
		return () => el.removeEventListener('click', handleTap);
	});

	/* The window follows the taken stop, once the frame that holds it is drawn. */
	$effect(() => {
		const el = windowEl;
		const { ring } = frame;
		const id = selectedEventId;
		if (el && (id || (inGap && ring))) void tick().then(() => followEntry(el, id, ring, { across: GUTTER, down: 8 }));
	});
</script>

{#snippet stave({ lines, lineStroke, lineWidth }: Pick<StavePanel, 'lines' | 'lineStroke' | 'lineWidth'>, from: number, to: number)}
	{#each lines as y, i (i)}
		<line x1={from} y1={y} x2={to} y2={y} stroke={lineStroke} stroke-width={lineWidth} />
	{/each}
{/snippet}

{#snippet view(name: string, { width, viewBox }: { width: number; viewBox: string })}
	<svg class="loupe-svg {name}" {viewBox} {width} height={frame.stripHeight} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own renderer's SVG -->
		{@html frame.inner}
	</svg>
{/snippet}

<div class="loupe-window" class:phone={isPhone} bind:this={windowEl} style="height: {frame.windowHeight}px;">
	<div class="loupe-strip" style="width: {frame.stripWidth}px; height: {frame.stripHeight}px;">
		{#if frame.ring}
			{@const { x, y, width, height, radius, stroke } = frame.ring}
			<svg class="loupe-ring" width={frame.stripWidth} height={frame.stripHeight} viewBox="0 0 {frame.stripWidth} {frame.stripHeight}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
				<rect {x} {y} {width} {height} rx={radius} stroke-width={stroke} />
			</svg>
		{/if}
		{#if frame.head.width > 0}{@render view('loupe-head', frame.head)}{/if}
		{#if frame.meter}
			{@const { meter } = frame}
			<svg class="loupe-svg loupe-meter" viewBox={meter.viewBox} width={meter.width} height={frame.stripHeight} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
				{@render stave(meter, 0, meter.span)}
				{#each meter.glyphs as g, i (i)}
					<text x={g.x} y={g.y} font-size={meter.fontSize} font-family={meter.fontFamily} fill={meter.fill}>{g.char}</text>
				{/each}
			</svg>
		{/if}
		{#if frame.carry}{@render view('loupe-carry', frame.carry)}{/if}
		<svg class="loupe-svg loupe-body" class:carets-on={caretsOn} viewBox={frame.body.viewBox} width={frame.body.width} height={frame.stripHeight} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
			<clipPath id={frame.clip.id}>
				<rect x={frame.clip.left} y={frame.clip.top} width={frame.clip.width} height={frame.clip.height} />
			</clipPath>
			<!-- The stave runs on under the air beside the measure, past both edges of the view. -->
			<g>{@render stave(frame.stave, -100000, 100000)}</g>
			<g clip-path="url(#{frame.clip.id})">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own renderer's SVG -->
				{@html frame.inner}
			</g>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- the carets, from loupe-carets.ts -->
			{@html frame.carets}
		</svg>
		{#if frame.tail}
			<svg class="loupe-svg loupe-tail" viewBox={frame.tail.viewBox} width={frame.tail.width} height={frame.stripHeight} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
				{@render stave(frame.tail, 0, frame.tail.span)}
			</svg>
		{/if}
		{#if frame.runOn}
			<svg class="loupe-runon" style="left: {frame.runOn.left}px;" width={frame.runOn.width} height={frame.stripHeight} viewBox={frame.runOn.viewBox} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own renderer's tie -->
				{@html frame.runOn.markup}
			</svg>
		{/if}
	</div>
</div>

<style>
	/* A strip narrower than the window is centred in it; a wider one scrolls sideways, and `safe` keeps its left end in reach. On a phone the vertical swipe
	   closes the Loupe, so only the sideways pan is the window's. */
	.loupe-window {
		display: flex;
		align-items: safe center;
		justify-content: safe center;
		overflow-x: auto;
		overflow-y: hidden;
		touch-action: pan-x;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	/* On the desk the drawing can be taller than the window, and a wheel or a finger brings up the rest. */
	.loupe-window:not(.phone) {
		overflow-y: auto;
		touch-action: pan-x pan-y;
		overscroll-behavior-y: contain;
	}
	/* A selected glyph would paint its font's whole box, a tall grey band. */
	.loupe-strip {
		position: relative;
		display: flex;
		flex: 0 0 auto;
		-webkit-user-select: none;
		user-select: none;
	}
	.loupe-svg {
		position: relative;
		display: block;
		flex: 0 0 auto;
		font-family: var(--font-sans);
	}
	/* The ring lies under the panels, which are clear, so the music is drawn over it and it can cross from one panel to the next. */
	.loupe-ring {
		position: absolute;
		left: 0;
		top: 0;
		overflow: visible;
		pointer-events: none;
	}
	.loupe-ring rect {
		fill: none;
		stroke: var(--lavender);
	}
	.loupe-runon {
		position: absolute;
		top: 0;
		pointer-events: none;
	}
	/* Only the body answers a tap. */
	.loupe-head,
	.loupe-meter,
	.loupe-carry,
	.loupe-tail {
		pointer-events: none;
	}
	/* The carets fade in and out (`loupe-tween.svelte.ts` has the times). They are the engraver's own markup, hence `:global`. */
	.loupe-body :global(.loupe-carets) {
		opacity: 0;
		visibility: hidden;
		transition: opacity 150ms ease-out, visibility 0s linear 150ms;
	}
	.loupe-body.carets-on :global(.loupe-carets) {
		opacity: 1;
		visibility: visible;
		transition: opacity 220ms ease-out, visibility 0s;
	}
	@media (prefers-reduced-motion: reduce) {
		.loupe-body :global(.loupe-carets),
		.loupe-body.carets-on :global(.loupe-carets) {
			transition: none;
		}
	}
</style>
