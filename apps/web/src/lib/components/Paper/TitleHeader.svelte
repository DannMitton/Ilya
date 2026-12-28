<script lang="ts">
	/**
	 * The head of page 1 in TEXT, MELODY, and INSIGHTS: the sigil, the title, and who wrote what. Its height is measured and handed up,
	 * because a long title takes room from the lines below it.
	 */
	import { tick, type Snippet } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { MARGINS } from '$lib/page-config';
	import type { LegendItem } from '$lib/provenance';
	import type { PreparedSmuflFont } from '@ilya/score-parser';
	import LegendItems from './LegendItems.svelte';

	interface Props {
		title: string;
		/** What stands on screen for a title not given: the poem's first words. Absent, the prompt for one stands. Never printed. */
		standIn?: string;
		composer: string;
		poet: string;
		translator: string;
		opus: string;
		language: Language;
		onheightchange?: (height: number) => void;
		/**
		 * Colour of the sigil, "[Ilya]" (brackets and name). TEXT
		 * keeps the default sage; MELODY and Insights pass lavender or rose
		 * so the whole sigil harmonizes with their palette (Dann's rulings,
		 * 2026-07-12 and 2026-07-13). The sigil carries the name alone
		 * (N.202).
		 */
		markAccent?: string;
		/**
		 * Colour of the header rule beneath the metadata. TEXT keeps
		 * the default sage; MELODY and Insights pass lavender so the header
		 * harmonizes with the footer hairline (Dann's ruling, 2026-07-16).
		 */
		ruleAccent?: string;
		/**
		 * Colour of the metadata lines, the document's label ink. Every
		 * document's label ink is its own family at OKLCH L 0.420 (ruling 4
		 * of 4, 2026-09-13): Text keeps the default sage, MELODY passes
		 * lavender, Insights passes rose. It was `--ink-secondary` for every
		 * document until colour stage 4, 2026-09-14.
		 */
		labelInk?: string;
		/**
		 * N.94: one line under the metadata saying the page is in a key the
		 * singer chose, and from which key (drawing r4, plate 3; ruling 13 of
		 * 2026-08-07). Absent on every page as printed, so no other page moves.
		 * Several lines stand one under another: MELODY's placeholder line
		 * (QUEUE row 69) joins the key's. A bracketed vowel draws in the IPA face.
		 */
		note?: string | Array<string | null | undefined>;
		/**
		 * The MELODY legend (the stems key and, when present, the withheld-syllable
		 * sigla), drawn on the subtitle's line, right-aligned, at the subtitle's
		 * size and in small caps (walk finding 2026-10-09, `OPEN.md` "N.176,
		 * AMENDED 2026-10-09 01:27"). Absent on every other page, so no other
		 * header moves. Where the subtitle and the legend do not fit on one line
		 * the legend's items stack into short lines at the right, still above
		 * the rule.
		 */
		legendItems?: LegendItem[];
		/** The page's notation font, so the stems key draws with the same heads the stave does (N.176). */
		notationFont?: { prepared: PreparedSmuflFont; family: string } | null;
		/**
		 * Something that stands in the header's top-right corner, right-aligned to the
		 * content edge, in the same place on every page that has it (Insights' compass
		 * stave, 2026-10-09). The title and the metadata lines leave it room. Absent on
		 * every other page, so no other header moves.
		 */
		aside?: Snippet;
	}

	let { title, standIn = '', composer, poet, translator, opus, language, onheightchange, markAccent = 'var(--sage-ink)', ruleAccent = 'var(--sage)', labelInk = 'var(--sage-ink)', note = undefined, legendItems = [], notationFont = null, aside }: Props = $props();

	/**
	 * Line 1: COMPOSER (DATES)    OPUS
	 * Full formatted composer display name, then opus. Space-separated.
	 */
	const composerLine = $derived.by(() => {
		const parts: string[] = [];
		if (composer.trim()) parts.push(composer.trim().toUpperCase());
		if (opus.trim()) parts.push(opus.trim().toUpperCase());
		return parts.join(' | ');
	});

	/**
	 * Line 2: POET (DATES) | TRANSLATOR (DATES) (TRANSL.)
	 * Full formatted names with dates. Translator only when populated.
	 */
	const attributionLine = $derived.by(() => {
		const parts: string[] = [];
		if (poet.trim()) parts.push(poet.trim().toUpperCase());
		if (translator.trim()) parts.push(`${translator.trim().toUpperCase()} (${t('meta.transl', language)})`);
		return parts.join(' | ');
	});

	/**
	 * ONE LINE OR STACKED. The legend sits beside the subtitle when the subtitle's
	 * natural width, a gap, and the legend's one-line width all fit in the row,
	 * and stacks otherwise. Both widths are MEASURED from hidden probes that
	 * carry the live text and type, never estimated from the string, because the
	 * subtitle carries the singer's own voice name and the legend is bilingual.
	 */
	const LEGEND_GAP = 24;
	/** The corner slot's own width, so the title and the metadata leave exactly that much room. */
	let asideWidth = $state(0);
	let rowWidth = $state(0);
	let subtitleWidth = $state(0);
	let legendWidth = $state(0);
	let stackedWidth = $state(0);
	const fitsOneLine = $derived(subtitleWidth + LEGEND_GAP + legendWidth <= rowWidth);
	/* DESK DEFAULT, outside the ruling: where the subtitle does not fit WHOLE beside even
	   the stacked legend (the French line, or a long voice name), the legend takes its own
	   row under the subtitle, right-aligned and still above the rule, rather than the
	   subtitle being cut with an ellipsis. The subtitle carries the voice's name, and a
	   clipped name is information the old footer placement never cost. It is the same height
	   as stacking (two lines). */
	const stacked = $derived(rowWidth > 0 && !fitsOneLine && subtitleWidth + LEGEND_GAP + stackedWidth <= rowWidth);
	/* A subtitle long enough to wrap to a second line, whose last line leaves room for the
	   legend flush right after it (Dann, 2026-10-09): the legend stands on that line, so
	   it costs no row of its own. Measured from a hidden copy set at the row's width. */
	let wrapProbe = $state<HTMLElement | null>(null);
	let wrapLines = $state(1);
	let lastLineWidth = $state(0);
	$effect(() => {
		void rowWidth;
		void subtitleWidth;
		void composerLine;
		const probe = wrapProbe;
		if (!probe) return;
		let current = true;
		tick().then(() => {
			if (!current) return;
			const range = document.createRange();
			range.selectNodeContents(probe);
			const rects = [...range.getClientRects()].filter((r) => r.width > 0);
			const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
			if (tops.length === 0) return;
			wrapLines = tops.length;
			const last = Math.max(...tops);
			lastLineWidth = rects.filter((r) => Math.round(r.top) === last).reduce((n, r) => n + r.width, 0);
		});
		return () => {
			current = false;
		};
	});
	const wraps = $derived(rowWidth > 0 && !fitsOneLine && !stacked && wrapLines === 2 && lastLineWidth + LEGEND_GAP + legendWidth <= rowWidth);
	const below = $derived(rowWidth > 0 && !fitsOneLine && !stacked && !wraps);

	/** Measured height of this header, including all content and the rule. */
	let measuredHeight = $state(0);

	$effect(() => {
		if (measuredHeight > 0) {
			onheightchange?.(measuredHeight);
		}
	});
