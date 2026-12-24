<script lang="ts">
	/**
	 * THE IPA KEYS. Prototype (design thread, 2026-12-24). Not ruled, not shipped.
	 *
	 * One letter of one word, and the sound a singer gives it. A press takes effect at once: the word card, the page, and the score
	 * change together, and Back gives the letter to Ilya again. The first row is the letter's own few sounds. Behind it, the vowels sit on the vowel chart, an idea this owes to IPA Palette
	 * by Brian S. "Moses" Hall (MIT); the drawing and the code are Ilya's own, and the symbol names are his (`ipa-names.ts`).
	 */
	import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
	import type { Language } from '$lib/i18n';
	import { say } from './copy';
	import { IPA_NAMES } from './ipa-names';
	import { CHART, CONSONANT_PAIRS, CONSONANT_SINGLES, EXAMPLES, LETTER_SOUNDS, TYPED, VOWELS, isVowelLetter, isVowelSound, otherSoftness, toggleMark } from './keys';

	interface Props {
		letter: string;
		/** The sound now, and Ilya's own, both as the engine writes them. */
		sound: string;
		ilyas: string;
		language: Language;
		notationPrefs: NotationPreferences;
		onpick: (sound: string | null) => void;
		/** How many other places hold the same word with Ilya's sound still at this letter, and the press that changes them too. */
		others?: number;
		onalso?: () => void;
		onclose: () => void;
	}
	let { letter, sound, ilyas, language, notationPrefs, onpick, others = 0, onalso, onclose }: Props = $props();

	const vowelLetter = $derived(isVowelLetter(letter));
	const usual = $derived(LETTER_SOUNDS[letter.toLowerCase()] ?? []);
	const show = (s: string) => applyNotationPreferences(s, notationPrefs, true);
	const glided = $derived(sound.startsWith('j') && sound.length > 1);
	const bare = $derived(glided ? sound.slice(1) : sound);
	const mayGlide = $derived(/^[еёюяи]$/i.test(letter));
	const long = $derived(sound.endsWith('ː'));

	// A letter with one sound of its own (у, ы) opens on the whole set, since its row has nothing to choose
	// svelte-ignore state_referenced_locally
	let more = $state(vowelLetter && usual.length < 2), everything = $state(false), query = $state('');
	let touched = $state<string | null>(null);
	let root: HTMLElement | undefined = $state();

	const about = $derived(touched ?? sound);
	const example = $derived(EXAMPLES[about]);
	const name = (s: string): string => {
		if (s === '') return say('silent', language);
		const row = IPA_NAMES.find((n) => n[1] === s);
		return row ? row[language === 'fr' ? 3 : 2].toLowerCase() : '';
	};
	const label = (s: string) => (s === '' ? say('silent', language) : [`[${show(s)}]`, name(s)].filter(Boolean).join(', '));

	const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
	const found = $derived(IPA_NAMES.filter((n) => query.trim() === '' || fold(n[language === 'fr' ? 3 : 2]).includes(fold(query.trim())) || n[1] === query.trim()));
	const groups = $derived((['v', 'c', 'm'] as const).map((k) => ({ k, rows: found.filter((n) => n[0] === k) })).filter((g) => g.rows.length > 0));

	function pick(s: string) {
		touched = s;
		onpick(s === ilyas ? null : s);
	}
	/** A vowel key changes the vowel and leaves the [j] in front of it where it is. */
	const pickVowel = (v: string) => pick(glided ? `j${v}` : v);

	function typed(e: KeyboardEvent) {
		if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'Escape') { e.stopPropagation(); onclose(); } return; }
		if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onclose(); return; }
		if (e.key === "'") { const o = otherSoftness(sound); if (o) { e.preventDefault(); pick(o); } return; }
		if (e.key === ':') { e.preventDefault(); if (sound) pick(toggleMark(sound, 'ː')); return; }
		const s = TYPED[e.key];
		if (!s) return;
		e.preventDefault();
		if (isVowelSound(s) && vowelLetter) pickVowel(s); else pick(s);
	}

	$effect(() => { root?.querySelector<HTMLElement>('.key.on, .key')?.focus({ preventScroll: true }); });
