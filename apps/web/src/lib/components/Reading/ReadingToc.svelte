<script module lang="ts">
	import { SectionSet } from '$lib/components/Drawer/sections.svelte';
	import { foldingIds, outlineParents } from '$lib/reading-outline';
	import { GUIDE_OUTLINE, GUIDE_TOC } from '$lib/guide-outline';
	import { LEARN_OUTLINE } from '$lib/learn-outline';

	const TREES = { learn: LEARN_OUTLINE, guide: GUIDE_TOC };
	const parentsOf = outlineParents([...LEARN_OUTLINE, ...GUIDE_OUTLINE]);
	const folding = foldingIds([...LEARN_OUTLINE, ...GUIDE_OUTLINE]);

	/* These outlive the list, which is drawn only while its document is up: what the reader opened is open on the way back, and the list does not
	   move again for a heading it has already followed. Nothing is stored. */
	const toc = new SectionSet();
	let followed: string | null = null;
</script>

<script lang="ts">
	/**
	 * The table of contents of LEARN or the GUIDE, under the Find field that searches both. Drawn from the two outlines (`learn-outline.ts`,
	 * `guide-outline.ts`). It opens the sections that hold the heading the reader has reached, and keeps that heading's row in view.
	 */
	import { t, type Language } from '$lib/i18n';
	import { calmScroll } from '$lib/calm-scroll';
	import { outlineLabel, type OutlineNode } from '$lib/reading-outline';
	import type { ReadingDoc } from '$lib/reading-screens.svelte';
	import Chevron from '$lib/components/Chevron.svelte';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import SpokenIpa from '$lib/components/SpokenIpa.svelte';
	import { sayInText } from '$lib/spoken-ipa.js';
	import { blend } from '$lib/blend';
	import ReadingFind from './ReadingFind.svelte';

	interface Props {
		doc: ReadingDoc;
		language: Language;
		activeHeadingId: string | null;
		/** The box the list scrolls in. */
		scroller: HTMLElement | undefined;
		ondocchange: (doc: ReadingDoc) => void;
		onnavigate: (id: string) => void;
	}
	let { doc, language, activeHeadingId, scroller, ondocchange, onnavigate }: Props = $props();

	const holdsActive = (id: string) => activeHeadingId !== null && parentsOf(activeHeadingId).includes(id);

	function goTo(id: string) {
		toc.open([...parentsOf(id), ...(folding.has(id) ? [id] : [])]);
		onnavigate(id);
	}

	/* The wait lets a fast scroll through the page pass headings without unfolding each one's section on the way. */
	let unfold: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		const id = activeHeadingId;
		const box = scroller;
		if (!id || !box || id === followed) return;
		followed = id;
		clearTimeout(unfold);
		unfold = setTimeout(() => toc.open(parentsOf(id)), 150);
		requestAnimationFrame(() => {
			const row = box.querySelector(`[data-heading-id="${id}"]`);
			if (!row) return;
			const inBox = box.getBoundingClientRect(), at = row.getBoundingClientRect();
			if (at.top < inBox.top + 20 || at.bottom > inBox.bottom - 60) row.scrollIntoView({ behavior: calmScroll(), block: 'center' });
		});
	});

	function rowClass(node: OutlineNode, depth: number): string {
		if (depth === 1) return 'toc-link toc-sub';
		if (depth === 2) return 'toc-link toc-deep';
		return node.title || (doc === 'guide' && node.children?.length) ? 'toc-link toc-title' : 'toc-link';
	}
</script>

