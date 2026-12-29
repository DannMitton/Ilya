<!--
	VOICE'S OPENING: one thing on the screen, for a singer with no vowels recorded. Dann, 2026-12-29 15:20 UTC: "We want self-revelaing
	featurelessness." Press, and Ilya plays the example. While Ilya plays, the button is Ilya's squircle; at the singer's turn it becomes a circle
	(Dann, 15:25 UTC), and pressing the circle starts the test fry. It ends on a plain circle, which the recording screen can take up.

	The squircle that can be pressed is an exception to the shape vocabulary ("never a control"), made for this screen alone.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Italics from '$lib/components/Italics.svelte';
	import { t, type Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import { playExample } from './example-sound';
	import MicSign from './MicSign.svelte';
	import { outline, shapeAt } from './outline';

	let { language, onstart }: { language: Language; /** The singer's turn was taken. Runs inside the tap, so the microphone may open. */ onstart: () => void } = $props();

	const MORPH_MS = 500;
	/** What is on the screen: the invitation, the example's sung half, its fry, and the singer's turn. */
	let step = $state<'listen' | 'sung' | 'fry' | 'turn'>('listen');
	let shape = $state(0);
	let button: HTMLButtonElement | undefined = $state();
	let stop: () => void = () => {};
	let frame = 0;

	const WORDS = { listen: ['listen'], fry: ['fry', 'fryIs'], turn: ['turn', 'turnHow', 'turnKept'] } as const;
	const words = $derived(step === 'sung' ? 'listen' : step);
	const label = $derived(t(step === 'listen' ? 'opening.aria.listen' : step === 'turn' ? 'opening.aria.start' : 'opening.aria.stop', language));
	const drawn = $derived(shapeAt(shape));

	function yourTurn() {
		step = 'turn';
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (shape = 1);
		const from = performance.now();
		const tick = (now: number) => {
			const p = Math.min(1, Math.max(0, (now - from) / MORPH_MS));
			shape = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
			if (p < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	}

	function press() {
		if (step === 'turn') return onstart();
		stop();
		if (step !== 'listen') return void (step = 'listen');
		step = 'sung';
		stop = playExample(() => (step = 'fry'), yourTurn);
	}

	onMount(() => {
		button?.focus({ preventScroll: true });
		return () => {
			stop();
			cancelAnimationFrame(frame);
		};
	});
</script>

<div class="opening">
	<button type="button" class="one" aria-label={label} bind:this={button} onclick={press}>
		<svg viewBox="0 0 200 200" aria-hidden="true">
			<path class="fill" d={outline(drawn.n, drawn.r)} />
			<path class="ring" d={outline(drawn.n, drawn.r + 4.5)} />
			<path class="glyph" class:on={step === 'listen'} d="M87 74.5v51L120.5 100z" />
			<rect class="glyph" class:on={step === 'sung' || step === 'fry'} x="86" y="86" width="28" height="28" rx="3" />
			<g class="glyph" class:on={step === 'turn'}><MicSign /></g>
		</svg>
	</button>
	<div class="words">
		{#each Object.entries(WORDS) as [name, [title, ...lines]] (name)}
			<div class:on={words === name} aria-hidden={words !== name}>
				<h2>{t(`opening.${title}`, language)}</h2>
				{#each lines as line, i (line)}<p class:quiet={i > 0}><Italics text={ilyaItalic(t(`opening.${line}`, language))} /></p>{/each}
			</div>
		{/each}
	</div>
	<p class="sr-only" role="status">{step === 'listen' || step === 'sung' ? '' : WORDS[step].map((w) => t(`opening.${w}`, language)).join('. ')}</p>
</div>

<style>
	.opening {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		padding-top: var(--space-48);
	}
	.one {
		width: 200px;
		height: 200px;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		outline: none; /* the ring is drawn in the shape itself, below */
		-webkit-tap-highlight-color: transparent;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.fill {
		fill: var(--rose-jewel);
	}
	.ring {
		fill: none;
		stroke: var(--rose-ink);
		stroke-width: 3;
	}
	.one:focus-visible .ring {
		stroke: var(--ink-primary);
		stroke-width: 6;
	}
	.glyph {
		fill: var(--ink-on-jewel);
		color: var(--ink-on-jewel);
	}
	.words {
		display: grid;
		width: 100%;
		margin-top: var(--space-32);
		text-align: center;
	}
	.words > div {
		grid-area: 1 / 1;
	}
	/* The old sign and words leave in the first half of the change, and the new ones arrive in the second. */
	.glyph,
	.words > div {
		opacity: 0;
		transition: opacity 0.25s;
	}
	.glyph.on,
	.words > div.on {
		opacity: 1;
		transition-delay: 0.25s;
	}
	h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--display-1);
		font-weight: 300;
		line-height: 1.15;
		color: var(--rose-ink);
	}
	p {
		margin: var(--space-12) 0 0;
		font-family: var(--font-ui);
		font-size: var(--text-4);
		line-height: 1.4;
		color: var(--ink-primary);
		text-wrap: balance;
	}
	p.quiet {
		margin-top: var(--space-20);
		font-size: var(--text-3);
		color: var(--ink-secondary);
	}
	@media (max-width: 640px) {
		.one {
			width: 166px;
			height: 166px;
		}
		.opening {
			padding-top: var(--space-16);
		}
	}
	/* A phone on its side: the words stand beside the button, in view. */
	@media (max-height: 500px) and (min-width: 560px) {
		.opening {
			flex-direction: row;
			justify-content: center;
			gap: var(--space-40);
			padding-top: 0;
		}
		.one {
			flex: none;
			width: 48vh;
			height: 48vh;
		}
		.words {
			flex: 0 1 24rem;
			align-items: center;
			margin-top: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.glyph,
		.words > div {
			transition: none;
		}
	}
</style>
