<!--
	WaitBar: the score reader's wait as the shared progress line (`ProgressLine.svelte`), with the step under way named beneath it.
	Drawn twice from the one `readingWait` state: on the Paper's squircle (`ReadingWait.svelte`, decorative there, because the squircle is a
	button on Text and hidden elsewhere) and in the CONTROLS drawer (`ScoreUploader.svelte`, the one exposed progressbar, with the reading line
	above it). Words come from numbers at render, so a language switch mid-wait changes them (N.167).
-->
<script lang="ts">
	import type { Language } from '$lib/i18n';
	import ProgressLine from './ProgressLine.svelte';
	import { placeFill } from './progress-line';
	import { stepLine, waitLine, waitParts } from '$lib/omr/wait';
	import { readingWait } from '$lib/omr/reading-wait.svelte';

	let {
		language,
		tone = 'sage',
		decorative = false,
		withLine = false,
		centred = false
	}: { language: Language; tone?: 'sage' | 'lavender' | 'rose'; decorative?: boolean; withLine?: boolean; centred?: boolean } = $props();

	const s = $derived(readingWait.state);
	const shape = $derived(waitParts(s, language));
	const placed = $derived(placeFill(shape.parts, s.fill));
	const line = $derived(waitLine(s, language));
	const step = $derived(stepLine(s, language));
</script>

<div class="wait-bar" class:centred data-tone={tone}>
	{#if withLine}<span class="wait-title">{line}</span>{/if}
	<ProgressLine
		parts={shape.parts}
		current={placed.current}
		within={placed.within}
		ticks={shape.ticks}
		pulse={s.pulse}
		label={line}
		valueText={step ?? line}
		{tone}
		columns="shrink"
		{decorative}
	/>
	<span class="wait-step" class:pulse={s.pulse} aria-hidden="true">{#if step}<span class="dot"></span>{step}{/if}</span>
</div>

<style>
	.wait-bar {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		width: 100%;
		text-align: left;
	}
	.wait-title {
		font-size: var(--text-2);
		line-height: 1.3;
		color: var(--ink-primary);
	}
	.wait-step {
		display: flex;
		gap: var(--space-8);
		min-height: 1.2em;
		font-size: var(--text-2);
		line-height: 1.3;
		color: var(--ink-secondary);
	}
	.dot {
		flex: none;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		margin-top: 0.45em; /* space: centres the dot on its first line */
		align-self: flex-start;
		background: var(--sage-jewel);
	}
	[data-tone='lavender'] .dot {
		background: var(--lavender-jewel);
	}
	[data-tone='rose'] .dot {
		background: var(--rose-jewel);
	}
	.centred .wait-step {
		justify-content: center;
		text-align: left;
	}
	.pulse .dot {
		animation: dot 1.6s ease-in-out infinite;
	}
	@keyframes dot {
		50% {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pulse .dot {
			animation: none;
		}
	}
</style>
