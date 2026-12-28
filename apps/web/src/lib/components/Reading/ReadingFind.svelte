<script lang="ts">
	/**
	 * The Find field: one field that searches the GUIDE and LEARN together. It sits at the top of the
	 * drawer's table of contents, and on phones at the top of each document's opening (the slot lane 136 left). Every
	 * copy shares `findState`, so the query and its results survive a trip to a result and Back.
	 * Wording RATIFIED by Dann, 2026-12-14 01:02 UTC.
	 */
	import { onMount } from 'svelte';
	import Ru from '$lib/components/Ru.svelte';
	import { t, tv, type Language } from '$lib/i18n';
	import type { ReadingDoc } from '$lib/reading-screens.svelte';
	import {
		findState, findIndex, search, searchable, snippet, openResult, setFindNavigator, FIND_CAP,
		type FindUnit,
	} from '$lib/reading-find.svelte';

	interface Props {
		language: Language;
		doc: ReadingDoc;
		/** Given by the drawer, which can change tab: the way any Find field opens an anchor in either document. */
		navigate?: (doc: ReadingDoc, id: string) => void;
	}
	let { language, doc, navigate }: Props = $props();

	const uid = $props.id();
	let units = $state<FindUnit[] | null>(null);
	let focused = $state(false);
	let input: HTMLInputElement | undefined = $state();

	onMount(() => (navigate ? setFindNavigator(navigate) : undefined));

	/* The index is read on first use, never at page load: the field costs nothing until someone types or focuses it. */
	function load() {
		const lang = language;
		void findIndex(lang).then((u) => {
			if (lang === language) units = u;
		});
	}
	$effect(() => {
		void language;
		units = null;
		if (findState.query) load();
	});

	const query = $derived(findState.query);
	const ready = $derived(searchable(query) !== null);
	const results = $derived(units && ready ? search(units, query, doc) : []);
	const groups = $derived(
		(doc === 'guide' ? (['guide', 'learn'] as const) : (['learn', 'guide'] as const))
			.map((d) => ({ d, rows: results.slice(0, FIND_CAP).filter((r) => r.unit.doc === d) }))
			.filter((g) => g.rows.length)
	);
	const count = $derived(
		results.length === 1 ? t('find.count.one', language) : tv('find.count.many', language, { n: results.length })
	);
	const none = $derived(tv('find.none', language, { q: query.trim() }));
	/* What a screen reader hears, once the reader pauses. */
	let status = $state('');
	$effect(() => {
		const s = !units || !ready ? '' : results.length ? count : none;
		const timer = setTimeout(() => (status = s), 400);
		return () => clearTimeout(timer);
	});

	function onfocus() {
		focused = true;
		if (!units) load();
	}
	function clear() {
		findState.query = '';
		input?.focus();
	}
	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && findState.query) {
			e.preventDefault();
			clear();
		} else if (e.key === 'Enter' && results.length) {
			e.preventDefault();
			openResult(results[0], query);
		}
	}
	function go(e: MouseEvent, i: number) {
		e.preventDefault();
		openResult(results[i], query);
	}
	const tabName = (d: ReadingDoc) => t(d === 'guide' ? 'tab.guide' : 'tab.learn', language);
</script>

