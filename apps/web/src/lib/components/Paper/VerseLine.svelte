<script module lang="ts">
	/** One line of the poem, as a row of word stacks. A line too long for the sheet wraps inside its own block. */
	import type { ResolvedGloss } from '$lib/text/gloss-edit';
	import type { WordStackData } from '$lib/types';
	import type { NotationPreferences } from '@ilya/phonology';
	import type { Language } from '$lib/i18n';

	/** How the words of a line are drawn. `Paper.svelte` hands it whole to every page, and to the probe that measures the lines. */
	export interface WordDrawing {
		notationPrefs: NotationPreferences;
		language?: Language;
		showStressDiacritics?: boolean;
		spotReconstitution?: Map<string, boolean>;
		glossOverrides?: Map<string, ResolvedGloss>;
		/** Rows 109 and 110: the poem's words the song does not set, as `"lineIndex-wordIndex"`, drawn grey. */
		mutedWords?: ReadonlySet<string>;
		onwordclick?: (word: WordStackData) => void;
		/** N.201: the word the singer tapped, as `"lineIndex-wordIndex"`. The page marks it on screen only; the mark never prints. */
		selectedKey?: string | null;
		/** Whether the fourth row draws its translation. Off keeps its space. */
		showTranslations?: boolean;
	}
</script>

<script lang="ts">
	import { wordKey } from '$lib/text-diff';
	import WordStack from './WordStack.svelte';
	import TranslationRow from './TranslationRow.svelte';
	import { adjacentCliticReconFlags, displayedWords } from '$lib/text/shown-ipa';

	interface Props extends WordDrawing {
		words: WordStackData[];
		/** The sentence that ends on this line (`LineData.translation`). */
		translation?: string;
		/** The page-fit probe's copy of the line: its stacks carry no identity (`WordStack.svelte`). */
		probe?: boolean;
	}

	let { words, translation, notationPrefs, showStressDiacritics = false, language = 'en', spotReconstitution, glossOverrides, mutedWords, onwordclick, selectedKey = null, showTranslations = true, probe = false }: Props = $props();

	// Render words containing Cyrillic, and Latin words (`latin.ts`), which keep
	// their place in the line. A punctuation-only token never becomes a word
	// (`splitIntoPreLines`), and this filter would drop one if it did.
	const displayWords = $derived(displayedWords(words));

	// For each host word, whether an adjacent clitic has reconstitution active.
	// The rule is `shown-ipa.ts`'s, which the closed ANALYSIS line also reads. A derived, so it
	// updates when `spotReconstitution` or `notationPrefs` change.
	const besideReconstituted = $derived(adjacentCliticReconFlags(displayWords, notationPrefs, spotReconstitution));
</script>

<div class="verse-line">
	{#each displayWords as word, i (word.wordIndex)}
		{@const key = wordKey(word.lineIndex, word.wordIndex)}
		<WordStack
			{word}
			{notationPrefs}
			{showStressDiacritics}
			{language}
			spotReconstituted={spotReconstitution?.has(key) ?? false}
			adjacentCliticReconstituted={besideReconstituted[i] ?? false}
			glossOverride={glossOverrides?.get(key)?.text}
			glossSource={glossOverrides?.get(key)?.source}
			muted={mutedWords?.has(key) ?? false}
			{onwordclick}
			selected={selectedKey === key}
			{probe}
		/>
	{/each}
</div>
<TranslationRow text={translation} {language} shown={showTranslations} />

<style>
	.verse-line {
		display: flex;
		flex-wrap: wrap;
		gap: var(--row-gap) 0.4rem; /* space: the row gap of `stack-layout.ts`, and the space between two words */
		align-items: center;
		padding-left: 28px; /* space: the hang of a wrapped line on the printed page */
	}

	/* Hanging indent: first word pulls back to the left edge.
	   Wrapped lines start at the 28px padding (indented). */
	.verse-line > :global(:first-child) {
		margin-left: -28px; /* space: the first word, back at the margin */
	}
</style>
