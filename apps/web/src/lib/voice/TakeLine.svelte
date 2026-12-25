<!--
	THE TAKE LINE (N.203 lane 59 Step 3). One line for a whole take, in named parts, in proportion: Breathe, Sing, Shape, Fry for a vowel (2, 4, 2, 4), then two more Fry samples, each after a short unnamed silence (2, 4, 2, 4).
	It replaces the single bar and the spoken count (Dann 2026-11-15 18:54, 2026-11-16 00:42). Since lane 147 it is the shared progress line
	(`components/ProgressLine.svelte`) in rose, with every label whole: same parts, weights, colours, and `holding` pulse as before. The ritual drives
	it here; lane 60's test fry drives it from its own clock with three parts (Quiet, Breathe, Fry).
-->
<script lang="ts">
	import ProgressLine from '$lib/components/ProgressLine.svelte';
	import type { LineDots } from '$lib/components/progress-line';
	import type { TakePart } from './take-line';

	let {
		parts,
		current,
		within,
		holding = false,
		label,
		reducedMotion = false,
		beats,
		dots,
		valueText
	}: {
		parts: readonly TakePart[];
		/** The id of the part the take is in, or null before it begins. */
		current: string | null;
		/** How far through that part, 0 to 1. */
		within: number;
		/** The wait for steady fry: the current part is held, not advancing. */
		holding?: boolean;
		/** The progressbar's accessible name. */
		label: string;
		reducedMotion?: boolean;
		/** Lane 170: a counted part (the test fry's Breathe): dots above its track, lit with the clicks. */
		beats?: { part: string; count: number; lit: number };
		/** The vowel take's dots, one a second in every part (`take-line.ts` `takeDots`). */
		dots?: Readonly<Record<string, LineDots>>;
		/** The current part in words, where its label is not enough (which fry sample of three). */
		valueText?: string;
	} = $props();
</script>

<ProgressLine {parts} {current} {within} pulse={holding} {label} {reducedMotion} tone="rose" columns="whole" kind="take-line" {beats} {dots} {valueText} />