<div class="reading-find" class:find-learn={doc === 'learn'} role="search" aria-label={t('find.label', language)}>
	<div class="find-field">
		<svg class="find-glass" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
			<circle cx="6.8" cy="6.8" r="4.8" fill="none" stroke="currentColor" stroke-width="1.6" />
			<line x1="10.4" y1="10.4" x2="14.2" y2="14.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
		</svg>
		<input
			bind:this={input}
			bind:value={findState.query}
			type="text"
			inputmode="search"
			enterkeyhint="search"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			placeholder={t('find.label', language)}
			aria-label={t('find.label', language)}
			aria-describedby="{uid}-hint"
			aria-controls="{uid}-results"
			{onfocus}
			onblur={() => (focused = false)}
			{onkeydown}
			oninput={() => { if (!units) load(); }}
		/>
		{#if query}
			<button type="button" class="find-clear" aria-label={t('find.clear', language)} onclick={clear}>
				<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2 10 10M10 2 2 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
			</button>
		{/if}
	</div>
	<p class="find-hint" id="{uid}-hint" class:find-sr={!(focused && !query)}>{t('find.hint', language)}</p>
	<p class="find-sr" aria-live="polite"><Ru text={status} /></p>

	<div class="find-results" id="{uid}-results">
		{#if units && ready}
			{#if results.length}
				<p class="find-count">{results.length > FIND_CAP ? tv('find.cap', language, { n: results.length }) : count}</p>
				{#each groups as g (g.d)}
					<h3 class="find-group">{tabName(g.d)}</h3>
					<ul>
						{#each g.rows as r (r.unit.doc + r.unit.id)}
							{@const s = snippet(r)}
							<li>
								<a href="#{r.unit.id}" onclick={(e) => go(e, results.indexOf(r))}>
									<span class="find-where">{r.unit.screen}{#if r.unit.heading && r.unit.heading !== r.unit.screen}<span aria-hidden="true">{' › '}</span><span class="find-sr">{', '}</span>{r.unit.heading}{/if}</span>
									<span class="find-line">{s.before}<mark>{s.match}</mark>{s.after}</span>
								</a>
							</li>
						{/each}
					</ul>
				{/each}
			{:else}
				<p class="find-none"><Ru text={none} /></p>
			{/if}
		{/if}
	</div>
</div>

<style>
	.reading-find.reading-find {
		--find-jewel: var(--cobalt-jewel);
		--find-ink: var(--cobalt-ink);
		--find-mark: var(--cobalt-pale);
		margin: 0 0 var(--space-16);
		font-family: var(--font-ui);
	}
	.reading-find.find-learn {
		--find-jewel: var(--ochre-jewel);
		--find-ink: var(--ochre-ink);
		--find-mark: var(--ochre-step-2);
	}
	.reading-find.reading-find .find-field {
		display: flex;
		align-items: center;
		gap: var(--space-8);
		background: var(--paper-light);
		border: 1.5px solid var(--ink-tertiary);
		border-radius: 6px;
		padding: 0 var(--space-8) 0 var(--space-12);
		color: var(--ink-secondary);
	}
	.reading-find.reading-find .find-field:focus-within {
		border-color: var(--find-jewel);
		box-shadow: 0 0 0 2px var(--find-jewel);
	}
	.reading-find.reading-find .find-glass {
		flex: none;
	}
	.reading-find.reading-find input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		font: inherit;
		font-size: var(--text-3); /* 16 px keeps iOS from zooming on focus */
		padding: var(--space-12) 0;
		color: var(--ink-primary);
		outline: none;
	}
	.reading-find.reading-find input::placeholder {
		color: var(--ink-secondary);
		opacity: 1;
	}
	.reading-find.reading-find .find-clear {
		flex: none;
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.reading-find.reading-find .find-clear:hover {
		background: var(--find-mark);
	}
	.reading-find.reading-find .find-clear:focus-visible {
		outline: 2px solid var(--find-jewel);
		outline-offset: 1px;
	}
	.reading-find.reading-find .find-hint,
	.reading-find.reading-find .find-count,
	.reading-find.reading-find .find-none {
		font-family: var(--font-ui);
		margin: var(--space-8) var(--space-2) 0;
		font-size: var(--text-2);
		line-height: 1.45;
		color: var(--ink-secondary);
	}
	.reading-find.reading-find .find-results {
		max-height: min(60vh, 520px);
		overflow-y: auto;
	}
	.reading-find.reading-find .find-results:empty {
		display: none;
	}
	.reading-find.reading-find .find-group {
		font-family: var(--font-ui);
		border: 0;
		padding: 0;
		line-height: 1.3;
		margin: var(--space-12) var(--space-2) var(--space-4);
		font-size: var(--text-1);
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--find-ink);
	}
	.reading-find.reading-find ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.reading-find.reading-find li {
		margin: 0;
		padding: 0;
	}
	.reading-find.reading-find li + li {
		border-top: 1px solid color-mix(in srgb, var(--ink-tertiary) 30%, transparent);
	}
	.reading-find.reading-find a {
		display: block;
		padding: var(--space-8) var(--space-8);
		border-radius: 6px;
		color: var(--ink-primary);
		text-decoration: none;
		transition: none;
	}
	.reading-find.reading-find a:hover {
		background: var(--find-mark);
	}
	.reading-find.reading-find a:focus-visible {
		outline: 2px solid var(--find-jewel);
		outline-offset: -2px;
	}
	.reading-find.reading-find .find-where {
		display: block;
		font-family: var(--font-ui);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--find-ink);
	}
	.reading-find.reading-find .find-line {
		display: block;
		font-family: var(--font-serif);
		font-size: var(--text-2);
		line-height: 1.4;
		margin-top: var(--space-2);
	}
	.reading-find.reading-find mark {
		background: var(--find-mark);
		color: inherit;
		border-radius: 0;
		box-shadow: 0 1px 0 var(--find-jewel);
	}


	.reading-find.reading-find .find-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px; /* space: the hidden-text pattern */
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
</style>
