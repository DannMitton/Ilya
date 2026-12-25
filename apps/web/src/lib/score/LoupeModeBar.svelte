<script lang="ts">
	/*
	 * The Loupe's bar under the music: the pair that chooses Syllables or Corrections, the print's zoom on a phone, and the chevron that opens and closes the
	 * panel below. The pair is a tab list like the desk's own (`DeskHead.svelte`), but the two share one panel, so neither names a panel of its own.
	 */
	import { t, type Language } from '$lib/i18n';
	import { loupeZoom } from './loupe-fit.svelte';
	import { releasesFocus, type LoupeMode } from './loupe-panel.svelte';
	import { loupePrint } from './loupe-print.svelte';

	interface Props {
		mode: LoupeMode;
		/** Whether the panel is open. The chosen member is filled only then. */
		open: boolean;
		isPhone: boolean;
		/** The panel is moving: a second choice waits. */
		locked: boolean;
		language: Language;
		onmode: (mode: LoupeMode) => void;
		ontoggle: () => void;
	}
	let { mode, open, isPhone, locked, language, onmode, ontoggle }: Props = $props();
	const T = (key: string) => t(key, language);

	const MODES: readonly LoupeMode[] = ['syllables', 'corrections'];
	const modeLabel = (m: LoupeMode) => T(m === 'syllables' ? 'loupe.syllables' : 'loupe.station.corrections');

	function handleModeKeydown(event: KeyboardEvent): void {
		const at = MODES.indexOf(mode);
		const steps: Record<string, number> = { ArrowRight: (at + 1) % MODES.length, ArrowLeft: (at - 1 + MODES.length) % MODES.length, Home: 0, End: MODES.length - 1 };
		const next = steps[event.key];
		if (next === undefined) return;
		event.preventDefault();
		if (next === at || locked) return;
		onmode(MODES[next]);
		document.getElementById(`loupe-mode-${MODES[next]}`)?.focus();
	}
</script>

<div class="loupe-bar" class:phone={isPhone}>
	<div class="loupe-pair" role="tablist" aria-label={T('a11y.loupeModes')}>
		{#each MODES as m (m)}
			<button
				type="button"
				class="loupe-pair-member"
				class:chosen={mode === m && open}
				role="tab"
				id="loupe-mode-{m}"
				aria-selected={mode === m}
				tabindex={mode === m ? 0 : -1}
				onclick={(e) => {
					if (!locked) onmode(m);
					if (releasesFocus(e)) e.currentTarget.blur();
				}}
				onkeydown={handleModeKeydown}
			>
				{modeLabel(m)}
			</button>
		{/each}
	</div>
	<span class="loupe-bar-break" aria-hidden="true"></span>
	<div class="loupe-bar-right">
		{#if isPhone && loupePrint.hasScan()}
			<button type="button" class="loupe-action loupe-zoom" aria-label={T('loupe.zoomOut')} disabled={!loupeZoom.canOut || !loupePrint.reach.out} onclick={loupeZoom.zoomOut}><span aria-hidden="true">{'\u2212'}</span></button>
			<button type="button" class="loupe-action loupe-zoom" aria-label={T('loupe.zoomIn')} disabled={!loupeZoom.canIn || !loupePrint.reach.in} onclick={loupeZoom.zoomIn}><span aria-hidden="true">+</span></button>
		{/if}
		<button
			type="button"
			class="loupe-syl-toggle"
			aria-expanded={open}
			aria-controls="loupe-panel"
			aria-label={modeLabel(mode)}
			onclick={ontoggle}
		>
			<svg
				class="loupe-syl-chevron"
				class:expanded={open}
				width="10"
				height="10"
				viewBox="0 0 10 10"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			><polyline points="3,1.5 7,5 3,8.5" /></svg>
		</button>
	</div>
</div>

<style>
	.loupe-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin: 0 0 6px;
	}
	/* The desk's own pair (`DeskHead.svelte`), in this card's lettering. */
	.loupe-pair {
		display: inline-flex;
		flex: none;
		border: 1px solid var(--ink-primary);
		border-radius: 6px;
		overflow: hidden;
	}
	.loupe-pair-member {
		border: none;
		background: transparent;
		color: var(--ink-primary);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		padding: 0.3rem 0.7rem;
		cursor: pointer;
	}
	.loupe-pair-member + .loupe-pair-member {
		border-left: 1px solid var(--ink-primary);
	}
	.loupe-pair-member.chosen {
		background: var(--lavender-desk);
		cursor: default;
	}
	.loupe-pair-member:not(.chosen):hover {
		background: rgba(var(--ink-primary-rgb), 0.06);
	}
	.loupe-pair-member:focus-visible,
	.loupe-action:focus-visible,
	.loupe-syl-toggle:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}
	/* A phone's row is too narrow for all three: the pair and the chevron, then the zoom under them. */
	.loupe-bar-break {
		display: none;
	}
	.loupe-bar.phone {
		flex-wrap: wrap;
		justify-content: flex-start;
		row-gap: 0;
	}
	.loupe-bar.phone .loupe-bar-right {
		display: contents;
	}
	.loupe-bar.phone .loupe-syl-toggle {
		order: 1;
		margin-left: auto;
	}
	.loupe-bar.phone .loupe-bar-break {
		display: block;
		order: 2;
		flex-basis: 100%;
		height: 0;
	}
	.loupe-bar.phone .loupe-action {
		order: 3;
	}
	.loupe-bar-right {
		display: flex;
		align-items: center;
		margin-left: auto;
	}
	.loupe-action {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4em;
		min-width: 32px;
		padding: 0.3rem 6px;
		border: none;
		background: none;
		cursor: pointer;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		color: var(--ink-tertiary);
	}
	.loupe-zoom {
		font-size: var(--text-3);
		font-weight: 400;
	}
	.loupe-zoom:disabled {
		opacity: 0.35;
		cursor: default;
	}
	.loupe-action:hover:not(:disabled) {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}
	.loupe-syl-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 32px;
		border: none;
		background: none;
		padding: 0.3rem 8px;
		margin: 0;
		cursor: pointer;
		font: inherit;
	}
	/* Closed points down, open points up, as every station's chevron does. */
	.loupe-syl-chevron {
		flex-shrink: 0;
		transform: rotate(90deg);
		transition: transform 150ms ease;
		color: var(--ink-tertiary);
	}
	.loupe-syl-chevron.expanded {
		transform: rotate(-90deg);
	}
	@media (pointer: coarse) {
		.loupe-pair-member,
		.loupe-action,
		.loupe-syl-toggle {
			min-height: 44px;
		}
		.loupe-action,
		.loupe-syl-toggle {
			min-width: 44px;
		}
	}
</style>
