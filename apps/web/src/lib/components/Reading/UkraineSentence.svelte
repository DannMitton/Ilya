<script lang="ts">
	/**
	 * Dann's sentence to the people of Ukraine, on the opening screens of the GUIDE and of LEARN, before anything else is offered.
	 * Dann ruled the words 2026-12-26 17:25 UTC, and asked for both places at 17:26: "Our compassion isn't something to hide".
	 * It stands in the Builder's Note as well (Dann, 19:56 UTC the same day).
	 */
	import type { Language } from '$lib/i18n';

	let { language }: { language: Language } = $props();
</script>

{#if language === 'fr'}
	<p class="ukraine" lang="fr">Je suis de tout cœur avec le peuple ukrainien, qui subit les attaques inqualifiables de la Russie, et j’offre <em>Ilya</em> uniquement pour aider les chanteuses et les chanteurs à étudier des chants classiques du passé, jamais pour appuyer une quelconque domination russe.</p>
{:else}
	<p class="ukraine" lang="en">My heart is with the people of Ukraine as they endure Russia’s unconscionable attacks, and I offer <em>Ilya</em> only to help singers study classical songs of the past, never in support of Russian power over anyone.</p>
{/if}
