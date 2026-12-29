<!--
  The quiet row under the syllables: Clear placements, which opens its three scopes in place; Place from here; and the break button.

  It decides nothing. The page owns the presses, pushes the undo entry, and writes. What a scope covers is `placement-scope.ts`'s, and the break
  button's state is `text/break-here.ts`'s. While that button is off because Ilya already breaks there, one line beside it says so.
-->
<script module lang="ts">
	import type { BreakControl } from '$lib/text/break-here';
	import type { ClearScope } from '$lib/score/placement-scope';

	/** What the loupe's placement row needs from the page. */
	export interface PlacementControls {
		onclear: (scope: ClearScope) => void;
		onfromhere: () => void;
		/** A note is selected, which the two narrow scopes need. */
		hasSelection: boolean;
		/** Something is placed, so there is something to clear. */
		canClear: boolean;
		/** A note is selected and the tray still holds a syllable. */
		canFromHere: boolean;
		/** The break button, whose state `text/break-here.ts` reads from the unit's last word. */
		break: BreakControl;
	}
</script>

<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import { CLEAR_SCOPES } from '$lib/score/placement-scope';

	let { placement, language }: { placement: PlacementControls; language: Language } = $props();

	let scopesOpen = $state(false);

	function clear(scope: (typeof CLEAR_SCOPES)[number]): void {
		scopesOpen = false;
		placement.onclear(scope);
	}
</script>

<!-- No group name: each button names itself, and the row once took Clear's name for all three. -->
<div class="loupe-place-row">
	<button
		type="button"
		class="loupe-place-pill"
		aria-expanded={scopesOpen}
		disabled={!placement.canClear}
		onclick={() => (scopesOpen = !scopesOpen)}>{t('loupe.place.clear', language)}</button
	>
	{#if scopesOpen && placement.canClear}
		{#each CLEAR_SCOPES as scope (scope)}
			<button
				type="button"
				class="loupe-place-pill"
				disabled={scope !== 'all' && !placement.hasSelection}
				onclick={() => clear(scope)}>{t(`loupe.place.scope.${scope}`, language)}</button
			>
		{/each}
	{/if}
	<button type="button" class="loupe-place-pill" disabled={!placement.canFromHere} onclick={placement.onfromhere}
		>{t('loupe.place.fromHere', language)}</button
	>
	<button
		type="button"
		class="loupe-place-pill"
		disabled={placement.break.state === 'off'}
		onclick={placement.break.onbreak}
		>{t(placement.break.state === 'remove' ? 'loupe.place.breakRemove' : 'loupe.place.breakAfter', language)}</button
	>
	{#if placement.break.state === 'off' && placement.break.implied}
		<span class="loupe-place-reason" role="note">{t('loupe.place.breakImplied', language)}</span>
	{/if}
</div>

<style>
	.loupe-place-row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
		margin-top: var(--space-8);
	}
	.loupe-place-pill {
		border: 1px solid rgba(var(--ink-secondary-rgb), 0.35);
		border-radius: 999px;
		background: transparent;
		color: var(--ink-secondary);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1;
		padding: var(--space-8) var(--space-12);
		cursor: pointer;
	}
	.loupe-place-pill[aria-expanded='true'] {
		border-color: var(--lavender);
	}
	.loupe-place-pill:disabled {
		opacity: 0.4;
		cursor: default;
	}
	/* One line of reason beside the break button when it is off. It is inside the row, so it does not print. */
	.loupe-place-reason {
		align-self: center;
		color: var(--ink-secondary);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1.2;
	}
	.loupe-place-pill:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 1px;
	}
	/* The touch floor, as the syllable strip keeps it. */
	@media (pointer: coarse) {
		.loupe-place-pill {
			min-height: 44px;
			padding: 0 var(--space-16);
		}
	}
	@media print {
		.loupe-place-row {
			display: none !important;
		}
	}
</style>
