<script lang="ts">
	import { isModernVowelLetter, type DictionaryEntry } from '@ilya/dictionary';
	import type { WordStackData } from '$lib/types';
	import { t, type Language } from '$lib/i18n';
	import Ru from '$lib/components/Ru.svelte';
	import GlossSigil from '$lib/components/Paper/GlossSigil.svelte';
	import type { GlossEdit } from '$lib/text/gloss-edit';
	import { cardReading } from '$lib/text/card-meanings';
	import { chosenReading } from '$lib/text/reading-choice';

	/**
	 * THE WORD CARD'S DICTIONARY LIST: each reading of the word, and each reading's meanings (the list lived in `InspectorPanel.svelte` until then).
	 *
	 * N.14b: with more than one reading, a reading's headword is the control that chooses it. Its stress re-runs the
	 * pipeline, so the vowels reduce to it and the gloss follows: го́ре is ˈɡorʲɪ where горе́ is ɡɑˈrʲɛ.
	 * Lane 183 (1a): each meaning is a control too, in its own row (a button inside a button fails for screen readers).
	 * It prints that meaning under this one word. Where 20 characters cut it short, the button says what will print.
	 */
	interface Props {
		word: WordStackData;
		language: Language;
		/** The song's own edit of this word, in both languages. */
		edit?: GlossEdit;
		/** The gloss under the word now, whoever gave it. */
		shown: string;
		/** A reading was tapped, or one meaning of it: the text the page is to print. */
		onchoose?: (index: number, meaning?: string) => void;
	}

	let { word, language, edit, shown, onchoose }: Props = $props();
	const uid = $props.id();

	const entries = $derived(word.allDictEntries ?? []);
	const chosen = $derived(entries.length > 1 ? chosenReading(word, edit) : 0);
	const readings = $derived(entries.map((entry) => ({ entry, ...cardReading(word, entry, language) })));
	/** One meaning in the whole card, already on the page, is no choice: it stays text. */
	const choice = $derived(readings.some((r, i) => r.parts.some((p) => p.print !== undefined && !(p.opening && i === chosen))));

	/** -1 is the monosyllable sentinel and -2 the unknown one (`types.ts`); neither is somewhere a stress can be put. */
	const selectable = (entry: DictionaryEntry) => entries.length > 1 && typeof entry.s === 'number' && entry.s >= 0;

	/** The page prints something other than the words in view, capitals and a closing period aside. */
	const cutShort = (text: string, print: string) => text.replace(/\.$/, '').toLowerCase() !== print.trim().toLowerCase();

	/** The part of speech in the page's language (walk 5); a code with no key is shown as it came. */
	const POS = new Set(['noun', 'verb', 'adj', 'adv', 'prep', 'conj', 'pron', 'part', 'intj', 'num', 'det', 'name']);
	const formatPos = (pos: string) => (POS.has(pos) ? t(`inspector.pos.${pos}`, language) : pos);

	/** The headword with its stress marked. ё is inherently stressed and never marked (Source Serif 4 draws ё + U+0301 badly). */
	function stressedLemma(entry: DictionaryEntry): string {
		const lemma = entry.l || '';
		const at = Array.from(lemma, (c, i) => (isModernVowelLetter(c) ? i : -1)).filter((i) => i >= 0)[entry.s ?? -2];
		if (at === undefined || /ё/i.test(lemma[at])) return lemma;
		return lemma.slice(0, at + 1) + '\u0301' + lemma.slice(at + 1);
	}
</script>