{#snippet row(node: OutlineNode, depth: number)}
	{@const label = outlineLabel(node, language)}
	<button class={rowClass(node, depth)} class:active={activeHeadingId === node.id} aria-current={activeHeadingId === node.id ? 'location' : undefined} data-heading-id={node.id} onclick={() => goTo(node.id)}>{#if label.includes('[')}<SpokenIpa text={label} {language} kind="prose" />{:else}<IlyaName text={label} />{/if}</button>
{/snippet}

{#snippet item(node: OutlineNode, depth: number)}
	<li>
		{#if node.children?.length}
			{@const open = toc.has(node.id)}
			<div class="toc-parent" class:toc-parent-nested={depth > 0}>
				<button class="toc-chevron" class:contains-active={holdsActive(node.id)} onclick={() => toc.toggle(node.id)} aria-expanded={open} aria-label={`${t('a11y.tocToggle', language)}, ${sayInText(outlineLabel(node, language), language)}`}><Chevron point={open ? 'down' : 'right'} /></button>
				{@render row(node, depth)}
			</div>
			<div class="toc-children" class:expanded={open}><div class="toc-children-inner"><ul class="toc-subsections">
				{#each node.children as child (child.id)}
					{@render item(child, depth + 1)}
				{/each}
			</ul></div></div>
		{:else if node.indented}
			<div class="toc-parent">
				<span class="toc-chevron-spacer" aria-hidden="true"></span>
				{@render row(node, depth)}
			</div>
		{:else}
			{@render row(node, depth)}
		{/if}
	</li>
{/snippet}

<ReadingFind {language} {doc} navigate={(d, id) => (d === doc ? goTo(id) : blend(() => { ondocchange(d); goTo(id); }))} />
<nav class="toc" class:guide={doc === 'guide'} aria-label={t(doc === 'guide' ? 'toc.guide.aria' : 'toc.learn.aria', language)}>
	<h2 class="toc-heading caps-label">{t(doc === 'guide' ? 'tab.guide' : 'tab.learn', language)}</h2>
	<ul class="toc-list">
		{#each TREES[doc] as node (node.id)}
			{@render item(node, 0)}
		{/each}
	</ul>
</nav>

<style>
	/* Ochre is LEARN's hue and cobalt the GUIDE's (Dann 2026-12-13). */
	.toc {
		--toc-hue: var(--ochre);
		--toc-ink: var(--ochre-ink);
		--toc-jewel: var(--ochre-jewel);
		--toc-current: var(--ochre-step-1);
		padding: 1.5rem;
	}

	.toc.guide {
		--toc-hue: var(--cobalt);
		--toc-ink: var(--cobalt-ink);
		--toc-jewel: var(--cobalt-jewel);
		--toc-current: var(--cobalt-pale);
	}

	.toc-heading {
		color: var(--toc-ink);
		margin: 0 0 1rem 0;
	}

	.toc-list,
	.toc-subsections {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.toc-list li {
		margin: 0;
		padding: 0;
	}

	/* ── A row ── */

	.toc-link {
		display: block;
		width: 100%;
		text-align: left;
		background: none;
		border: none;
		border-left: 3px solid transparent;
		font-family: var(--font-serif);
		font-size: var(--text-2);
		color: var(--ink-secondary);
		line-height: 1.4;
		padding: 0.5rem 0 0.5rem 0.75rem;
		cursor: pointer;
		transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
	}

	.toc-link:hover {
		border-left-color: color-mix(in srgb, var(--toc-hue) 40%, transparent);
		background: color-mix(in srgb, var(--toc-hue) 6%, transparent);
		color: var(--ink-primary);
	}

	.toc-link:focus-visible,
	.toc-chevron:focus-visible {
		outline: 3px solid var(--toc-jewel);
		outline-offset: -2px;
		border-radius: 6px;
	}

	.toc-link.active {
		border-left-color: var(--toc-jewel);
		color: var(--ink-primary);
		background: var(--toc-current);
		font-weight: 500;
	}

	.toc-link.toc-title {
		font-size: var(--text-3);
		font-weight: 600;
		color: var(--ink-primary);
		padding-top: 0.25rem;
		padding-bottom: 0.5rem;
	}

	.toc-link.toc-sub {
		padding-left: 2.5rem;
		opacity: 0.85;
	}

	.toc-link.toc-deep {
		padding-left: 3.5rem;
		opacity: 0.75;
	}

	.toc-link:hover,
	.toc-link.active {
		opacity: 1;
	}

	/* ── A section that folds: its chevron, then its row ── */

	.toc-parent {
		display: flex;
		align-items: center;
	}

	.toc-parent .toc-link {
		flex: 1;
		min-width: 3px;
	}

	.toc-parent-nested .toc-link.toc-sub {
		padding-left: calc(2.5rem - 24px);
	}

	.toc-chevron,
	.toc-chevron-spacer {
		width: 24px; /* WCAG 2.5.8 */
		height: 24px;
		flex-shrink: 0;
	}

	.toc-chevron {
		display: flex;
		align-items: center;
		justify-content: center;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
		color: var(--ink-tertiary);
		transition: color 150ms ease;
	}

	.toc-chevron:hover {
		color: var(--ink-secondary);
	}

	.toc-chevron.contains-active {
		color: var(--toc-ink);
	}

	/* The phone's layout; `layout.ts` owns the width. */
	@media (max-width: 1399px) {
		.toc-chevron {
			width: 44px;
			height: 44px;
		}
	}

	.toc-children {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 250ms cubic-bezier(0.4, 0, 0.2, 1);
	}

	.toc-children.expanded {
		grid-template-rows: 1fr;
	}

	/* A closed list takes no Tab stop. */
	.toc-children-inner { overflow: hidden; visibility: hidden; transition: visibility 250ms; }
	.toc-children.expanded > .toc-children-inner { visibility: visible; transition: none; }

	@media (prefers-reduced-motion: reduce) {
		.toc-children {
			transition: none;
		}
	}
</style>
