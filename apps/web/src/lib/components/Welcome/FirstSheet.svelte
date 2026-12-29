<!--
	THE FIRST-STEPS SHEET, A TRIAL (`voice/trial/short-path.ts`; on only with `?trial=vowels`): what a singer can do with *Ilya*, on a floating sheet over
	an untouched page. Dann 2026-12-28: one sheet for every tab, with a pale tint on the open tab's row (23:41 UTC), and *Ilya*'s name in the bar brings it
	back (23:43 UTC). The vowel row's words are ruled, English and French (23:49 UTC). NOT RULED: the other words, and the shape without numbers, in which two pages hang from the vowels by a thin rose line.
	A row is always pressable: the vowels make MELODY and INSIGHTS the singer's own, and nothing is locked without them.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import Italics from '$lib/components/Italics.svelte';
	import type { TabId } from '$lib/destinations';
	import type { Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import { portal } from '$lib/portal';
	import melodyEn from './trial-pictures/melody_en.webp';
	import melodyFr from './trial-pictures/melody_fr.webp';
	import textEn from './trial-pictures/text_en.webp';
	import textFr from './trial-pictures/text_fr.webp';
	import voiceEn from './trial-pictures/voice_en.webp';
	import voiceFr from './trial-pictures/voice_fr.webp';

	import type { FirstPlace } from './first-steps.svelte';

	type Place = 'text' | 'voice' | 'markup' | 'insights';
	interface Props {
		language: Language;
		activeTab: TabId;
		onclose: () => void;
		ongo: (place: FirstPlace) => void;
	}
	let { language, activeTab, onclose, ongo }: Props = $props();

	const WORDS = {
		en: {
			title: 'What you can do with Ilya',
			text: ['Transcribe a Russian poem', 'Paste it in INPUT, then read it in TEXT.'],
			voice: ['Your resonance profile', 'Record your vowels in VOICE, one at a time.'],
			markup: ['See where your vowels turn', 'Add a score in INPUT, then open MELODY.'],
			insights: ['Study where the song meets your voice', 'With your profile and the same score, open INSIGHTS.'],
			finding: 'In bars 11, 37, 42, 71, and 85, each leap crosses…',
			learn: 'LEARN', learnWhat: 'teaches Russian lyric diction.', guideLead: 'The', guide: 'GUIDE', guideWhat: 'explains Ilya.',
			back: 'To see this page again, press', backEnd: 'at the top.', close: 'Close'
		},
		fr: {
			title: 'Ce que vous pouvez faire avec Ilya',
			text: ['Transcrire un poème russe', 'Collez-le dans ENTRÉE, puis lisez-le dans le TEXTE.'],
			voice: ['Votre profil de résonances', 'Captez vos voyelles dans VOIX, une à la fois.'],
			markup: ['Voir où le timbre de vos voyelles change', 'Ajoutez une partition dans ENTRÉE, puis ouvrez le CHANT.'],
			insights: ['Étudier la rencontre de la pièce et de votre voix', 'Avec votre profil et la même partition, ouvrez les APERÇUS.'],
			finding: 'Aux mesures 11, 37, 42, 71 et 85, chaque saut…',
			learn: 'LEÇONS', learnLead: 'Les', learnWhat: 'enseignent la diction lyrique russe.', guideLead: 'Le', guide: 'GUIDE', guideWhat: 'explique Ilya.',
			back: 'Pour revoir cette page, appuyez sur', backEnd: ', en haut.', close: 'Fermer'
		}
	} as const;
	const w = $derived(WORDS[language]);
	const pictures = $derived(language === 'fr' ? { text: textFr, voice: voiceFr, markup: melodyFr } : { text: textEn, voice: voiceEn, markup: melodyEn });

	let sheet: HTMLElement | undefined = $state();
	$effect(() => {
		const shell = document.querySelector('.app-shell');
		shell?.setAttribute('inert', '');
		queueMicrotask(() => sheet?.focus());
		return () => shell?.removeAttribute('inert');
	});
	/** The bar's name takes the focus back, because it is the way in. */
	async function close(then?: () => void) {
		onclose();
		await tick();
		if (then) then();
		else document.querySelector<HTMLElement>('header .sigil')?.focus();
	}
	const go = (place: Parameters<Props['ongo']>[0]) => void close(() => ongo(place));

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			void close();
		} else if (e.key === 'Tab' && sheet) {
			const list = [...sheet.querySelectorAll<HTMLElement>('button')];
			const first = list[0];
			const last = list[list.length - 1];
			const here = document.activeElement;
			if (e.shiftKey ? here === first || here === sheet : here === last) {
				e.preventDefault();
				(e.shiftKey ? last : first).focus();
			}
		}
	}
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#snippet row(place: Place, family: string)}
	{@const words = w[place][0].split(' ')}
	<button type="button" class="row {family}" class:here={activeTab === place} onclick={() => go(place)}>
		<span class="words"><span class="what">{words.slice(0, -1).join(' ')} <span class="last">{words.at(-1)}<svg class="way" viewBox="0 0 10 10" aria-hidden="true"><polyline points="3,1.5 7,5 3,8.5" /></svg></span></span><span class="how">{w[place][1]}</span></span>
		{#if place === 'insights'}
			<span class="picture finding" aria-hidden="true">{w.finding}</span>
		{:else}
			<img class="picture" src={pictures[place]} alt="" />
		{/if}
	</button>
{/snippet}

<div class="overlay" use:portal>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Escape and Close do the same for a keyboard) -->
	<div class="scrim" onclick={(e) => e.target === e.currentTarget && void close()}>
		<div bind:this={sheet} class="sheet" role="dialog" aria-modal="true" aria-labelledby="first-sheet-title" tabindex="-1">
			<div class="head">
				<h2 id="first-sheet-title"><Italics text={ilyaItalic(w.title)} /></h2>
				<button type="button" class="close" onclick={() => void close()}>{w.close}</button>
			</div>
			{@render row('text', 'sage')}
			<div class="group">
				{@render row('voice', 'rose')}
				<div class="from">
					{@render row('markup', 'lavender')}
					{@render row('insights', 'rose')}
				</div>
			</div>
			<div class="foot">
				<p>
					{'learnLead' in w ? `${w.learnLead} ` : ''}<button type="button" class="door" onclick={() => go('learn')}>{w.learn}</button> {w.learnWhat}
					{w.guideLead} <button type="button" class="door" onclick={() => go('guide')}>{w.guide}</button> <Italics text={ilyaItalic(w.guideWhat)} />
				</p>
				<p>{w.back} <span class="name">[<em>Ilya</em>]</span>{language === 'en' ? ' ' : ''}{w.backEnd}</p>
			</div>
		</div>
	</div>
