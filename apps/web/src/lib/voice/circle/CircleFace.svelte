<!-- The circle as it stands in one frame: the band, the line that travels round it, the disc, and what the disc carries. Drawn for a vowel's take (`CircleStage.svelte`) and for the test fry (`TestFryStage.svelte`), so the two can't drift apart. -->
<script module lang="ts">
	import { BAND, FULL, ROSE, disc, hex, type Pose } from './motion';

	export interface Frame extends Pose {
		d: string;
		/** How strongly the disc's own sign shows. */
		glyph: number;
	}
	export const AT_REST: Frame = { r: FULL, band: BAND, line: hex(ROSE.head), p: 0, on: 0, pulse: 0, d: disc(FULL, 0, 0), glyph: 1 };
	const SEGMENTS = 180;
	const at = (a: number) => `${(100 + BAND * Math.sin(a)).toFixed(3)} ${(100 - BAND * Math.cos(a)).toFixed(3)}`;
	const bow = (from: number, to: number) => `M${at((from * 2 * Math.PI) / SEGMENTS)}A${BAND} ${BAND} 0 0 1 ${at((to * 2 * Math.PI) / SEGMENTS)}`;
	const BOWS = Array.from({ length: SEGMENTS }, (_, i) => bow(i, i + 1.25));
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { clamp, css } from './motion';

	let { f, hue, sign, children }: {
		f: Frame;
		/** The line's colour at a point of the round, 0 to 1. */
		hue: (p: number) => ReturnType<typeof hex>;
		/** What the disc carries, drawn twice: in ink on the paper, and in white where the disc is behind it. */
		sign?: Snippet<['out' | 'in']>;
		children?: Snippet;
	} = $props();
	const id = $props.id();
	const hues = $derived(Array.from({ length: SEGMENTS }, (_, i) => css(hue((i + 0.5) / SEGMENTS))));
	const lit = $derived(Math.floor(f.p * SEGMENTS));
	const seen = $derived(clamp((f.r - 25) / 15));
</script>

<svg viewBox="0 0 200 200" aria-hidden="true">
	<circle class="band" cx="100" cy="100" r={f.band} fill="none" stroke={css(f.line)} stroke-width="10" />
	<g fill="none" stroke-width="10" opacity={f.on} data-line={f.p.toFixed(3)}>
		{#each BOWS as d, i (i)}{#if i < lit}<path {d} stroke={hues[i]} stroke-linecap={i === 0 ? 'round' : undefined} />{/if}{/each}
		{#if f.p > 0.003}<path d={bow(Math.max(0, f.p * SEGMENTS - 1), Math.min(f.p * SEGMENTS, SEGMENTS - 0.01))} stroke={css(hue(f.p))} stroke-linecap="round" />{/if}
	</g>
	<g opacity={f.glyph}>{@render sign?.('out')}</g>
	<path d={f.d} fill={ROSE.jewel} opacity={seen} />
	<clipPath id="disc-{id}"><path d={f.d} /></clipPath>
	<g clip-path="url(#disc-{id})" opacity={seen}><g opacity={f.glyph}>{@render sign?.('in')}</g></g>
	{@render children?.()}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	/* The chart is next (`CircleStage.svelte`): the band leaves before the disc goes on. */
	:global(.leaves) .band {
		opacity: 0;
		transition: opacity 0.2s;
	}
</style>
