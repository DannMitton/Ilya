<script lang="ts">
	/**
	 * A list of links drawn from the GUIDE's one outline (`$lib/guide-outline`), so that it cannot drift from the table of contents.
	 *
	 * - `rows`: the How do I… groups as plain rows with an arrow, on the phone's opening and on the How do I… screen.
	 * - `index`: a group's entries at the top of its screen, on phones only (brief, "How do I… screen").
	 *
	 * The labels are the outline's plain text, with *Ilya* set in italics as everywhere in user-facing copy.
	 */
	import IlyaName from '$lib/components/IlyaName.svelte';
	import type { Language } from '$lib/i18n';
	import { GUIDE_OUTLINE } from '$lib/guide-outline';
	import { outlineLabel, outlineNodes } from '$lib/reading-outline';

	let { parent, language, variant }: { parent: string; language: Language; variant: 'rows' | 'index' } = $props();

	const children = $derived(outlineNodes(GUIDE_OUTLINE).find((n) => n.id === parent)?.children ?? []);
</script>

<ul class={variant === 'rows' ? 'screen-rows' : 'screen-index'}>
	{#each children as node (node.id)}
		<li>
			<a href="#{node.id}"><IlyaName text={outlineLabel(node, language)} />{#if variant === 'rows'}<span class="arrow" aria-hidden="true"> →</span>{/if}</a>
		</li>
	{/each}
</ul>