</div>

<style>
	.overlay {
		display: contents;
	}
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 9390; /* under the welcome sheet, over the cards */
		display: grid;
		place-items: center;
		padding: var(--space-24);
		box-sizing: border-box;
		background: rgba(var(--ink-primary-rgb), 0.36);
	}
	.sheet {
		box-sizing: border-box;
		width: min(100%, 760px);
		max-height: 100%;
		overflow: hidden auto;
		padding: 0 var(--space-32) var(--space-24);
		background: var(--drawer-bg);
		box-shadow: var(--float-shadow);
		font-family: var(--font-sans);
		font-size: var(--text-3);
		color: var(--ink-primary);
	}
	.sheet:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 2px;
	}
	.head {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-16);
		padding: var(--space-24) 0 var(--space-16);
		background: var(--drawer-bg);
	}
	h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-5);
		font-weight: 600;
		line-height: 1.2;
	}
	.sheet :global(em) {
		font-style: italic;
	}
	.close {
		flex: none;
		min-height: 44px;
		padding: 0 var(--space-20);
		border: 1px solid var(--ink-tertiary);
		border-radius: 999px;
		background: none;
		font: inherit;
		font-weight: 600;
		color: var(--ink-primary);
		cursor: pointer;
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-16);
		width: 100%;
		padding: var(--space-12);
		border: 0;
		background: none;
		font: inherit;
		text-align: left;
		color: inherit;
		cursor: pointer;
	}
	.sage {
		--ink: var(--sage-ink);
		--wash: var(--sage-wash);
	}
	.rose {
		--ink: var(--rose-ink);
		--wash: var(--rose-wash);
	}
	.lavender {
		--ink: var(--lavender-ink);
		--wash: var(--lavender-wash);
	}
	.row.here {
		background: var(--wash);
	}
	.row:hover .what {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.words {
		flex: 1;
	}
	.what,
	.how {
		display: block;
		line-height: 1.35;
	}
	.what {
		font-weight: 600;
		color: var(--ink);
	}
	/* A row is a way in, also the one whose title is a name and not an action. The bands' own chevron. */
	.last {
		white-space: nowrap; /* the chevron never wraps alone */
	}
	.way {
		width: 10px;
		height: 10px;
		margin-left: var(--space-8);
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.how {
		margin-top: var(--space-2);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.picture {
		flex: none;
		width: 136px;
		height: 68px;
		object-fit: cover;
		object-position: left center;
	}
	.finding {
		box-sizing: border-box;
		overflow: hidden;
		padding: var(--space-8);
		background: var(--paper-light);
		font-family: var(--font-serif);
		font-size: var(--text-1);
		line-height: 1.4;
	}
	/* The poem stands by itself. The vowels and what grows from them are one piece, set apart by space and joined by a line. */
	.group {
		margin-top: var(--space-12);
		padding-top: var(--space-12);
		border-top: 1px solid var(--stone-300);
	}
	.from {
		position: relative;
		margin-left: var(--space-24);
		padding-left: var(--space-16);
	}
	/* One line from under the vowels, with a short arm to each page. */
	.from::before {
		content: '';
		position: absolute;
		left: 0;
		top: calc(-1 * var(--space-8));
		bottom: 25%;
		border-left: 2px solid var(--rose);
	}
	.from .row {
		position: relative;
	}
	.from .what {
		font-weight: 500; /* a step quieter than the vowels they grow from */
	}
	.from .row::before {
		content: '';
		position: absolute;
		left: calc(-1 * var(--space-16));
		top: 50%;
		width: var(--space-16);
		border-top: 2px solid var(--rose);
	}
	.foot {
		margin-top: var(--space-16);
		padding-top: var(--space-12);
		border-top: 1px solid var(--stone-300);
		font-size: var(--text-2);
		line-height: 1.7;
		color: var(--ink-secondary);
	}
	.foot p {
		margin: 0;
	}
	.door {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: var(--ink-primary);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.name {
		font-size: var(--text-3);
		color: var(--sage-ink);
		white-space: nowrap;
	}
	.name em {
		font-family: var(--font-serif);
	}
	.row:focus-visible,
	.close:focus-visible,
	.door:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 2px;
	}
	@media screen and (max-width: 700px) {
		.scrim {
			padding: var(--space-16);
		}
		.sheet {
			padding: 0 var(--space-16) var(--space-16);
		}
		.head {
			padding: var(--space-16) 0 var(--space-12);
		}
		.row {
			gap: var(--space-12);
			padding: var(--space-8);
		}
		.picture {
			width: 88px;
			height: 56px;
		}
		.finding {
			padding: var(--space-4);
			line-height: 1.25;
		}
		.from {
			margin-left: var(--space-12);
			padding-left: var(--space-12);
		}
		.from .row::before {
			left: calc(-1 * var(--space-12));
			width: var(--space-12);
		}
	}
	@media print {
		.overlay {
			display: none;
		}
	}
</style>
