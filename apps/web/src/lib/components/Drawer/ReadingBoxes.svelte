<script lang="ts" module>
	/** One checkbox of the slot: `id` names the control for tests (`.spot-checkbox`, `.rhyme-checkbox`). */
	export interface ReadingBox {
		id: 'spot' | 'rhyme';
		label: string;
		/** A line under the box saying why the word reads as it does (the rhyme box names its partner, lane 135). */
		note?: string;
		checked: boolean;
		onchange: () => void;
	}
</script>

<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import type { WordStackData } from '$lib/types';

	/**
	 * The slot beside the word stack, tethered to its right edge: one checkbox for each way the singer may set the word's
	 * reading aside, in the order given (spot reconstitution first, then the Stage reading of an -кий rhyme). Moved out of
	 * `InspectorPanel.svelte`, which is at its ceiling, when the second box arrived (rhyme lane 49). The slot keeps its
	 * height when empty, so the stack does not jump as the singer taps from word to word.
	 */
	let { boxes, word, language = 'en' }: { boxes: ReadingBox[]; word?: WordStackData; language?: Language } = $props();

	/**
	 * A loanword read by Grayson's Appendix F (pp. 344-353; `packages/phonology/src/appendix-f.ts`): a consonant kept hard before
	 * ⟨е⟩, a full vowel, or a doubled pair read as one. The line under the boxes says the reading is the sung one (lane 157 part 5).
	 */
	const loanword = $derived(
		word?.result?.transcriptionLog.some(({ features: f }) => f.palReason === 'loanword-hard' || f.exception === 'loanword' || f.clusterSource === 'loanword') ?? false,
	);
</script>

<div class="reading-boxes">
	{#each boxes as box (box.id)}
		<label class="reading-box-label">
			<span class="reading-box-text">{box.label}</span>
			<input type="checkbox" class="reading-checkbox {box.id}-checkbox" checked={box.checked} onchange={box.onchange} />
		</label>
		{#if box.note}<p class="reading-box-note {box.id}-note">{box.note}</p>{/if}
	{/each}
	{#if loanword}<p class="reading-box-note loanword-note">{t('inspector.loanword', language)}</p>{/if}
</div>

<style>
	.reading-boxes {
		min-height: 24px;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: center;
		gap: 0.25rem;
		margin-top: 0.25rem;
	}

	.reading-box-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
	}

	.reading-checkbox {
		width: 14px;
		height: 14px;
		accent-color: var(--sage);
		cursor: pointer;
		margin: 0;
		flex-shrink: 0;
	}

	.reading-box-note {
		margin: 0;
		max-width: 16rem;
		text-align: right;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		line-height: 1.35;
		color: var(--ink-secondary);
	}

	.reading-box-text {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-secondary);
		line-height: 1;
		user-select: none;
	}
</style>
