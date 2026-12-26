<script lang="ts">
	/**
	 * PLAYBACK OF THE PAGE (N.152, asked for by Dann 2026-09-17, back on the list 2026-12-25): a singer choosing a song hears its
	 * voice line on a phone or at a desk, without going to a piano.
	 *
	 * At rest it is one button, Play. Pressed, it opens into the player: back one measure, play or pause, forward one measure, the measure, the click track, the count-in.
	 * It stands on the desk under the last sheet and stays at the foot of the window as the page scrolls (`position: sticky`), so it
	 * moves no sheet, and it never prints. The arrows go one measure at a press and keep going while pressed.
	 *
	 * What sounds, in what order, and at what tempo: `playbackOf` in `@ilya/score-parser`. The state: `playback-ui.svelte.ts`.
	 */
	import { onDestroy, untrack } from 'svelte';
	import { playbackOf, type ParsedScore } from '@ilya/score-parser';
	import { t, tv, type Language } from '$lib/i18n';
	import { createPressAndHold } from '$lib/score/press-and-hold';
	import { createFollower, type Follower } from './follow';
	import { playbackUi as ui } from './playback-ui.svelte';
	import { onQuiet } from './quiet';

	interface Props {
		language: Language;
		/** The score as the page prints it, verses and all (`MelodyPages.render`). */
		score: ParsedScore;
		/** Names the song, so another one opens at its own beginning. */
		song: string;
		/** The drawn pages: a redraw takes the mark with it. */
		pages: readonly string[] | null;
	}
	let { language, score, song, pages }: Props = $props();
	const T = (key: string) => t(key, language);

	const playback = $derived(playbackOf(score));
	$effect(() => {
		const now = playback;
		const key = song;
		untrack(() => ui.take(now, key));
	});

	const { onhold, stopHold } = createPressAndHold();
	let follower: Follower | null = null;
	$effect(() => {
		void pages;
		const { cue, near, moves } = ui;
		if (near) follower ??= createFollower();
		follower?.mark(cue, near, moves);
	});
	const release = onQuiet(ui.pause);
	onDestroy(() => {
		stopHold();
		release();
		ui.close();
		follower?.destroy();
	});

	let toggleEl: HTMLButtonElement | undefined = $state();
	let pill: HTMLButtonElement | undefined = $state();
	/* The pressed button is replaced by the one that takes its place, so the keyboard keeps its. */
	function start() {
		ui.start();
		requestAnimationFrame(() => toggleEl?.focus({ preventScroll: true }));
	}
	function close() {
		ui.close();
		requestAnimationFrame(() => pill?.focus({ preventScroll: true }));
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		e.stopPropagation();
		close();
	}

	const number = $derived(ui.here?.number ?? '');
	/** What the field showed when the singer entered it: the song plays on, and must not write over what they type. */
	let typing = $state<string | null>(null);
	function go(e: Event) {
		const field = e.currentTarget as HTMLInputElement;
		if (!ui.goTo(field.value)) field.value = number;
	}
</script>

