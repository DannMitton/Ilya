<script lang="ts">
	/**
	 * The dialog of `questions.svelte.ts`. A native `<dialog>` (Dann 2026-08-16): `showModal` gives the modality, the focus trap,
	 * Escape, and the backdrop, where a library's dialog measured 18.7 KB more to download.
	 *
	 * The order of the buttons in the document is the order on the screen, so a screen reader is told what a singer sees.
	 */
	import IlyaName from './IlyaName.svelte';
	import type { Questions } from '$lib/questions.svelte';

	let { questions }: { questions: Questions } = $props();

	let dialog: HTMLDialogElement;
	let safeButton = $state<HTMLButtonElement>();
	const question = $derived(questions.current);
	const safe = $derived(question?.answers.at(-1));

	$effect(() => questions.attach(dialog, () => safeButton?.focus()));
</script>

<dialog bind:this={dialog} oncancel={() => questions.dismiss()} onclose={() => questions.closed()} aria-labelledby="question-title">
	{#if question}
		<h2 id="question-title"><IlyaName text={question.title} /></h2>
		<p><IlyaName text={question.body} /></p>
		<div class="answers">
			{#each question.answers.slice(0, -1) as answer (answer.label)}
				<button type="button" class:destructive={answer.destructive} onclick={() => questions.answer(answer)}>{answer.label}</button>
			{/each}
			{#if safe}
				<button type="button" bind:this={safeButton} onclick={() => questions.answer(safe)}>{safe.label}</button>
			{/if}
		</div>
	{/if}
</dialog>

<style>
	dialog {
		/* `app.css` sets every margin to 0, which would leave the dialog in the window's corner. */
		margin: auto;
		max-width: 32rem;
		padding: var(--space-20) var(--space-24);
		border: 1px solid var(--stone-600);
		border-radius: var(--float-radius);
		background: var(--paper-cream);
		color: var(--ink-primary);
		font-family: var(--font-sans);
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.45);
	}
	h2 {
		margin: 0 0 var(--space-8);
		font-size: var(--text-3);
		font-weight: 600;
	}
	p {
		margin: 0 0 var(--space-16);
		font-size: var(--text-2);
		line-height: 1.5;
	}
	.answers {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-8);
	}
	/* Pill ends, as every button of this kind has (Dann 2026-09-03). */
	.answers button {
		padding: var(--space-8) var(--space-12);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--ink-secondary);
		background: var(--control-surface);
		border: 1px solid var(--stone-600);
		border-radius: 999px;
		cursor: pointer;
	}
	/* A destructive answer can be found, and does not invite: a word in the colour of a warning, with no box. */
	.answers .destructive {
		color: #7f1d1d;
		background: transparent;
		border-color: transparent;
		font-weight: 500;
	}
</style>
