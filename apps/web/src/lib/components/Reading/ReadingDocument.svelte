<script lang="ts">
	/**
	 * GUIDE or LEARN, fetched when it is opened. A document that does not arrive says so: before this, the page stayed blank.
	 */
	import IlyaName from '$lib/components/IlyaName.svelte';
	import { t, type Language } from '$lib/i18n';

	let { which, language, onready }: { which: 'guide' | 'learn'; language: Language; onready: () => void } = $props();
	const load = (doc: 'guide' | 'learn') => (doc === 'learn' ? import('./LearnContent.svelte') : import('./GuideContent.svelte'));
</script>

{#await load(which) then mod}
	{@const Content = mod.default}
	<Content {language} {onready} />
{:catch}
	<p class="missing" role="status"><IlyaName text={t('offline.part', language)} /></p>
{/await}

<style>
	.missing {
		color: var(--ink-secondary);
	}
</style>
