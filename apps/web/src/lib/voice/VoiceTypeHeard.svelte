<script lang="ts">
	/**
	 * What Ilya hears in the seven core vowels, said under the voice type row (Dann, 2026-12-25 03:25 UTC; `engine/type-guess.ts`). Two states:
	 * a guess for a singer who has named no type, and a response for one whose vowels sit clearly closer to another type. Each says what Ilya
	 * heard, what she can choose, and that she can change it. No type is ever set for her: only a button she presses sets one, through the same
	 * `setOwn` the row's own control uses. "Keep" and "Carry on without a type" store the pairing they answered, so the same
	 * words do not return; a re-take that moves her closest type asks again.
	 *
	 * A press removes this note, so focus goes to the voice type row, whose name then reads the type.
	 */
	import { t, type Language } from '$lib/i18n';
	import Italics from '$lib/components/Italics.svelte';
	import { ilyaItalic } from '$lib/italics';
	import type { VoiceTypeChoice } from './profileStore';
	import { withTier1, chosenTypeLabel } from './voiceTypes';
	import type { GuessedType, Heard } from './engine/type-guess';
	import { heardSentence } from './heard-sentence';

	interface Props {
		heard: Heard;
		value: VoiceTypeChoice;
		language: Language;
		onchange: (next: VoiceTypeChoice) => void;
		/** Called after a press, to place the focus. */
		onanswered?: () => void;
	}
	let { heard, value, language, onchange, onanswered }: Props = $props();

	const label = (id: string | undefined) => chosenTypeLabel(id, language) ?? '';
	const button = (key: string, id: string | undefined) => t(key, language).replace('{type}', () => label(id));

	function choose(id: GuessedType) {
		onchange(withTier1(value, id));
		onanswered?.();
	}
	/** "Keep" and "Carry on without a type": her type stays as it is, and this pairing is answered. */
	function keep() {
		onchange({ voiceTypeKept: heard.key });
		onanswered?.();
	}
</script>

<div class="heard" data-heard={heard.kind}>
	<p class="heard-text"><Italics text={ilyaItalic(heardSentence(heard, value.voiceType, language))} /></p>
	<div class="heard-choices">
		{#if heard.kind === 'differs'}
			<button type="button" class="heard-choice" onclick={keep}>{button('voiceType.heard.keep', value.voiceType)}</button>
		{/if}
		{#each heard.types as id (id)}
			<button type="button" class="heard-choice" onclick={() => choose(id)}>{button(heard.kind === 'differs' ? 'voiceType.heard.change' : 'voiceType.heard.choose', id)}</button>
		{/each}
		{#if heard.kind === 'guess'}
			<button type="button" class="heard-choice" onclick={keep}>{t('voiceType.heard.without', language)}</button>
		{/if}
	</div>
</div>

<style>
	/* The squircle is the shorthand for "Ilya is talking" (Dann 2026-11-29), in VOICE's rose. */
	.heard {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 0.75rem 0.875rem;
		border-radius: 0.75rem;
		background: var(--rose-wash);
	}
	.heard-text {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--ink-primary);
	}
	.heard-choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.heard-choice {
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.8125rem;
		font-weight: 600;
		min-height: 2.25rem;
		padding: 0.35rem 0.875rem;
		border-radius: 999px;
		border: 1px solid var(--rose);
		background: transparent;
		color: var(--rose-ink);
		cursor: pointer;
	}
	.heard-choice:hover {
		background: var(--rose-desk);
	}
	.heard-choice:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		.heard-choice {
			min-height: 44px;
		}
	}
</style>
