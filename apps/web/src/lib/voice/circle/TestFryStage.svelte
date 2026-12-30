<!--
	THE TEST FRY, drawn as a vowel's take is (Dann 2026-12-29 ratified the circle; this carries it back to the step before the first vowel). Only the stages the test has: silence while
	Ilya listens to the room, a breath, and the fry. What passes and what fails is `test-fry.svelte.ts`'s. The disc carries the opening's microphone: there is no vowel yet.
	The fry here doesn't pulse, because the test says what it heard only at its end: an accepted fry draws the tick of a captured vowel in the disc, with one word, and only then does
	what comes next take the screen (Dann 2026-12-30: "Whats missing is some confirmation").
-->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import Italics from '$lib/components/Italics.svelte';
	import { t, type Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import { READINESS_CAPTURE_MS, READINESS_PREP_MS } from '../engine/readiness';
	import { playExample } from '../opening/example-sound';
	import MicSign from '../opening/MicSign.svelte';
	import type { createTestFry } from '../test-fry.svelte';
	import CircleFace, { AT_REST, type Frame } from './CircleFace.svelte';
	import { FULL, clamp, disc, ease, hueAlong, type Stretch } from './motion';
	import { say } from './words';

	let { fry, language, reducedMotion, seven, onward }: {
		fry: ReturnType<typeof createTestFry>;
		language: Language;
		reducedMotion: boolean;
		/** The opening led here, so an accepted fry is followed by what comes next: seven vowels. */
		seven: boolean;
		/** The way on, under the verdict. */
		onward: Snippet;
	} = $props();

	/** The round: silence takes the time the room needs, so its share is a drawn one. */
	const ROUND: readonly Stretch[] = [['silence', 2], ['breath', READINESS_PREP_MS / 1000], ['sound', READINESS_CAPTURE_MS / 1000]];
	const TOTAL = ROUND.reduce((n, [, s]) => n + s, 0);
	const T = (key: string) => t(key, language);
	const done = $derived(fry.step === 'done');
	/** An accepted fry's confirmation: long enough to see the tick and its word, and longer where a line of advice stands under them. */
	const CONFIRM_MS = 2200;
	const CONFIRM_EDGE_MS = 5000;
	let told = $state(false);
	$effect(() => {
		told = false;
		if (!done || !seven) return;
		const timer = setTimeout(() => (told = true), fry.marginal ? CONFIRM_EDGE_MS : CONFIRM_MS);
		return () => clearTimeout(timer);
	});
	/** The confirmation is on the screen. Where no "Seven vowels" follows, it stays until the singer continues. */
	const heard = $derived(done && !told);
	const word = $derived(
		heard ? say('success', language) : fry.step === 'quiet' ? say('silence', language) : fry.step === 'breathe' ? say('breathe', language) : fry.step === 'fry' ? say('fry', language) : done ? T('opening.seven') : fry.step === 'refused' ? say('notYet', language) : ''
	);
	const line = $derived(heard ? (fry.marginal ? T('calib.readiness.marginal') : '') : done ? T('opening.sevenHow') : fry.step === 'refused' ? say(fry.cues.now, language) : fry.step === 'no-mic' ? T('calib.readiness.noMic') : '');

	/** The example stops before the test listens again, and when the singer leaves: its own fry must not reach the microphone. */
	let stopExample: (() => void) | null = null;
	const quieten = () => {
		stopExample?.();
		stopExample = null;
	};
	const hear = () => {
		quieten();
		stopExample = playExample(() => {}, quieten);
	};
	const again = () => {
		quieten();
		fry.start();
	};

	/** Where the circle wants to be. */
	const goal = $derived.by(() => {
		const { within } = fry.line;
		const before = fry.step === 'fry' ? 5 : fry.step === 'breathe' ? 2 : 0;
		const span = fry.step === 'quiet' ? 2 : 3;
		if (!fry.running) return { r: FULL, p: 0, on: 0 };
		const r = fry.step === 'quiet' ? 24 : fry.step === 'breathe' ? 34 + 45 * ease(clamp(within)) : 56;
		return { r, p: (before + span * within) / TOTAL, on: 1 };
	});
	let f = $state.raw<Frame>(AT_REST);
	onMount(() => {
		let was = performance.now();
		let raf = 0;
		const frame = (now: number) => {
			const near = (a: number, b: number, tau: number) => (reducedMotion || Math.abs(b - a) < 0.05 ? b : a + (b - a) * (1 - Math.exp(-Math.max(0, now - was) / 1000 / tau)));
			const r = near(f.r, goal.r, 0.11);
			const p = goal.on && goal.p < f.p ? near(f.p * 100, goal.p * 100, 0.12) / 100 : goal.p; // Silence can start again: the line draws back
			if (r !== f.r || p !== f.p || goal.on !== f.on) f = { ...f, r, d: disc(r, 0, 0), p, on: goal.on };
			was = now;
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			quieten();
		};
	});
</script>

{#snippet face()}
	<CircleFace {f} hue={(p) => hueAlong(p, ROUND)}>
		{#snippet sign(where)}
			<g class="{where} mic" class:gone={done}><MicSign /></g>
			{#if done}<path class="{where} tick" d="M65 102.5 89 126.5 137 72.5" />{/if}
		{/snippet}
	</CircleFace>
{/snippet}

<div class="test" data-test-fry={fry.step} data-heard={heard || undefined}>
	{#if fry.running}
		<div class="circle grows" role="img" aria-label={T('calib.readiness.captureAria')}>{@render face()}</div>
	{:else if heard}
		<div class="circle">{@render face()}</div>
	{:else if !done}
		<button type="button" class="circle" aria-label={T('calib.roster.tryAgain')} onclick={again}>{@render face()}</button>
	{/if}
	<div class="words">
		<h2 id="wizard-title" class:sr-only={!word}>{word || T('calib.readiness.title')}</h2>
		{#if line}<p><Italics text={ilyaItalic(line)} /></p>{/if}
		{#if told && fry.marginal}<p class="quiet"><Italics text={ilyaItalic(T('calib.readiness.marginal'))} /></p>{/if}
		{#if !fry.running && !(heard && seven)}
			<div class="next">
				{#if fry.step === 'refused'}<button type="button" class="hear" onclick={hear}>{say('hear', language)}</button>{/if}
				{#if !done}<button type="button" class="again" onclick={again}>{T('calib.roster.tryAgain')}</button>{/if}
				{@render onward()}
			</div>
		{/if}
	</div>
</div>

<style>
	.test {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-12);
		width: 100%;
		padding-top: var(--space-8);
	}
	/* The recording circle's own size (`CircleStage.svelte`), so nothing jumps between the test and the first vowel. */
	.circle {
		flex: none;
		width: min(18rem, 72vw, 42vh);
		aspect-ratio: 1;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
	}
	button.circle {
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	/* From the opening's circle, which is smaller. */
	.grows {
		animation: grows 0.5s ease-out;
	}
	@keyframes grows {
		from {
			transform: scale(0.75);
		}
	}
	.out {
		color: var(--rose-ink);
	}
	.in {
		color: var(--ink-on-jewel);
	}
	.mic {
		transition: opacity 0.2s;
	}
	.gone {
		opacity: 0;
	}
	/* The tick of a captured vowel (`CircleStage.svelte`), at the disc's size. */
	.tick {
		fill: none;
		stroke: currentColor;
		stroke-width: 11;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 110;
		animation: draws 0.45s ease-out 0.25s backwards;
	}
	@keyframes draws {
		from {
			stroke-dashoffset: 110;
			opacity: 0;
		}
		1% {
			opacity: 1;
		}
	}
	.words {
		width: 100%;
		min-height: 7.5rem;
		text-align: center;
	}
	h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 2.75rem; /* type: the stage's one word, as on the recording circle */
		font-weight: 300;
		line-height: 1.15;
		color: var(--rose-ink);
	}
	p {
		margin: var(--space-8) auto 0;
		max-width: 30rem;
		font-size: var(--text-4);
		line-height: 1.4;
		text-wrap: balance;
	}
	.quiet {
		font-size: var(--text-3);
		color: var(--ink-secondary);
	}
	.next {
		display: flex;
		flex-flow: row wrap;
		align-items: center;
		justify-content: center;
		gap: var(--space-8) var(--space-16);
		margin-top: var(--space-20);
	}
	[data-test-fry='done'] .next {
		flex-direction: column;
	}
	/* The voice type, where it is asked here, has its own row. */
	[data-test-fry='refused'] .next > :global(:not(button)) {
		flex-basis: 100%;
		margin-top: var(--space-16);
	}
	.again {
		min-height: 44px;
		padding: var(--space-12) var(--space-24);
		border: 1px solid var(--stone-300);
		border-radius: 999px;
		background: transparent;
		color: var(--ink-secondary);
		font: inherit;
		font-size: var(--text-3);
		font-weight: 600;
		cursor: pointer;
	}
	/* As a vowel's own "Hear an example" (`CircleStage.svelte`). */
	.hear {
		flex-basis: 100%;
		min-height: 44px;
		padding: 0 var(--space-20);
		border: 0;
		background: none;
		color: var(--rose-ink);
		font: inherit;
		font-size: var(--text-4);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 3px solid var(--ink-primary);
		outline-offset: 4px;
	}
	@media (max-height: 800px) {
		.test {
			gap: var(--space-8);
			padding-top: 0;
		}
		.circle {
			width: min(16rem, 72vw, 38vh);
		}
		[data-test-fry='refused'] .circle {
			width: min(16rem, 72vw, 24vh);
		}
		.next {
			margin-top: var(--space-12);
		}
	}
	@media (max-width: 359px) {
		[data-test-fry='refused'] .circle {
			width: 15vh;
		}
		[data-test-fry='refused'] .next {
			margin-top: var(--space-4);
		}
	}
	/* A phone on its side: the word stands beside the circle, in view for the whole test. */
	@media (max-height: 500px) and (min-width: 560px) {
		.test {
			flex-direction: row;
			justify-content: center;
			gap: var(--space-32);
		}
		.circle,
		[data-test-fry='refused'] .circle {
			width: 48vh;
		}
		.words {
			min-height: 0;
		}
		/* As wide as the two rows of vowels, so the circle stands where the first take will have it. */
		.circle + .words {
			flex: 0 1 16.375rem;
		}
		[data-test-fry='refused'] .words {
			flex-basis: 30rem;
		}
		/* The voice type can stand under the buttons here, taller than the screen: the circle keeps to the top, beside its word. */
		[data-test-fry='refused'].test {
			align-items: flex-start;
		}
		.hear {
			flex-basis: auto;
			padding: 0;
		}
		/* The same advice beside the circle, under "Success", where no "Seven vowels" follows. */
		[data-heard] .circle + .words:has(> p) {
			flex-basis: 24rem;
			.next {
				margin-top: var(--space-8);
			}
		}
		/* A line of advice stands under "Seven vowels": longer lines and less air keep Continue in the panel. */
		.words:has(.quiet) {
			h2 {
				font-size: 2rem; /* type: the same word, where the screen is shortest */
			}
			p {
				max-width: none;
				margin-top: var(--space-4);
			}
			.next {
				margin-top: var(--space-8);
			}
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.mic {
			transition: none;
		}
		.tick,
		.grows {
			animation: none;
		}
	}
</style>
