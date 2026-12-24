<script lang="ts">
	/**
	 * Lane 136 (GUIDE and LEARN style refresh, 2026-12-11): a list of links drawn from the GUIDE's one outline
	 * (`$lib/guide-outline`), so that it cannot drift from the table of contents.
	 *
	 * - `rows`: the How do I… groups as plain rows with an arrow, on the phone's opening and on the How do I… screen.
	 * - `index`: a group's entries at the top of its screen, on phones only (brief, "How do I… screen").
	 *
	 * The labels are the outline's plain text, with *Ilya* set in italics as everywhere in user-facing copy.
	 */
	import type { Language } from '$lib/i18n';
	import Ru from '$lib/components/Ru.svelte';
	import { guideLabel, guideNodes, type GuideNode } from '$lib/guide-outline';

	let { parent, language, variant }: { parent: string; language: Language; variant: 'rows' | 'index' } = $props();

	const children = $derived<GuideNode[]>(guideNodes().find((n) => n.id === parent)?.children ?? []);
	const parts = (label: string) => label.split(/(Ilya)/);
</script>

<ul class={variant === 'rows' ? 'screen-rows' : 'screen-index'}>
	{#each children as node (node.id)}
		<li>
			<a href="#{node.id}">{#each parts(guideLabel(node, language)) as part, i (i)}{#if part === 'Ilya'}<em>Ilya</em>{:else}<Ru text={part} />{/if}{/each}{#if variant === 'rows'}<span class="arrow" aria-hidden="true"> →</span>{/if}</a>
		</li>
	{/each}
</ul>
