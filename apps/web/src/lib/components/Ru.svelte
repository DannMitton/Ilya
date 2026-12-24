<script lang="ts">
	/**
	 * A line of text in the page's language that may hold Russian words: a song's title, an entry of a table of
	 * contents. Each run of Cyrillic carries `lang="ru"`, so a screen reader changes voice for it (lane 192).
	 */
	import { splitRussian } from '$lib/russian-spans.js';

	let { text }: { text: string } = $props();
</script>

{#each splitRussian(text) as run}{#if run.ru}<span lang="ru">{run.text}</span>{:else}{run.text}{/if}{/each}
