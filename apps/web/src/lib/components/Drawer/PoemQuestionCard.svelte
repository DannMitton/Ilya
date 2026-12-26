<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import { poemQuestion } from '$lib/text/poem-question.svelte';
	import InputCard from './InputCard.svelte';
	/* The question about a poem whose words are not the score's (`poem-question.svelte.ts`). A screen reader hears it when it arrives. */
	interface Props {
		language: Language;
		/** The card is gone, so the caller puts the focus somewhere that still exists. */
		onanswered: () => void;
	}
	let { language, onanswered }: Props = $props();

	const question = $derived(poemQuestion.open ? t('intake.poemQuestion.body', language) : '');

	function keep(): void {
		poemQuestion.keep();
		onanswered();
	}
	async function newSong(): Promise<void> {
		await poemQuestion.newSong();
		onanswered();
	}
</script>

<div class="sr-only" aria-live="polite" aria-atomic="true">{question}</div>

{#if question}
	<InputCard
		labelledby="poem-question"
		testid="poem-question-card"
		answers={[
			{ label: t('songs.new', language), run: () => void newSong() },
			{ label: t('intake.poemLibrary.keep', language), run: keep },
		]}
	>
		<p id="poem-question">{question}</p>
	</InputCard>
{/if}

<style>
	p {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-primary);
	}
</style>
