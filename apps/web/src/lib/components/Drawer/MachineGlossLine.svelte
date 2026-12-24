<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import GlossSigil from '$lib/components/Paper/GlossSigil.svelte';

	/**
	 * Lane 149: the word card's line above the gloss field when the printed gloss is a
	 * machine translation: the circled T, then the ruled invitation (Dann 2026-12-14
	 * 06:01 UTC). The gloss field names this line with `aria-describedby`, so the
	 * invitation and the means to act on it sit together; the sigil itself is hidden.
	 */
	interface Props {
		id: string;
		language: Language;
	}

	let { id, language }: Props = $props();
</script>

<p class="machine-gloss-line" {id}><GlossSigil kind="machine" size={11} /> {t('inspector.machineGlossLine', language)}</p>

<style>
	.machine-gloss-line {
		margin: 0 0 0.125rem;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		line-height: 1.35;
		color: var(--ink-secondary, #57534e);
	}
</style>
