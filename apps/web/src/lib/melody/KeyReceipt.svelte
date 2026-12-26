<script lang="ts">
	/**
	 * THE KEY RECEIPT (N.94, transposition on demand; ruled by Dann 2026-11-25 01:45, strings 2026-11-26 09:35): one row in the
	 * Input band under the TEMPO and CLEF receipts, because the receipts are where Ilya lists what it read off the score and lets
	 * the singer change it. It replaces the key line that stood at the foot of the Piece band.
	 *
	 * As printed it reads "D major  printed" with "Try another key", which opens the ruler over MELODY and, on a phone, lowers the
	 * drawer first. Transposed it reads "C major  transposed" with "As printed" ALONE, which returns in one tap (Dann 2026-11-26,
	 * ruling 22: "Leave it"). A score that states no mode names its key signature instead ("1 sharp"), and in French the label is
	 * then « Armure », not « Tonalité » (Dann 2026-11-26, route 1). Both nouns are feminine, so « imprimée » and « transposée » serve both.
	 *
	 * ITS OWN COMPONENT for the reason `TempoReceipt.svelte` gives. Svelte scopes a rule to the file that writes the markup, so the
	 * look is `IntakePanel`'s `.intake-receipt` values written out again: change one and change both. The one departure is that this
	 * row may wrap: « Essayer une autre tonalité » is longer than any other receipt's button, and the key must never be cut short.
	 */
	import { t, type Language } from '$lib/i18n';
	import { isHome, keyWords, stopKey } from './transposition-ruler';
	import type { TranspositionRulerState } from './transposition-ruler-state.svelte';

	let { keyRuler, language }: { keyRuler: TranspositionRulerState; language: Language } = $props();

	const printed = $derived(keyRuler.printed);
	const transposed = $derived(!!printed && !isHome(keyRuler.choice, printed));
	const key = $derived(printed ? keyWords(transposed ? stopKey(keyRuler.choice!, printed) : printed, language) : '');
</script>

{#if printed}
	<div class="intake-receipt receipt-key">
		<span class="tag">{t(printed.mode ? 'intake.key.label' : 'intake.key.labelSignature', language)}</span>
		<span class="line">{key} <span class="source">{t(transposed ? 'intake.key.transposed' : 'intake.key.printed', language)}</span></span>
		{#if transposed}
			<button type="button" class="receipt-btn" onclick={() => keyRuler.use(null)}>{t('key.band.backToPrinted', language)}</button>
		{:else}
			<button type="button" class="receipt-btn" onclick={() => keyRuler.tryAnother()}>{t('key.band.try', language)}</button>
		{/if}
	</div>
{/if}

<style>
	.intake-receipt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--space-8);
		min-height: 44px;
		border-bottom: 1px solid rgba(var(--ink-primary-rgb), 0.08);
	}

	.intake-receipt .tag {
		font-family: var(--font-mono);
		font-size: var(--text-1);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-tertiary);
		flex: none;
		min-width: 62px;
		padding: var(--space-8) 0;
	}

	.intake-receipt .line {
		flex: 1 0 auto;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		white-space: nowrap;
	}

	.source {
		margin-left: var(--space-4);
		font-size: var(--text-2);
		font-style: italic;
		color: var(--ink-tertiary);
	}

	.receipt-btn {
		flex: none;
		min-height: 44px;
		margin-left: auto;
		padding: 0 var(--space-8);
		border: none;
		background: transparent;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		color: var(--ink-tertiary);
		cursor: pointer;
	}

	.receipt-btn:hover {
		color: var(--ink-primary);
	}
</style>
