<script lang="ts">
	/*
	 * BroughtTextCard.svelte: what became of a text brought to INPUT (`text/brought-text.svelte.ts`). It stands above the field, where the
	 * poem library's card stands, and wears its look. Its words are ruled (`i18n.ts`). Once she chooses a poem, or everything, she
	 * sees what the field has, so the card keeps its buttons and says nothing: the open tab, POEM or LYRICS, then names it.
	 */
	import { fill } from '$lib/phrasing';
	import { t, type Language } from '$lib/i18n';
	import { COMPOSERS, POETS, formatNameForPaper } from '$lib/composers-poets';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import Ru from '$lib/components/Ru.svelte';
	import type { InputView } from '$lib/text/input-views.svelte';
	import { broughtText, type Holding } from '$lib/text/brought-text.svelte';
	import { poemQuestion } from '$lib/text/poem-question.svelte';
	import { countText } from './bandState';

	interface Props {
		language: Language;
		songId: string;
		view: InputView;
		field: string;
		/** Put this text in the field, as a paste. */
		onput: (text: string) => void;
		/** The control she pressed is gone: put her focus somewhere that still exists. */
		onanswered: () => void;
	}
	let { language, songId, view, field, onput, onanswered }: Props = $props();

	/* One question at a time: whether the poem belongs to this song comes first. */
	const brought = $derived(poemQuestion.open ? null : broughtText.brought(songId, view, field));
	const link = $derived(broughtText.link(songId, view, field));
	const people = $derived(brought ? broughtText.people(songId) : null);

	const linesOf = (poem: string) => countText(poem.split('\n').filter((l) => l.trim() !== '').length, 'line', language);
	const quote = (poem: string) => (language === 'en' ? `“${poem.split('\n')[0].trim()}”` : `«\u00a0${poem.split('\n')[0].trim()}\u00a0»`);
	const nameOf = (which: string, name: string) => (which === 'composer' ? formatNameForPaper(name, COMPOSERS, language) : which === 'poet' ? formatNameForPaper(name, POETS, language) : name);

	const said = $derived.by(() => {
		if (link) return t('intake.brought.link', language);
		if (!brought) return '';
		if (brought.holding !== 'russian') return '';
		return t(brought.poems.length > 0 ? 'intake.brought.russianPoems' : 'intake.brought.russian', language);
	});
	// Once each: Mussorgsky is both composer and poet of «Светик Савишна».
	const filled = $derived(people ? [...new Set(Object.entries(people.put).map(([which, value]) => nameOf(which, value)))] : []);

	function hold(holding: Holding): void {
		onput(broughtText.hold(holding));
		onanswered();
	}
	function done(): void {
		broughtText.done();
		onanswered();
	}
</script>

<div class="sr-only" aria-live="polite" aria-atomic="true">{said}</div>

{#if link || brought}
	<div class="card" role="group" aria-labelledby={said ? 'brought-text-said' : `intake-tab-${view}`} data-testid="brought-text-card">
		{#if said}<p id="brought-text-said"><IlyaName text={said} /></p>{/if}
		<div class="actions">
			{#if link}
				<a class="btn" href={link.href} target="_blank" rel="noopener noreferrer">{fill(t('intake.brought.open', language), { site: link.hostname })}</a>
			{:else if brought}
				{#each brought.poems as { poem }, i (i)}
					{#if brought.holding !== i}
						<button type="button" class="btn poem" onclick={() => hold(i)}><span><Ru text={quote(poem)} /></span> <span class="count">{linesOf(poem)}</span></button>
					{/if}
				{/each}
				{#if brought.holding !== 'russian'}<button type="button" class="btn" onclick={() => hold('russian')}>{t('intake.brought.keepRussian', language)}</button>{/if}
				{#if brought.holding !== 'all'}<button type="button" class="btn" onclick={() => hold('all')}>{t('intake.brought.keepAll', language)}</button>{/if}
				<button type="button" class="btn done" onclick={done}>{t('intake.brought.done', language)}</button>
			{/if}
		</div>
		{#if filled.length > 0}
			<div class="names" data-testid="brought-text-names">
				<p><IlyaName text={t('intake.brought.named', language)} /></p>
				<ul>{#each filled as name (name)}<li><Ru text={name} /></li>{/each}</ul>
			</div>
		{/if}
		{#each people?.choose ?? [] as { field: which, names } (which)}
			<p class="names">{t(which === 'composer' ? 'intake.brought.composers' : 'intake.brought.poets', language)}</p>
			<div class="actions" data-testid="brought-text-{which}">
				{#each names as name (name)}
					<button type="button" class="btn" onclick={() => broughtText.chooseName(which, name)}>{nameOf(which, name)}</button>
				{/each}
			</div>
		{/each}
	</div>
{/if}

<style>
	.card {
		margin-bottom: var(--space-8);
		padding: var(--space-8) var(--space-12);
		border: 1px solid var(--sage-head);
		border-radius: 12px;
		background: var(--sage-wash);
	}

	ul {
		margin: var(--space-4) 0 0;
		padding: 0;
		list-style: none;
	}

	p,
	li {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-primary);
	}

	.names {
		margin-top: var(--space-12);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
		margin-top: var(--space-8);
	}

	.btn {
		display: inline-flex;
		align-items: center;
		min-height: 32px;
		padding: 0 var(--space-12);
		border: 1px solid var(--sage);
		border-radius: 999px;
		background: transparent;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 500;
		text-align: left;
		color: var(--ink-primary);
		text-decoration: none;
		cursor: pointer;
	}

	.btn:hover {
		background: var(--sage-desk);
	}

	.done {
		margin-left: auto;
	}

	/* A first line can take two lines of the button, which a pill has no room for. */
	.poem {
		border-radius: 12px;
		width: 100%;
		justify-content: space-between;
		gap: var(--space-12);
		padding: var(--space-4) var(--space-12);
		font-family: var(--font-serif);
		font-size: var(--text-3);
		font-weight: 400;
	}

	.count {
		flex: none;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-tertiary);
	}

	/* The 44px floor (`PRODUCT.md`) on a coarse pointer. */
	@media (pointer: coarse) {
		.btn {
			min-height: 44px;
		}
	}
</style>
