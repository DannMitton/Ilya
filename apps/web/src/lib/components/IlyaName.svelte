<script lang="ts">
	/**
	 * Plain text with the app's name in italics, the house convention. Drawn as text and `<em>`, never as markup, so a song's own title in
	 * it stays text. A run of Cyrillic carries `lang="ru"` here as it does in `Ru`, so a line that may hold both needs only this one.
	 */
	import Ru from '$lib/components/Ru.svelte';

	let { text }: { text: string } = $props();
	const parts = $derived(text.split(/(?<!\p{L})(Ilya)(?!\p{L})/u));
</script>

{#each parts as part, i (i)}{#if part === 'Ilya'}<em>Ilya</em>{:else}<Ru text={part} />{/if}{/each}
