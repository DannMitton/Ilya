<script module lang="ts">
	import type { PageSize, LineData } from '$lib/types';
	import type { Language } from '$lib/i18n';
	import type { InputView } from '$lib/text/input-views.svelte';
	import type { LegendItem } from '$lib/provenance';
	import type { WordDrawing } from './VerseLine.svelte';

	/** What every Text page is handed, page 1 and the pages after it. */
	export interface VerseSheetProps {
		lines: LineData[];
		language: Language;
		/** How every word on the sheet is drawn. */
		drawing: WordDrawing;
		pageSize: PageSize;
		totalPages: number;
		legendItems: LegendItem[];
		/** Which text the page prints, `shown` in `+page.svelte`; the running head's tab name follows it (`text/text-header.ts`). */
		witness?: InputView;
		/** Whether the document prints any line at all; with none the tab name is the bare `tab.text`. */
		documentHasLines?: boolean;
		/** The content window's top and bottom (px from the sheet's edges) and the gap between rows, from the measured fit. */
		contentTop: number;
		contentBottom: number;
		rowGap: number;
	}
</script>

<script lang="ts">
	/*
	 * One sheet of the Text document: the paper, the window of verse rows, and the footer (N.204, entry 28). `TitlePage` and
	 * `SubsequentPage` each hand it the head they print, and page 1 its blank state, so the two pages cannot drift apart.
	 */
	import type { Snippet } from 'svelte';
	import { t } from '$lib/i18n';
	import { textTabKey } from '$lib/text/text-header';
	import { PAGE_SIZES, ROW_HEIGHT, TEXT_CONTENT } from '$lib/page-config';
	import VerseLine from './VerseLine.svelte';
	import PageFooter from './PageFooter.svelte';
	import { showsRichterIpa } from '$lib/latin';

	interface Props extends VerseSheetProps {
		pageNumber: number;
		/** The head of the page, given the tab name it prints. */
		head: Snippet<[string]>;
		/** What page 1 says when it has no lines. */
		blank?: Snippet;
	}

	let {
		lines,
		language,
		drawing,
		pageSize,
		pageNumber,
		totalPages,
		legendItems,
		witness = 'lyrics',
		documentHasLines = true,
		contentTop,
		contentBottom,
		rowGap,
		head,
		blank,
	}: Props = $props();

	const dims = $derived(PAGE_SIZES[pageSize]);

	/** The running head's tab name: what the page prints (`text/text-header.ts`). */
	const tabName = $derived(t(textTabKey(witness, documentHasLines), language));

	/*
	 * The window's top, bottom, and row gap come from `Paper.svelte`, which cuts the pages from measured heights
	 * (`page-fit.ts`; step 7, part 1). A page only reports its header's height. The sums that stood here overran page 1 by
	 * 7.4 px on the Tchaikovsky song once a poem was filled, and a later page by 3 px under a one-row legend; the measured
	 * numbers are in `page-fit.ts`.
	 */
</script>

<div
	class="paper-page"
	style="width: {dims.width}px; height: {dims.height}px;"
>
	<!-- Header layer: absolute, pinned to top margin -->
	{@render head(tabName)}

	<!-- Content layer: flex column, rows grow if they wrap -->
	<div
		class="page-content"
		style="top: {contentTop}px; bottom: {contentBottom}px; left: {TEXT_CONTENT.left}px; right: {TEXT_CONTENT.right}px; padding-top: {TEXT_CONTENT.padTop}px; padding-left: {TEXT_CONTENT.padLeft}px; --row-height: {ROW_HEIGHT}px; --row-gap: {rowGap}px;"
	>
		{#each lines as line (line.lineNumber)}
			<div class="verse-row">
				<VerseLine words={line.words} {...drawing} />
			</div>
		{/each}
	</div>

	{@render blank?.()}

	<!-- Footer layer: absolute, pinned to bottom margin -->
	<PageFooter
		{pageNumber}
		{totalPages}
		{language}
		{legendItems}
		richterCredit={showsRichterIpa(lines)}
	/>
</div>

<style>
	.paper-page {
		position: relative;
		box-sizing: border-box;
		background: var(--paper-cream);
		box-shadow: 0 3px 12px rgba(0, 0, 0, 0.35);
		flex-shrink: 0;
	}

	/* ── Content window ────────────────────────────────────── */

	.page-content {
		position: absolute;
		overflow: visible;

		display: flex;
		flex-direction: column;
		gap: var(--row-gap);
	}

	.verse-row {
		box-sizing: border-box;
		min-height: var(--row-height);
		overflow: visible;
	}

	/* ── Print rules ───────────────────────────────────────── */

	/* N.73 portrait C, ruled by Dann 2026-08-18, retires the N.45 spike that
	   stood here. The spike reflowed this sheet on the phone: 100 percent
	   wide, height auto, the content window taken out of its absolute frame.
	   That produced a short card at no particular proportion, which is the
	   thing portrait C exists to cure. The sheet now keeps its true 816 by
	   1056 geometry on every display and Paper.svelte scales it to fit, so
	   what the singer reads on the phone is the artefact that prints.

	   Nothing replaces the spike here. The whole breakpoint block is gone,
	   which is why the shadow, the header block, and the colophon survive
	   into portrait without a rule of their own. */

	@media print {
		.paper-page {
			box-shadow: none;
			background: white;
		}
	}
</style>
