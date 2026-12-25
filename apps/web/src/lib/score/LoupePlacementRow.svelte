<!--
  LoupePlacementRow.svelte

  N.179 (QUEUE row 14; Dann 2026-10-01 02:42 and 02:43): the two verbs that
  replace the retired Start placement over. DESK DEFAULT PLACEMENT, reversible,
  for Dann's walk (the brief, item 4): a quiet row under the tray, a
  `Clear placements` pill that opens its three scopes in place, and a
  `Place from here` pill. Rounded ends, per the 2026-09-03 button ruling.

  It decides nothing: the page owns the presses (`+page.svelte`,
  `handleClearPlacements` and `handlePlaceFromHere`), pushes the undo entry,
  and writes. What a scope covers is `placement-scope.ts`'s.

  N.194 adds a third pill, the break button, whose state and press are
  `text/break-here.ts`'s. While it is off because the unit already ends in a
  break the engine took for itself, one line of reason shows beside it.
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
		/** N.194: the break button. Its state is computed in `text/break-here.ts` from the engine's verdict on the unit's last word. */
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
				class="loupe-place-pill is-scope"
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
		gap: 6px;
		margin-top: 8px;
	}
	.loupe-place-pill {
		border: 1px solid rgba(74, 69, 64, 0.35);
		border-radius: 999px;
		background: transparent;
		color: #4a4540;
		font-family: var(--font-sans, system-ui, sans-serif);
		font-size: 12px;
		line-height: 1;
		padding: 7px 12px;
		cursor: pointer;
	}
	.loupe-place-pill.is-scope {
		border-style: dashed;
	}
	.loupe-place-pill[aria-expanded='true'] {
		border-color: var(--lavender);
	}
	.loupe-place-pill:disabled {
		opacity: 0.4;
		cursor: default;
	}
	/* N.194 addendum: one line of reason beside the off break pill. Inside the row, so it is not part of the printed page. */
	.loupe-place-reason {
		align-self: center;
		color: #4a4540;
		font-family: var(--font-sans, system-ui, sans-serif);
		font-size: 12px;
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
			padding: 0 16px;
		}
	}
	@media print {
		.loupe-place-row {
			display: none !important;
		}
	}
</style>