</script>

{#snippet key(s: string, on: boolean, own: boolean, press: () => void, style = '')}
	<button type="button" class="key" class:on class:own {style} aria-pressed={on} aria-label={label(s)} onclick={press} onmouseenter={() => (touched = s)} onmouseleave={() => (touched = null)}>{#if s === ''}<small>{say('silent', language)}</small>{:else}{show(s)}{/if}</button>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="ipa-keys" role="group" aria-label={say('open', language)} bind:this={root} onkeydown={typed}>
	<div class="row">
		{#each usual as u}{@render key(u, sound === u, true, () => pick(u))}{/each}
		{#if !usual.includes(sound)}{@render key(sound, true, true, () => pick(sound))}{/if}
	</div>

	<div class="line"><p class="about" aria-live="polite">
		{#if about === ''}<b>–</b> {say('silent', language)}
		{:else}<b>[{show(about)}]</b>
			{#if example}{say('like', language)} <span class="word" lang="ru">{example[0].slice(0, example[1])}<mark>{example[0][example[1]]}</mark>{example[0].slice(example[1] + 1)}</span>{:else}{name(about)}{/if}{/if}
	</p>{#if sound !== ilyas}<button type="button" class="chip back" onclick={() => pick(ilyas)}>{say('back', language)} [{ilyas === '' ? '–' : show(ilyas)}]</button>{/if}</div>

	{#if mayGlide || (!vowelLetter && sound)}<div class="row tools">
		{#if mayGlide}<button type="button" class="chip" aria-pressed={glided} onclick={() => pick(glided ? bare : `j${bare}`)}>{say('glide', language)}</button>{/if}
		{#if !vowelLetter && sound}<button type="button" class="chip" aria-pressed={long} onclick={() => pick(toggleMark(sound, 'ː'))}>{say('long', language)}</button>{/if}
	</div>{/if}

	{#if others > 0}<button type="button" class="chip also" onclick={onalso}>{(others === 1 ? say('alsoOne', language) : say('also', language).replace('{n}', String(others)))}</button>{/if}

	<button type="button" class="more" aria-expanded={more} onclick={() => (more = !more)}>{say(vowelLetter ? 'chart' : 'consonants', language)}</button>
	{#if more && vowelLetter}
		<div class="chart">
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100V100H42Z M14 50H100 M28 75H100" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke" /></svg>
			{#each VOWELS as v}
				{@render key(v, bare === v, false, () => pickVowel(v), `left:${CHART[v][0]}%;top:${CHART[v][1] * 25}%`)}
			{/each}
		</div>
	{:else if more}
		<div class="pairs">
			{#each CONSONANT_PAIRS as [h, p]}<span class="pair">{@render key(h, sound === h, false, () => pick(h))}{@render key(p, sound === p, false, () => pick(p))}</span>{/each}
			{#each CONSONANT_SINGLES as c}{@render key(c, sound === c, false, () => pick(c))}{/each}
		</div>
	{/if}

	<button type="button" class="more" aria-expanded={everything} onclick={() => (everything = !everything)}>{say('all', language)}</button>
	{#if everything}
		<input class="find" type="search" placeholder={say('find', language)} aria-label={say('find', language)} bind:value={query} />
		{#each groups as g}
			<p class="group">{say(g.k === 'v' ? 'vowels' : g.k === 'c' ? 'others' : 'marks', language)}</p>
			<div class="row wide">
				{#each g.rows as [k, s]}
					<button type="button" class="key" class:on={k === 'm' ? sound.endsWith(s) : sound === s} aria-label={`${s}, ${name(s)}`} title={name(s)}
						onmouseenter={() => (touched = s)} onmouseleave={() => (touched = null)}
						onclick={() => (k === 'm' ? sound && pick(toggleMark(sound, s)) : pick(s))}>{k === 'm' && /\p{M}/u.test(s) ? `◌${s}` : s}</button>
				{/each}
			</div>
		{/each}
	{/if}

	<button type="button" class="done" onclick={onclose}>{say('done', language)}</button>
</div>

<style>
	.ipa-keys { display: flex; flex-direction: column; gap: 10px; font-family: var(--font-sans); }
	.key {
		min-width: 40px; height: 40px; padding: 0 6px; border: 1px solid transparent; border-radius: 6px;
		background: color-mix(in srgb, var(--sage) 14%, #F5F0E8); color: var(--ink-secondary);
		font-family: var(--font-sans); font-size: 1.15rem; line-height: 1; cursor: pointer;
	}
	.key.own { background: #fff; border-color: var(--sage); color: var(--ink-primary); }
	.key:hover { border-color: var(--sage-jewel); }
	.key.on { background: var(--sage-jewel); border-color: var(--sage-jewel); color: #fff; }
	:is(.key, .chip, .more, .done, .find):focus-visible { outline: 2px solid var(--sage-jewel); outline-offset: 2px; }

	.chart { position: relative; height: 196px; margin: 20px 20px 22px; }
	.chart svg { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--sage); opacity: 0.55; }
	.chart .key { position: absolute; transform: translate(-50%, -50%); }

	.row { display: flex; flex-wrap: wrap; gap: 6px; }
	.pairs { display: flex; flex-wrap: wrap; gap: 8px 14px; }
	.pair { display: inline-flex; gap: 1px; }
	.pair .key:first-child { border-radius: 6px 0 0 6px; }
	.pair .key:last-child { border-radius: 0 6px 6px 0; }

	.line { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; }
	.about { margin: 0; font-size: 0.95rem; color: var(--ink-secondary); }
	.about b { font-weight: 600; color: var(--ink-primary); }
	.word { font-family: var(--font-serif); color: var(--ink-primary); }
	.word mark { background: none; color: var(--sage-ink); font-weight: 700; }

	.chip, .done { border-radius: 999px; font-family: var(--font-sans); font-size: 0.8rem; padding: 0.4rem 0.9rem; cursor: pointer; }
	.chip { background: var(--paper-cream); border: 1px solid var(--stone-300); color: var(--ink-primary); }
	.chip[aria-pressed='true'] { background: var(--sage-jewel); border-color: var(--sage-jewel); color: #fff; }
	.chip.back { white-space: nowrap; border-color: var(--sage-jewel); color: var(--sage-ink); }
	.done { align-self: flex-end; background: none; border: 1px solid var(--stone-300); color: var(--ink-primary); }

	.key small { font-size: 0.8rem; }
	.also { align-self: flex-start; border-color: var(--sage-jewel); color: var(--sage-ink); }
	.group { margin: 0; font-size: 0.8rem; color: var(--ink-secondary); }
	.more { display: flex; justify-content: space-between; align-items: center; padding: 8px 0 0; border: none; border-top: 1px solid var(--stone-300); background: none; font-family: var(--font-sans); font-size: 0.85rem; color: var(--sage-ink); text-align: left; cursor: pointer; }
	.more::after { content: ''; width: 7px; height: 7px; border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); margin: 0 4px 3px 0; }
	.more[aria-expanded='true']::after { transform: rotate(-135deg); margin-bottom: -3px; }
	.find::-webkit-search-cancel-button { -webkit-appearance: none; }
	.find { padding: 0.45rem 0.6rem; border: 1px solid var(--sage); border-radius: 3px; background: #fff; font: inherit; font-size: 16px; }
	@media (pointer: coarse) { .key { min-width: 44px; height: 44px; } .chart { height: 212px; } .chip, .done { min-height: 44px; font-size: 0.9rem; } .more { min-height: 44px; } }
</style>
