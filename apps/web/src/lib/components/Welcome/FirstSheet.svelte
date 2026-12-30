<!--
	THE FIRST PAGE: the three ways into *Ilya*, on a floating sheet over an untouched page. Dann, 2026-12-29 UTC: three elements, Text, Score, and Voice
	(03:46); one size for the three headings (03:49); nothing else to press but Close, and no link to the GUIDE (03:53); lines that stop short of the margins,
	serif headings, and sans explanations (04:21). It opens once by itself, after the welcome sheet, for a singer with no song; *Ilya*'s name in the bar brings
	it back (2026-12-28, 23:43). The whole column, or the whole row on a phone, is the button.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { portal } from '$lib/portal';
	import type { FirstPlace } from './first-steps.svelte';

	interface Props {
		language: Language;
		onclose: () => void;
		ongo: (place: FirstPlace) => void;
	}
	let { language, onclose, ongo }: Props = $props();

	/** n = 5, Ilya's squircle (`voice/opening/outline.ts`): 2 to the power 2.32. */
	const SQUIRCLE = 'superellipse(2.32)';

	let sheet: HTMLElement | undefined = $state();
	$effect(() => {
		const shell = document.querySelector('.app-shell');
		shell?.setAttribute('inert', '');
		queueMicrotask(() => sheet?.focus());
		return () => shell?.removeAttribute('inert');
	});
	/** The bar's name takes the focus back, because it is the way in. Its ring shows only for a keyboard: after a mouse or a finger it would mark a thing nobody asked about (Dann's screenshot, 2026-12-30 06:49 UTC). */
	async function close(then?: () => void, byKeyboard = true) {
		onclose();
		await tick();
		if (then) then();
		else document.querySelector<HTMLElement>('header .sigil')?.focus({ focusVisible: byKeyboard } as FocusOptions);
	}
	/** A press of Enter or Space on a button is a click with no count; a mouse or a finger counts one. */
	const shut = (e: MouseEvent) => void close(undefined, e.detail === 0);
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

{#snippet way(place: FirstPlace)}
	<button type="button" class="way {place}" style:corner-shape={SQUIRCLE} onclick={() => go(place)}>
		<span class="name">{t(`first.${place}`, language)}<svg class="chevron" viewBox="0 0 10 10" aria-hidden="true"><polyline points="3,1.5 7,5 3,8.5" /></svg></span>
		<span class="line">{#each t(`first.${place}.line`, language).split(/[[\]]/) as part, i (i)}{#if i % 2}<span class="whole">{part}</span>{:else}{part}{/if}{/each}</span>
	</button>
{/snippet}

<div class="overlay" use:portal>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Escape and Close do the same for a keyboard) -->
	<div class="scrim" onclick={(e) => e.target === e.currentTarget && shut(e)}>
		<div bind:this={sheet} class="sheet" style:corner-shape={SQUIRCLE} role="dialog" aria-modal="true" aria-label={t('a11y.home', language)} tabindex="-1">
			<div class="ways">
				{@render way('text')}
				{@render way('score')}
				{@render way('voice')}
			</div>
			<div class="top"><button type="button" class="close" onclick={shut}>{t('first.close', language)}</button></div>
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
		position: relative;
		box-sizing: border-box;
		width: min(100%, 1100px);
		max-height: 100%;
		overflow: hidden auto;
		background: var(--drawer-bg);
		box-shadow: 0 0 0 2px var(--sage-jewel);
		border-radius: 36px; /* shape: the first page's own squircle (Dann 2026-12-30); a plain curve of about the same depth where a browser has no squircle */
		color: var(--ink-primary);
	}
	/* The curve itself stands on the elements (`SQUIRCLE`), because the type check calls `corner-shape` unknown in a stylesheet. */
	@supports (corner-shape: superellipse(2.32)) {
		.sheet {
			border-radius: 96px; /* shape: see above */
		}
		@media (max-width: 1000px) {
			.sheet {
				border-radius: 72px; /* shape: see above, on the narrow sheet */
			}
		}
	}
	/* So a column's focus ring can take the sheet's curve, and the corners never cut it. */
	.ways,
	.way:focus-visible {
		border-radius: inherit;
	}
	.sheet:focus {
		outline: none; /* its edge is already drawn */
	}
	.ways {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
	}
	.way {
		display: flex;
		flex-direction: column;
		gap: var(--space-16);
		min-height: 340px;
		padding: calc(2 * var(--space-48)) var(--space-40) var(--space-40);
		border: 0;
		background: none;
		font-family: var(--font-serif);
		text-align: left;
		cursor: pointer;
	}
	/* The dividing line stops where the words do, short of the sheet's edge (Dann 2026-12-29, 04:16 UTC). */
	.way + .way {
		position: relative;
	}
	.way + .way::before {
		content: '';
		position: absolute;
		inset: 40px auto 40px 0;
		border-left: 1px solid var(--stone-300);
	}
	.name {
		font-size: var(--display-2);
		line-height: 1.1;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}
	.text .name {
		color: var(--sage-ink);
	}
	.score .name {
		color: var(--lavender-ink);
	}
	.voice .name {
		color: var(--rose-ink);
	}
	.chevron {
		width: 12px;
		height: 12px;
		margin-left: var(--space-12);
		vertical-align: 0.1em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line {
		font-family: var(--font-sans);
		font-size: var(--text-4);
		line-height: 1.45;
		text-wrap: balance;
		color: var(--ink-primary);
	}
	.whole {
		white-space: nowrap;
	}
	.way:hover .name {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}
	.top {
		position: absolute;
		top: 16px;
		right: 20px;
	}
	.close {
		min-height: 44px;
		padding: 0 var(--space-16);
		border: 0;
		background: none;
		font-family: var(--font-sans);
		font-size: var(--text-3);
		color: var(--ink-secondary);
		cursor: pointer;
	}
	.way:focus-visible,
	.close:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: -6px;
	}
	/* Three rows where three columns would crowd the lines. */
	@media screen and (max-width: 1000px) {
		.scrim {
			padding: var(--space-16);
		}
		.sheet {
			width: min(100%, 480px);
		}
		.ways {
			grid-template-columns: 1fr;
			padding-top: var(--space-48);
		}
		.way {
			gap: var(--space-8);
			min-height: 0;
			padding: var(--space-40) var(--space-24);
		}
		.way:first-child {
			padding-top: var(--space-8);
		}
		.way + .way::before {
			inset: 0 24px auto;
			border-top: 1px solid var(--stone-300);
			border-left: 0;
		}
		.name {
			font-size: var(--display-1);
			line-height: 1.2;
		}
		.chevron {
			margin-left: var(--space-8);
		}
		.line {
			text-wrap: pretty;
		}
		.top {
			top: 4px;
			right: 8px;
		}
	}
	/* The smallest phones, and a phone on its side: the same page, closer set. */
	@media screen and (max-width: 1000px) and (max-height: 680px) {
		.way,
		.way:first-child {
			padding-block: var(--space-12);
		}
		.way:first-child {
			padding-top: 0;
		}
		.name {
			font-size: var(--text-6);
		}
	}
	@media print {
		.overlay {
			display: none;
		}
	}
</style>
