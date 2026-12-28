<!--
	THE PROGRESS LINE (Dann 2026-12-14 05:46 UTC, "Named parts"). One pill for every wait, in named parts, in proportion. It began as
	VOICE's take line, whose look it keeps exactly: Breathe, Sing, Shape, Fry for a vowel (2, 4, 2, 4). A score read gives
	it one part per page up to six, and from seven pages one track with a tick at each page's edge (`ticks`); the dictionary's first load gives it
	one part. It is presentational: it owns no clock and reads no state.

	One `role="progressbar"` for the whole wait; `aria-valuetext` is the current step in words (`valueText`, else the current part's label).
	`decorative` draws the same line with no role and `aria-hidden`, for a copy that sits inside a button or beside another exposed copy, so a
	screen exposes one progressbar at a time. `pulse` is a wait that cannot be counted (the wait for steady fry; one staff's model call): the
	current fill pulses slowly, and under reduced motion it takes a still striped fill instead.
-->
<script lang="ts">
	import { lineColumns, overallPercent, partFills, type LineDots, type LinePart, type LineTone } from './progress-line';

	let {
		parts,
		current,
		within,
		pulse = false,
		label,
		reducedMotion = false,
		tone = 'rose',
		columns = 'whole',
		ticks = [],
		valueText,
		decorative = false,
		kind = 'progress-line',
		beats,
		dots
	}: {
		parts: readonly LinePart[];
		/** The id of the part the wait is in, or null before it begins. */
		current: string | null;
		/** How far through that part, 0 to 1. */
		within: number;
		/** A wait that cannot be counted: the current part pulses (still stripes under reduced motion). */
		pulse?: boolean;
		/** The progressbar's accessible name. */
		label: string;
		reducedMotion?: boolean;
		tone?: LineTone;
		/** `whole`: labels never cut (VOICE). `shrink`: parts keep their share; a long label ends in an ellipsis (pages). */
		columns?: 'whole' | 'shrink';
		/** Fractions of the track, 0 to 1, where a tick marks an edge (a long score's pages). */
		ticks?: readonly number[];
		/** The current step in words, for `aria-valuetext`. */
		valueText?: string;
		decorative?: boolean;
		/** The root's class, for a caller's tests and styles: `take-line` for VOICE. */
		kind?: string;
		/**
		 * A counted wait inside one part (the test fry's three clicks): while that part is current, `count` dots sit directly above its
		 * track, `lit` of them lit, and notches divide the track into `count` beats. Decorative: the cue carries the words.
		 */
		beats?: { part: string; count: number; lit: number };
		/** Dots above every part that has an entry, whichever part is current, joined by a wire (VOICE's vowel take). Decorative, like `beats`. */
		dots?: Readonly<Record<string, LineDots>>;
	} = $props();

	const fills = $derived(partFills(parts, current, within));
	const percent = $derived(overallPercent(parts, current, within));
	const currentLabel = $derived(valueText ?? parts.find((p) => p.id === current)?.label ?? '');
	const named = $derived(parts.some((p) => p.label !== ''));
	const style = $derived(
		`grid-template-columns: ${lineColumns(parts, columns)}; --pl-track: var(--${tone}-desk); --pl-fill: var(--${tone}-jewel); --pl-wash: var(--${tone}-wash);`
	);
</script>

<div
	class={kind}
	class:pl={true}
	class:holding={pulse}
	class:reduced={reducedMotion}
	class:shrink={columns === 'shrink'}
	class:dotted={!!dots}
	role={decorative ? undefined : 'progressbar'}
	aria-hidden={decorative ? 'true' : undefined}
	aria-label={decorative ? undefined : label}
	aria-valuemin={decorative ? undefined : 0}
	aria-valuemax={decorative ? undefined : 100}
	aria-valuenow={decorative ? undefined : percent}
	aria-valuetext={decorative ? undefined : currentLabel}
	data-tone={tone}
	{style}
>
	{#each parts as p, i (p.id)}
		{@const counted = beats && beats.part === p.id && p.id === current && beats.count > 1 ? beats : null}
		{@const row = counted ?? dots?.[p.id]}
		<div class="part" class:current={p.id === current} class:done={fills[i] === 1} data-part={p.id}>
			{#if row}
				<span class="beats" aria-hidden="true">
					{#if !counted}<span class="wire" style="left: {50 / row.count}%; right: {50 / row.count}%"></span>{/if}
					{#each Array.from({ length: row.count }, (_, k) => k) as k}<span class="beat" class:lit={k < row.lit} style="left: {((k + 0.5) / row.count) * 100}%"></span>{/each}
				</span>
			{/if}
			<div class="track">
				<div class="fill" style="width: {Math.round(fills[i] * 1000) / 10}%"></div>
				{#each ticks as at}<span class="tick" style="left: {at * 100}%"></span>{/each}
				{#if counted}{#each Array.from({ length: counted.count - 1 }, (_, k) => (k + 1) / counted.count) as at}<span class="tick beat-edge" style="left: {at * 100}%"></span>{/each}{/if}
			</div>
			{#if named}<span class="name">{p.label}</span>{/if}
		</div>
	{/each}
</div>

<style>
	.pl {
		display: grid;
		gap: var(--space-4);
		width: 100%;
	}
	/* Dots over every part need their own room: without it they touch the drawing above the vowel take's line. */
	.dotted {
		margin-top: var(--space-12);
	}
	.part {
		position: relative;
		min-width: 0;
	}
	/* The counted wait's dots, in the gap above the track (the wizard's column gap is 0.875rem), so nothing below moves. */
	.beats {
		position: absolute;
		left: 0;
		right: 0;
		top: -12px;
		height: 8px;
		pointer-events: none;
	}
	.wire {
		position: absolute;
		top: 3px;
		height: 2px;
		background: var(--pl-track);
	}
	.beat {
		position: absolute;
		top: 0;
		width: 8px;
		height: 8px;
		margin-left: calc(-1 * var(--space-4));
		border-radius: 50%;
		background: var(--pl-track);
	}
	.beat.lit {
		background: var(--pl-fill);
	}
	.track {
		position: relative;
		height: 8px;
		border-radius: 999px;
		background: var(--pl-track);
		overflow: hidden;
	}
	.fill {
		height: 8px;
		background: var(--pl-fill);
		transition: width 0.06s linear;
	}
	.tick {
		position: absolute;
		top: 0;
		width: 2px;
		height: 8px;
		margin-left: -1px; /* space: half the 2 px tick, to centre it */
		background: var(--control-surface);
		opacity: 0.85;
	}
	.name {
		display: block;
		margin-top: var(--space-4);
		white-space: nowrap;
		font-size: var(--text-2);
		line-height: 1.3;
		color: var(--ink-tertiary);
	}
	.shrink .name {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.part.current .name {
		color: var(--ink-primary);
		font-weight: 600;
	}
	.holding .part.current .fill {
		animation: listening 1.6s ease-in-out infinite;
	}
	@keyframes listening {
		50% {
			opacity: 0.45;
		}
	}
	/* Under reduced motion the wait has no pulse: a distinct static fill instead (stripes), and the fill does not slide. */
	.reduced .fill {
		transition: none;
	}
	.reduced.holding .part.current .fill {
		animation: none;
		background: repeating-linear-gradient(135deg, var(--pl-fill) 0 4px, var(--pl-wash) 4px 8px);
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
		.holding .part.current .fill {
			animation: none;
			background: repeating-linear-gradient(135deg, var(--pl-fill) 0 4px, var(--pl-wash) 4px 8px);
		}
	}
</style>