</script>

<header class="title-header" class:has-aside={!!aside} style:--aside-room="{asideWidth + 14}px" style:top="{MARGINS.vertical}px" style:left="{MARGINS.horizontal}px" style:right="{MARGINS.horizontal}px" bind:offsetHeight={measuredHeight}>
	{#if aside}<div class="header-aside" bind:clientWidth={asideWidth}>{@render aside()}</div>{/if}
	<div class="logo" style="color: {markAccent}">
		<span class="logo-bracket">[</span><span class="logo-name">Ilya</span><span class="logo-bracket">]</span>
	</div>

	<div class="song-title">
		{#if title.trim()}
			{title.trim()}
		{:else}
			<span class="placeholder-text" lang={standIn ? 'ru' : undefined}>
				{standIn || t('meta.title', language)}
			</span>
		{/if}
	</div>

	<div class="metadata-block" style="color: {labelInk}">
		{#if composerLine || attributionLine}
			{#if composerLine && legendItems.length > 0}
				<div class="subtitle-row" class:below class:wraps bind:clientWidth={rowWidth}>
					<div class="metadata-line sheet-label">{composerLine}</div>
					<div class="header-legend" class:stacked class:below class:wraps>
						<LegendItems items={legendItems} {notationFont} />
					</div>
					<div class="subtitle-probe wrap-probe sheet-label" aria-hidden="true" bind:this={wrapProbe} style:width="{rowWidth}px">{composerLine}</div>
					<span class="subtitle-probe sheet-label" aria-hidden="true" bind:clientWidth={subtitleWidth}>{composerLine}</span>
					<div class="header-legend legend-probe" aria-hidden="true" bind:clientWidth={legendWidth}>
						<LegendItems items={legendItems} {notationFont} />
					</div>
					<div class="header-legend legend-probe stacked-probe" aria-hidden="true" bind:clientWidth={stackedWidth}>
						<LegendItems items={legendItems} {notationFont} />
					</div>
				</div>
			{:else if composerLine}
				<div class="metadata-line sheet-label">{composerLine}</div>
			{/if}
			{#if attributionLine}
				<div class="metadata-line sheet-label">{attributionLine}</div>
			{/if}
		{:else}
			<div class="metadata-line sheet-label">
				<span class="placeholder-text">
					{t('meta.placeholderLine', language)}
				</span>
			</div>
		{/if}
	</div>

	{#each (Array.isArray(note) ? note : [note]).filter((n): n is string => !!n) as line, i (i)}
		<p class="header-note" style="color: {labelInk}">{#each line.split(/(\[[^\]]+\])/) as part, j (j)}{#if /^\[.+\]$/.test(part)}<span class="ipa">{part}</span>{:else}{part}{/if}{/each}</p>
	{/each}

	<div class="header-rule" style="border-bottom-color: {ruleAccent}"></div>
</header>

<style>
	.title-header {
		position: absolute;
	}

	/* ── The corner slot (Insights' compass stave) ─────────── */

	.header-aside {
		position: absolute;
		top: 0;
		right: 0;
	}

	.title-header.has-aside .song-title,
	.title-header.has-aside .metadata-block {
		margin-right: var(--aside-room, 0px);
	}

	/* ── The sigil at the head of the page: [Ilya] and nothing else (N.202) ── */

	.logo {
		display: inline-block;
		margin-bottom: var(--space-8);
		margin-left: -6px; /* space: the blank at the left of the bracket, taken back */
		color: var(--sage-ink);
		font-size: var(--text-5);
		line-height: 1;
	}

	.logo-bracket {
		font-family: var(--font-bracket);
	}

	.logo-name {
		font-family: var(--font-serif);
		font-style: italic;
	}

	/* ── Song title ────────────────────────────────────────── */

	.song-title {
		font-family: var(--font-serif);
		font-size: var(--text-6);
		font-weight: 400;
		color: var(--ink-primary);
		line-height: 1.2;
		margin-bottom: 6px; /* space: part of the 105 px head in page-config.ts */
	}

	/* ── Metadata block ────────────────────────────────────── */

	.metadata-block {
		margin-bottom: var(--space-8);
	}

	.metadata-line {
		/* The colour comes from `.metadata-block`, which carries `labelInk`. */
		line-height: 1.6;
		/* A ratified subtitle is never cut. Where it does not fit it wraps onto a second line, with no ellipsis, in every form. */
		white-space: normal;
		overflow-wrap: break-word;
		max-width: 100%;
	}

	/* ── The MELODY legend on the subtitle's line (walk finding 2026-10-09) ──
	   The subtitle keeps its own box and wraps where it must (step 7); the legend takes what it
	   needs at the right, at the subtitle's 14px and in small caps. Stacked, the
	   items are short lines at the right, and a long entry (the withheld-syllable
	   sentence) wraps inside 58 % of the row rather than pushing the subtitle out. */

	.subtitle-row {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--space-24);
	}

	.subtitle-row .metadata-line {
		flex: 1 1 0;
		min-width: 0;
	}

	.header-legend {
		--legend-font-size: var(--text-2);
		flex: none;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-4) var(--space-12);
		line-height: 1.6;
	}

	.header-legend:not(.stacked):not(.below):not(.wraps) {
		white-space: nowrap;
	}

	.header-legend.stacked {
		flex-direction: column;
		align-items: flex-end;
		gap: 0;
		max-width: 58%;
		text-align: right;
	}

	.subtitle-row.wraps {
		display: flow-root;
	}

	.subtitle-row.wraps .metadata-line {
		display: inline;
		white-space: normal;
		overflow: visible;
		text-overflow: clip;
	}

	.header-legend.wraps {
		float: right;
		margin-left: var(--space-24);
	}

	.subtitle-probe.wrap-probe {
		white-space: normal;
		left: 0;
	}

	.subtitle-row.below {
		flex-direction: column;
		align-items: stretch;
		gap: 0;
	}

	.subtitle-row.below .metadata-line {
		flex: none;
	}

	.header-legend.below {
		align-self: flex-end;
		flex-wrap: wrap;
		max-width: 100%;
	}

	/* Measuring only: invisible, out of flow, same type as what it stands for. */
	.subtitle-probe {
		position: absolute;
		visibility: hidden;
		white-space: nowrap;
		pointer-events: none;
	}

	.legend-probe {
		position: absolute;
		visibility: hidden;
		white-space: nowrap;
		pointer-events: none;
	}

	.stacked-probe {
		flex-direction: column;
		align-items: flex-end;
		gap: 0;
	}

	/* ── N.94: the chosen key, in the document's label ink ─── */

	.header-note .ipa {
		/* The staff's own vowel face, as the blank page sets the same vowel (`BlankState.svelte`). */
		font-family: 'IPA Vowel Sans', var(--font-sans);
	}

	.header-note {
		margin: 0 0 var(--space-8);
		font-family: var(--font-serif);
		font-size: var(--text-2);
		line-height: 1.4;
	}

	/* ── Sage horizontal rule ──────────────────────────────── */

	.header-rule {
		border-bottom: 1px solid var(--sage);
	}

	/* ── Placeholder text ──────────────────────────────────── */

	.placeholder-text {
		color: var(--ink-tertiary);
		font-style: italic;
	}

	@media print {
		.placeholder-text {
			display: none;
		}
	}

	/* N.73 portrait C, ruled by Dann 2026-08-18, retires the N.45 rule that
	   stood here. It hid this header on the phone with `visibility: hidden`,
	   on the reasoning that a phone showed a content view rather than a
	   picture of the printed page and the metadata was duplication.

	   Portrait C reverses that reasoning. The header block is named in the
	   ruling as part of the page's dress, the phone shows the page itself,
	   and the metadata is what a singer looking at a document expects to see
	   on it. The measurement note the rule carried is now in TitlePage's own
	   comment, where it belongs: `bind:offsetHeight` is a layout measurement
	   and the portrait scaling cannot move it. */
</style>
