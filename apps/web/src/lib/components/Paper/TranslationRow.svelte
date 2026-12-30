<script lang="ts">
	/**
	 * The fourth row of a line of verse: the sentence in the reader's language, in parentheses under the last printed
	 * line it covers (`LineData.translation`), as Nico Castel's libretto books set it. A line with none has no fourth row.
	 *
	 * Switching the translations off keeps the row's space, so no other row moves (Dann, 2026-12-28).
	 * `visibility: hidden` also keeps a hidden translation from a screen reader.
	 */
	import type { Language } from '$lib/i18n';

	interface Props {
		text?: string;
		language: Language;
		shown?: boolean;
	}

	let { text, language, shown = true }: Props = $props();
	/** A comma, semicolon, or colon that leads on to the next line has nothing to lead to inside the parentheses, and ";)" and ":)" read as faces. */
	const said = $derived(text?.replace(/\s*[,;:]$/, ''));
</script>

{#if said}<p class="translation-row" class:off={!shown} lang={language}>({said})</p>{/if}

<style>
	/* One step of the stack's rhythm, in the Russian's typeface, upright where the meanings are italic. A long one runs on flush left.
	   The 4 px are the word stack's own inset, so the row starts under the first word. */
	.translation-row {
		margin: 0;
		padding-left: var(--space-4);
		font-family: var(--font-serif);
		font-size: var(--stack-type); /* type: one size for the whole stack, `stack-layout.ts` */
		line-height: var(--stack-step);
		color: var(--sage-deep);
	}

	.off {
		visibility: hidden;
	}
</style>
