<script lang="ts">
	import type { ResolvedGloss } from '$lib/text/gloss-edit';
	/**
	 * The reading aid (N.73 portrait C, ruled by Dann 2026-08-18, rulings 4
	 * and 5).
	 *
	 * THIS IS NOT THE PAGE AND MUST NEVER LOOK LIKE ONE. Ruling 5: no shadow,
	 * no page edges, no header block, no colophon, and nothing on it prints.
	 * The page owns its dress exclusively. The label says so in words as well,
	 * because a singer who mistakes this for the artefact has been misled by
	 * the tool.
	 *
	 * It renders the SAME word stacks the page renders, through the same
	 * VerseLine and WordStack, so the IPA still comes verbatim from the
	 * GraysonEngine and the clitic and reconstitution rules are not written
	 * twice. Only the dress and the size differ.
	 */
	import type { LineData, WordStackData } from '$lib/types';
	import type { NotationPreferences } from '@ilya/phonology';
	import { t, type Language } from '$lib/i18n';
	import { groupIntoVerses } from '$lib/reading-aid';
	import { buildProvenanceLegend } from '$lib/provenance';
	import VerseLine from './Paper/VerseLine.svelte';
	import LegendItems from './Paper/LegendItems.svelte';

	interface Props {
		lines: LineData[];
		notationPrefs: NotationPreferences;
		language: Language;
		showStressDiacritics?: boolean;
		spotReconstitution?: Map<string, boolean>;
		glossOverrides?: Map<string, ResolvedGloss>;
		/** Return to the page. */
		onreturn: () => void;
		/** A phone held upright (lane 148 fix 2): the notice under the label names the phone, so it shows there only. */
		phone?: boolean;
		/** Lane 164 (Dann 2026-12-17, "wire the tap before the beta"): a tap on a word opens its card, as on the page. */
		onwordclick?: (word: WordStackData) => void;
		/** The tapped word's `"lineIndex-wordIndex"`, so the aid marks the same word the card names. */
		selectedKey?: string | null;
	}

	let {
		lines,
		notationPrefs,
		language,
		showStressDiacritics = false,
		spotReconstitution,
		glossOverrides,
		onreturn,
		phone = false,
		onwordclick,
		selectedKey = null,
	}: Props = $props();

	/**
	 * The poem's verses, taken from the singer's own blank lines.
	 *
	 * The grouping is plain TypeScript in `$lib/reading-aid` so a gate can
	 * reach it. `endsStanza` is set once, in `processText`, from the raw
	 * input. A poem pasted as one block is one verse, which is why a document
	 * with no blank lines still closes with an end mark.
	 */
	const verses = $derived(groupIntoVerses(lines));

	/** The key to the small marks, built as the page's footer builds it (lane 201): the marks show here, so their key does too. */
	const legendItems = $derived(buildProvenanceLegend(lines, language, spotReconstitution, false, glossOverrides));
</script>

<section class="reading-aid" lang={language === 'fr' ? 'fr' : 'en'}>
	<!-- Lane 158 (Dann 2026-12-15): on a phone held upright the band carries the second way to the page, turning sideways, as a small
	     line under its name. The name stays THE PAGE alone (aria-label); the line is the button's description. -->
	<button class="aid-return" type="button" onclick={onreturn} aria-label={t('portrait.thePage', language)} aria-describedby={phone ? 'aid-sideways' : undefined}>
		<span class="aid-return-name"><span class="aid-return-chevron" aria-hidden="true">&lsaquo;</span>{t('portrait.thePage', language)}</span>
		{#if phone}<span class="aid-sideways" id="aid-sideways">{t('aid.phoneNotice', language)}</span>{/if}
	</button>

	<p class="aid-label">{t('aid.label', language)}</p>
	{#if legendItems.length > 0}<div class="aid-legend"><LegendItems items={legendItems} /></div>{/if}

	<div class="aid-scroll">
		{#each verses as verse, verseIndex}
			{#each verse as line (line.lineNumber)}
				<div class="aid-line">
					<VerseLine
						words={line.words}
						{notationPrefs}
						{showStressDiacritics}
						{language}
						{spotReconstitution}
						{glossOverrides}
						{onwordclick}
						{selectedKey}
					/>
				</div>
			{/each}

			<p class="aid-end">
				{t('aid.endOfVerse', language).replace('%s', String(verseIndex + 1))}
			</p>

			{#if verseIndex < verses.length - 1}
				<hr class="aid-rule" />
			{/if}
		{/each}
	</div>
</section>

<style>
	/* Full bleed, no edges, no radius, no shadow. A page has margins and a
	   boundary; this has neither, which is the fastest way to tell them
	   apart without reading a word. */
	.reading-aid {
		width: 100%;
		background: var(--paper-light, #F5F1E8);
		display: flex;
		flex-direction: column;
	}

	/* ── The return action ─────────────────────────────────── */

	.aid-return {
		flex: 0 0 auto;
		width: 100%;
		border: none;
		border-radius: 0;
		/* Sage, TEXT's own hue (lane 158; Dann 2026-12-15 found the black band too heavy): the jewel tier, the language pill's
		   fill, with cream at 5.29:1. */
		background: var(--sage-jewel, #45693C);
		color: var(--paper-cream, #F0EBE0);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		/* 0.9rem either side of a 0.85rem line clears the 44px floor. */
		padding: 0.9rem 0;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
	}

	.aid-return-chevron {
		margin-right: 0.4em;
	}

	.aid-return-name,
	.aid-sideways {
		display: block;
	}

	/* The sideways line: cream on sage jewel, 5.29:1, so AA at any size. Sentence case and plain spacing, so it reads as a
	   note under the band's name and not as a second name. */
	.aid-sideways {
		margin-top: 0.2rem;
		font-size: 0.75rem;
		font-weight: 400;
		letter-spacing: 0.01em;
		text-transform: none;
	}

	.aid-return:focus-visible {
		outline: 2px solid var(--paper-cream, #F0EBE0);
		outline-offset: -4px;
	}

	/* ── The label that says what this is ──────────────────── */

	.aid-label {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: 0.7rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ink-tertiary, #6A655F);
		text-align: center;
		margin: 0;
		padding: 0.75rem 1rem 0.25rem;
	}

	/* At 13 px: the page's 9.5 px is for print, and this is read on a phone. */
	.aid-legend {
		--legend-font-size: 13px;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem 0.9rem;
		padding: 0.35rem 1.25rem 0;
	}

	/* ── The stacks ────────────────────────────────────────── */

	.aid-scroll {
		padding: 0.5rem 1.25rem 2rem;
	}

	/* VerseLine reads --row-gap for the space between wrapped rows. The page
	   sets it per page from its own row arithmetic; the aid has no rows to
	   budget, so it sets a reading gap once. */
	.aid-line {
		--row-gap: 14px;
		margin-bottom: 0.9rem;
	}

	.aid-rule {
		border: 0;
		border-top: 1px solid var(--color-border, #d6d3d1);
		margin: 0 0 1.25rem;
	}

	.aid-end {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: 0.7rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-tertiary, #6A655F);
		text-align: center;
		margin: 0;
		padding: 0.5rem 0 1rem;
	}

	/* NOTHING ON THE AID PRINTS (ruling 5). +page.svelte hides it too; this
	   is the component's own guarantee, so the rule travels with the file. */
	@media print {
		.reading-aid {
			display: none !important;
		}
	}
</style>
