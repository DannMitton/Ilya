<!-- Under the singer's chart: the vowels Ilya calculates, and the way to record them, dashed as on the recording screen. Nothing once all ten are recorded. -->
<script lang="ts">
	import type { Language } from '$lib/i18n';
	import type { CalibratedFormant, Vowel } from '../engine/types';
	import { isSung } from '../engine/sung';
	import { TOUR_HARDEST } from '../tour';
	import { vowelList } from '../finish-early';
	import { spokenName } from '../vowel-names';
	import { say } from './words';

	let { profile, language, onpick }: { profile: Partial<Record<Vowel, CalibratedFormant>>; language: Language; onpick: (v: Vowel) => void } = $props();
	const left = $derived(TOUR_HARDEST.filter((v) => !isSung(profile[v])));
	const words = $derived(say(left.length === 3 ? 'plenty3' : left.length === 2 ? 'plenty2' : 'plenty1', language, { rest: vowelList(left, language) }));
</script>

{#if left.length}
	<div class="remaining">
		<h3>{say('plenty', language)}</h3>
		<p>{#each words.split(/(\[[^\]]+\]|Ilya)/) as x, i (i)}{#if x === 'Ilya'}<em>Ilya</em>{:else if x.startsWith('[')}<span class="ipa">{x}</span>{:else}{x}{/if}{/each}</p>
		<div class="row">
			{#each left as v (v)}<button type="button" aria-label={say('record', language, { v: spokenName(v, language) })} onclick={() => onpick(v)}>{v}</button>{/each}
		</div>
	</div>
{/if}

<style>
	.remaining {
		padding: var(--space-8) 0 var(--space-12);
		text-align: center;
	}
	h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-5);
		font-weight: 300;
		color: var(--rose-ink);
	}
	p {
		margin: var(--space-4) auto var(--space-12);
		max-width: 32rem;
		font-size: var(--text-3);
		line-height: 1.4;
		text-wrap: balance;
	}
	.ipa {
		font-family: var(--font-ipa-label);
	}
	.row {
		display: flex;
		justify-content: center;
		gap: var(--space-12);
	}
	button {
		width: 3.25rem;
		height: 3.25rem;
		padding: 0;
		border: 1.5px dashed var(--rose-ink);
		border-radius: 50%;
		background: none;
		color: var(--ink-primary);
		font-family: var(--font-ipa-label);
		font-size: 1.45rem; /* type: the vowel in its small circle, as on the recording screen */
		line-height: 1;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 3px solid var(--ink-primary);
		outline-offset: 2px;
	}
</style>