<div class="playback" class:open={ui.open}>
	{#if ui.open}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -- Escape folds the group away from any control in it -->
		<div class="player" role="group" aria-label={T('play.region')} {onkeydown}>
			<div class="row">
				<button type="button" class="key" aria-label={T('play.back')} title={T('play.back')} onclick={ui.back} onpointerdown={onhold(ui.back)}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14L3 12zM21 5v14l-9-7z" /></svg>
				</button>
				<button type="button" class="key main" aria-label={T(ui.playing ? 'play.pause' : 'play.play')} title={T(ui.playing ? 'play.pause' : 'play.play')} onclick={ui.toggle} bind:this={toggleEl}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d={ui.playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M8 5v14l11-7z'} /></svg>
				</button>
				<button type="button" class="key" aria-label={T('play.forward')} title={T('play.forward')} onclick={ui.forward} onpointerdown={onhold(ui.forward)}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14l9-7zM3 5v14l9-7z" /></svg>
				</button>
				<label class="measure">
					<span aria-hidden="true">{T('play.measureShort')}</span>
					<input
						type="text"
						inputmode="numeric"
						autocomplete="off"
						aria-label={T('play.measure')}
						value={typing ?? number}
						onfocus={(e) => {
							typing = number;
							e.currentTarget.select();
						}}
						onblur={() => (typing = null)}
						onchange={go}
						onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
					/>
				</label>
				<button type="button" class="switch" aria-pressed={ui.click} onclick={ui.switchClick}>{T('play.click')}</button>
				<button type="button" class="switch" aria-pressed={ui.countIn} onclick={ui.switchCountIn}>{T('play.countIn')}</button>
				<button type="button" class="key close" aria-label={T('play.close')} title={T('play.close')} onclick={close}>
					<svg class="line" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
				</button>
			</div>
			<p class="rests" role="status">{#if ui.entersIn}{tv('play.entersIn', language, { n: ui.entersIn })}{/if}</p>
		</div>
	{:else}
		<button type="button" class="pill" onclick={start} bind:this={pill}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
			{T('play.play')}
		</button>
	{/if}
</div>

<style>
	/* As wide as the sheet and no taller than its button, with the page live on both sides of it. */
	.playback {
		position: sticky;
		bottom: 0;
		z-index: 40;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--sheet-width, 816px);
		display: flex;
		justify-content: center;
		pointer-events: none;
		font-family: var(--font-sans);
		color: var(--ink-primary);
	}

	.pill,
	.player {
		pointer-events: auto;
		border: 1px solid var(--lavender-jewel);
		box-shadow: var(--float-shadow);
	}

	.pill {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 48px;
		padding: 0 1.3rem 0 1rem;
		border-radius: 999px;
		background: var(--lavender-jewel);
		color: #fff;
		font: inherit;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
	}

	.player {
		box-sizing: border-box;
		max-width: 100%;
		padding: 0.4rem 0.5rem;
		border-radius: var(--float-radius);
		background: var(--paper-cream);
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.3rem;
	}

	svg {
		display: block;
		width: 24px;
		height: 24px;
		fill: currentColor;
	}

	svg.line {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}

	.key {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--lavender-ink);
		cursor: pointer;
		touch-action: manipulation;
		-webkit-user-select: none;
		user-select: none;
		-webkit-touch-callout: none;
	}

	.key.main {
		background: var(--lavender-jewel);
		color: #fff;
	}

	@media (hover: hover) {
		.key:not(.main):hover {
			background: var(--lavender-wash);
		}
	}

	.measure {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		margin-left: 0.4rem;
	}

	/* 16 px, or an iPhone zooms the page when the field takes the keyboard. */
	input,
	.switch {
		box-sizing: border-box;
		min-height: 44px;
		border: 1px solid var(--lavender-jewel);
		border-radius: var(--float-radius);
		background: #fff;
		color: inherit;
		font: inherit;
		font-size: 16px;
	}

	input {
		width: 3.2rem;
		padding: 0 0.2rem;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}

	.switch {
		flex: none;
		min-width: 44px;
		padding: 0 0.6rem;
		cursor: pointer;
		touch-action: manipulation;
	}

	.switch[aria-pressed='true'] {
		background: var(--lavender-jewel);
		color: #fff;
	}

	.pill:focus-visible,
	.key:focus-visible,
	input:focus-visible,
	.switch:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
	}

	.rests {
		margin: 0;
		text-align: center;
		font-size: 0.85rem;
	}

	.rests:not(:empty) {
		padding: 0.2rem 0 0.1rem;
	}

	/* A phone has no room for all of it in one row: the measure and the two switches take a second. */
	@media (max-width: 480px) {
		.row {
			flex-wrap: wrap;
			justify-content: center;
			max-width: 17rem;
		}
		/* Ends the first row after Close, however wide the measure's label is. */
		.row::after {
			content: '';
			order: 1;
			flex-basis: 100%;
		}
		.close {
			order: 1;
		}
		.measure {
			order: 2;
			margin-left: 0;
		}
		.switch {
			order: 2;
			padding: 0 0.35rem;
			font-size: 0.875rem;
		}
	}

	:global(rect[data-playback-mark]) {
		fill: var(--lavender);
		fill-opacity: 0.32;
		pointer-events: none;
	}

	@media print {
		.playback,
		:global(rect[data-playback-mark]) {
			display: none;
		}
	}
</style>
