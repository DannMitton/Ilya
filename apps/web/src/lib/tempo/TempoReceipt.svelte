<script lang="ts">
	/**
	 * THE TEMPO RECEIPT (QUEUE row 48, ruled by Dann 2026-10-08 01:40): one row
	 * in the Input band under the SCORE receipt that reads the tempo and where
	 * it came from, in the ratified words `printed`, `estimated`, and `your
	 * tempo`, with a way into the control.
	 *
	 * ITS OWN COMPONENT, not a row inside `IntakePanel.svelte`: that file stood
	 * one line under the 1,000-line limit for a file with no ceiling
	 * (`scripts/ratchets.json:3`), so a row built inside it fails gate 8.
	 * Svelte scopes a rule to the file that writes the markup, so the receipt's
	 * look is `IntakePanel`'s `.intake-receipt` values written out again here, as
	 * that file says of its button family: change one and change both.
	 *
	 * SIGILS (`provenance.ts`): a printed tempo shows none (normal operation); the
	 * singer's tempo wears the torso (`user-override`); Ilya's estimate wears ≈,
	 * a text character like `ё`, decoded by `legend.tempo-estimated` as its title
	 * here, because no printed page carries this receipt.
	 *
	 * The change link is the ratified `tempo.change`; the receipt buttons are
	 * Clear and Replace, and neither says Change, so the control's own words
	 * stand in (the desk's default, row 48 review amendment 8).
	 */
	import { t, type Language } from '$lib/i18n';
	import { beatGlyph, beatName } from './beat-glyph';
	import { tempoFigure, tempoSource } from './singer-tempo';
	import { tempoUi } from './tempo-ui.svelte';
	import { loadNotationFont } from '$lib/score/notation-fonts';

	let { language }: { language: Language } = $props();

	/* The beat note is set in Finale Maestro (`.mus`). The face is registered only by `loadNotationFont`, which MELODY, the Loupe, and VOICE
	   call; the receipt registers it once it has a tempo to show. Without this, a browser that has not opened one of them draws two empty boxes (desk's Safari check on N.325). */
	$effect(() => {
		if (tempoUi.current) loadNotationFont().catch(() => {});
	});

	const r = $derived(tempoUi.current);
	const source = $derived(r ? tempoSource(r) : null);
	const figure = $derived(r ? tempoFigure(r) : '');
	/* A printed WORD is what the score prints, so the row leads with it, and its band follows in brackets as Ilya's reading of it, or the number printed beside it. */
	const word = $derived(r?.provenance === 'inferred' ? (r.printedText ?? r.term ?? '') : r?.provenance === 'encoded' && !/\d/.test(r.printedText ?? '') ? (r.printedText ?? '') : '');
	const label = $derived.by(() => {
		if (!r) return '';
		const mark = `${beatName(r.beatUnit, r.beatUnitDots, language)} = ${figure}`;
		return word ? `${word} (${mark})` : mark;
	});
</script>

{#if r && source}
	<div class="intake-receipt receipt-tempo">
		<span class="tag">{t('intake.tempo.label', language)}</span>
		<span class="line" class:worded={!!word} aria-label={label}>
			{#if word}<span aria-hidden="true">{`${word} (`}</span>{/if}<span class="mus" aria-hidden="true">{beatGlyph(r.beatUnit, r.beatUnitDots)}</span><span aria-hidden="true">{` = ${figure}${word ? ')' : ''}`}</span>
			<span class="source">
				{#if source === 'estimated'}<span class="sigil" title={t('legend.tempo-estimated', language)} data-sigil="estimated">{'≈'}</span>
				{:else if source === 'yours'}<svg class="sigil torso" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" data-sigil="torso"><title>{t('legend.user-override', language)}</title><path d="M8 1a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 14s-1 0-1-1 1-5 6-5 6 4 6 5-1 1-1 1H3z" /></svg>{/if}
				{t(`intake.tempo.${source}`, language)}
			</span>
		</span>
		<button type="button" class="receipt-btn" onclick={tempoUi.openControl}>{t('tempo.change', language)}</button>
	</div>
{/if}

<style>
	.intake-receipt {
		display: flex;
		flex-wrap: wrap; /* as the KEY row: the tempo is never cut short */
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

	/* A printed phrase can be long ("Andante con moto"), so its row wraps and hides nothing. */
	.intake-receipt .line.worded {
		white-space: normal;
	}

	.mus {
		font-family: var(--font-notation);
		font-size: 1.2em; /* type: a music glyph sits by the text it is in */
		vertical-align: -0.1em;
	}

	.source {
		margin-left: var(--space-4);
		font-size: var(--text-2);
		font-style: italic;
		color: var(--ink-tertiary);
	}

	.sigil {
		font-style: normal;
		margin-right: var(--space-2);
	}

	.torso {
		width: 11px;
		height: 11px;
		vertical-align: -1px;
		margin-right: var(--space-4);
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
		color: var(--ink-tertiary); /* 4.25 to 1 at 12 px before */
		cursor: pointer;
	}

	.receipt-btn:hover {
		color: var(--ink-primary);
	}
</style>