{#if entries.length === 0}
	<p class="dict-entry-missing">{t('inspector.dictEntryMissing', language)}</p>
{:else}
	{#each readings as { entry, resolved, parts }, ei}
		<div class="dict-entry" class:chosen={ei === chosen && entries.length > 1}>
			{#snippet head()}
				<span class="dict-lemma" lang="ru" id="{uid}-{ei}">{stressedLemma(entry)}</span>
				<span class="dict-pos">{formatPos(entry.p || '')}</span>
			{/snippet}
			{#if selectable(entry)}
				<button
					type="button"
					class="dict-entry-option"
					class:stress-matched={ei === chosen}
					aria-current={ei === chosen ? 'true' : undefined}
					onclick={() => ei !== chosen && onchoose?.(ei)}
				>
					<!-- Words rather than an `aria-label`, so the headword keeps its Russian voice. -->
					<span class="sr-only">{t('inspector.dictChoose', language)}</span>
					{@render head()}
				</button>
			{:else}
				{@render head()}
			{/if}
			{#if !resolved}
				<span class="dict-entry-missing">{t('inspector.dictEntryMissing', language)}</span>
			{:else}
				<div class="dict-senses" role="group" aria-labelledby="{uid}-{ei}">
					{#if resolved.fallback}<span class="gloss-lang-chip" role="img" aria-label={t(resolved.source === 'en' ? 'inspector.glossFallbackEN' : 'inspector.glossFallbackFR', language)}>{resolved.source === 'en' ? 'EN' : 'FR'}</span>{/if}
					{#if resolved.machine}<span class="dict-machine-sigil"><GlossSigil kind="machine" size={11} /></span>{/if}
					{#each parts as part}
						{#if part.print !== undefined && choice}
							{@const print = part.print}
							<button type="button" class="dict-meaning" aria-pressed={ei === chosen && shown === print} onclick={() => onchoose?.(ei, print)}>
								<Ru text={part.text} />
								{#if cutShort(part.text, print)}<span class="dict-meaning-prints">{t('inspector.meaningPrints', language)} <Ru text={print} /></span>{/if}
							</button>
						{:else}
							<span class:dict-note={choice && !resolved.fallback}><Ru text={part.text} /></span>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
		{#if ei < entries.length - 1}
			<div class="dict-entry-divider" aria-hidden="true"></div>
		{/if}
	{/each}
{/if}

<style>
	.dict-entry {
		font-weight: 400;
		padding-left: var(--space-8);
		margin-left: calc(-1 * var(--space-8));
		border-left: 3px solid transparent;
	}

	/* The reading in force: a bar beside it, and `aria-current` on its headword. */
	.dict-entry.chosen {
		border-left-color: var(--sage-jewel);
	}

	/* N.14b: a reading that can be chosen. Reset to the surrounding type rather than a button's. */
	.dict-entry-option {
		display: block;
		width: 100%;
		text-align: left;
		background: none;
		border: none;
		font: inherit;
		color: inherit;
		padding: var(--space-4);
		margin: calc(-1 * var(--space-4));
		border-radius: 6px;
		cursor: pointer;
	}

	.dict-entry-option:hover {
		background: color-mix(in srgb, var(--sage) 12%, transparent);
	}

	.dict-entry-option:focus-visible,
	.dict-meaning:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 1px;
	}

	.dict-entry-option[aria-current='true'],
	.dict-entry-option[aria-current='true']:hover {
		cursor: default;
		background: none;
	}

	.dict-lemma {
		display: block;
		font-family: var(--font-serif);
		font-size: var(--text-3);
		font-weight: 600;
		color: var(--ink-primary);
		margin-bottom: var(--space-2);
	}

	.dict-pos {
		display: block;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		color: var(--ink-tertiary);
		font-style: italic;
		margin-bottom: var(--space-4);
	}

	.dict-senses {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-8);
		padding-top: var(--space-2);
		font-family: var(--font-serif);
		font-size: var(--text-3);
		color: var(--ink-primary);
		line-height: 1.4;
	}

	.dict-machine-sigil {
		display: inline-flex;
	}

	/* A label or a usage note among the choices: a line of its own, quieter, and no button. */
	.dict-note {
		flex-basis: 100%;
		font-size: var(--text-2);
		color: var(--sage-ink);
	}

	.dict-meaning {
		font: inherit;
		color: inherit;
		text-align: left;
		padding: var(--space-4) var(--space-8);
		border: 1px solid var(--sage-jewel);
		border-radius: 6px;
		background: var(--control-surface);
		cursor: pointer;
		overflow-wrap: anywhere;
		-webkit-tap-highlight-color: transparent; /* a tap shows as the pressed fill, not the phone's own blue */
	}

	.dict-meaning:hover {
		background: var(--sage-wash);
	}

	.dict-meaning[aria-pressed='true'] {
		background: var(--sage-jewel);
		color: var(--ink-on-jewel);
	}

	/* What 20 characters leave of the meaning, so she sees it before she chooses it. */
	.dict-meaning-prints {
		display: block;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--sage-ink);
	}

	.dict-meaning[aria-pressed='true'] .dict-meaning-prints {
		color: var(--ink-on-jewel);
	}

	/* A touch target is at least 44 px, as in `GlossOffer.svelte`. */
	@media (pointer: coarse) {
		.dict-meaning {
			min-height: 2.75rem;
			min-width: 2.75rem;
		}
	}

	.gloss-lang-chip {
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-variant-caps: all-small-caps;
		letter-spacing: 0.08em;
		color: var(--ink-tertiary);
		border: 1px solid var(--ink-tertiary);
		border-radius: 6px;
		padding: 0 var(--space-4);
	}

	.dict-entry-missing {
		display: block;
		font-family: var(--font-serif);
		font-size: var(--text-2);
		color: var(--sage-ink);
		font-style: italic;
	}

	.dict-entry-divider {
		height: 1px;
		background: color-mix(in srgb, var(--sage) 15%, transparent);
		margin: var(--space-8) 0;
	}
</style>
