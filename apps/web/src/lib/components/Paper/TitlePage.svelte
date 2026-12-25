<script lang="ts">
	/**
	 * TEXT's page 1: the title header, the first lines, and the foot. With no poem it holds the blank state in the same frame.
	 */
	import type { SongMetadata } from '$lib/types';
	import { t } from '$lib/i18n';
	import type { BlankFrame } from '$lib/page-config';
	import { COMPOSERS, POETS, formatNameForPaper } from '$lib/composers-poets';
	import TitleHeader from './TitleHeader.svelte';
	import RunningHeader from './RunningHeader.svelte';
	import { nameTail } from '$lib/file-name';
	import type { EmptyTextNotice } from '$lib/one-action';
	import BlankState from './BlankState.svelte';
	import VerseSheet, { type VerseSheetProps } from './VerseSheet.svelte';

	interface Props extends VerseSheetProps {
		metadata: SongMetadata;
		/** The blank state's window (`blankFrame`), `null` until the header and footer have both been measured. */
		frame: BlankFrame | null;
		/** The title header's measured height, which the window's top follows. */
		onheaderheight?: (height: number) => void;
		/** Row 2j: what to say with no lines (`emptyTextNotice`); `enter` when absent. */
		emptyNotice?: EmptyTextNotice;
		/** The blank state's link to INPUT (the section's own name in the sentence). */
		onopeninput?: () => void;
	}

	let { metadata, frame, onheaderheight, emptyNotice = 'enter', onopeninput, ...sheet }: Props = $props();

	const language = $derived(sheet.language);
	const hasContent = $derived(sheet.lines.length > 0);
	/** A poem with no title is known by its first words, as the browser's tab and REPERTOIRE already name it. */
	const standIn = $derived(nameTail('', '', sheet.lines[0]?.words.map((w) => w.cyrillic).join(' ') ?? ''));

	/**
	 * Transform names for paper display: "Given Surname (dates)", in the
	 * interface language's own spelling (N.78). Storage still holds the
	 * English form; only what the page draws changes, so switching the
	 * language pill redraws the same song without writing anything.
	 */
	const composerDisplay = $derived(formatNameForPaper(metadata.composer, COMPOSERS, language));
	const poetDisplay = $derived(formatNameForPaper(metadata.poet, POETS, language));
	const translatorDisplay = $derived(formatNameForPaper(metadata.translator, POETS, language));
</script>

<VerseSheet {...sheet} pageNumber={1}>
	{#snippet head(tabName)}
		<!-- Page 1 names its tab (QUEUE row 64; Dann 2026-10-11 03:24). -->
		<RunningHeader headerText="" {tabName} tabOnly />
		<TitleHeader
			title={metadata.title}
			{standIn}
			composer={composerDisplay}
			poet={poetDisplay}
			translator={translatorDisplay}
			opus={metadata.opus}
			{language}
			onheightchange={onheaderheight}
		/>
	{/snippet}

	{#snippet blank()}
		<!-- The blank state: one squircle, its top edge anchored in the one frame all three documents share (`blankFrame`, `BLANK_ANCHOR`), not in the verse window above. It is drawn once both heights are measured. `loading` says the dictionary's own word and no ask; `quiet` draws nothing (`one-action.ts`). -->
		{#if !hasContent && emptyNotice !== 'quiet' && frame}
			<BlankState
				{language}
				accent="var(--sage)"
				ink="var(--sage-ink)"
				{frame}
				paragraphs={emptyNotice === 'loading' ? [t('dict.loading', language)] : emptyNotice === 'notCyrillic' ? [t('paper.notCyrillic', language)] : [t('paper.blank', language), t('paper.blank.ask', language)]}
				links={emptyNotice === 'enter' ? { input: onopeninput } : {}}
			/>
		{/if}
	{/snippet}
</VerseSheet>
