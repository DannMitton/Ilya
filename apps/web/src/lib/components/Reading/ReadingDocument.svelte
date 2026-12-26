<script lang="ts">
	/**
	 * GUIDE or LEARN, fetched when it is opened. A document that does not arrive says so: before this, the page stayed blank.
	 */
	import IlyaName from '$lib/components/IlyaName.svelte';
	import { arrived, fetchDocument, forgetFailure, type ReadingDoc } from './reading-documents';
	import { t, type Language } from '$lib/i18n';

	let { which, language, onready }: { which: ReadingDoc; language: Language; onready: () => void } = $props();
	const Here = $derived(arrived(which));
	/* On leaving, so that nothing asks twice while the message is up. */
	$effect(() => {
		const doc = which;
		return () => void (arrived(doc) || forgetFailure(doc));
	});
</script>

{#if Here}
	<Here {language} {onready} />
{:else}
	{#await fetchDocument(which) then Content}
		<Content {language} {onready} />
	{:catch}
		<p class="missing" role="status"><IlyaName text={t('offline.part', language)} /></p>
	{/await}
{/if}

<style>
	.missing {
		color: var(--ink-secondary);
	}
</style>
