<script lang="ts">
	/* LANE 180 (2026-12-21; Dann asked, from his first iPhone read): THE NEXT STEP FOR A SCORE WITH NO WORDS, WHERE THE SINGER LOOKS.
	   The scan's own banner (`ScanBanner`) sits in the drawer under the file field, and on a phone the drawer closes after a read
	   (`stepAside`), so a singer who reads a photo meets MELODY's notes with nothing under them and no word on what to do. This card
	   sits over MELODY, on screen only, and names the shortest path first: a poem pasted into an empty POEM on a wordless score is
	   taken by LYRICS and seated under the notes (`lyricsTakesPoem`, `text/witness-lines.ts`). A score read in part keeps the drawer
	   banner's own sentence, with its bars as links. It shares the drawer banner's dismissal, so one × hides both.
	   Wording: body and button ruled by Dann 2026-12-21 22:14 UTC (`markup.wordless.*`). */
	import type { Snippet } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import type { ScanNoticeKey } from '$lib/score/ingestion/ingest';
	import ScanBanner from '$lib/components/Drawer/ScanBanner.svelte';

	interface Props {
		language: Language;
		/** The drawer banner's key and its argument: the file's name, or the unread bars. */
		noticeKey?: ScanNoticeKey;
		arg?: string;
		/** Opens INPUT on POEM. */
		onpoem?: () => void;
		onbar?: (bar: number) => void;
		ondismiss: () => void;
		/** Another note to show in this card, with the name a screen reader gives it (`ChorusNote.svelte`). */
		label?: string;
		children?: Snippet;
	}
	let { language, noticeKey, arg = '', onpoem, onbar = () => {}, ondismiss, label, children }: Props = $props();

	const partly = $derived(noticeKey === 'upload.banner.pageUnread' || noticeKey === 'upload.banner.pagesUnread' || noticeKey === 'upload.banner.wordsPartlyRead' || noticeKey === 'upload.banner.wordsPartlyReadOne');

	/* Desk review (2026-12-21): centred on the window, the card ran under CONTROLS at 1440 px. It is centred on the column it
	   sits over: MELODY's first page sheet, or failing that the documents' column (right of CONTROLS on a wide screen; the whole
	   width on a phone), measured as it moves. */
	let el: HTMLElement | undefined = $state();
	let centre: number | undefined = $state();
	$effect(() => {
		const column = el?.parentElement;
		if (!column) return;
		let sheet: Element | null = null;
		let frame = 0;
		const measure = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const now = column.querySelector('.paper-page');
				if (now !== sheet) { if (sheet) ro.unobserve(sheet); sheet = now; if (sheet) ro.observe(sheet); }
				const r = (sheet ?? column).getBoundingClientRect();
				centre = r.left + r.width / 2;
			});
		};
		const ro = new ResizeObserver(measure);
		const mo = new MutationObserver(measure); // the sheet arrives, or moves, after the card
		ro.observe(column);
		mo.observe(column, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
		window.addEventListener('resize', measure);
		measure();
		return () => { cancelAnimationFrame(frame); ro.disconnect(); mo.disconnect(); window.removeEventListener('resize', measure); };
	});
</script>

<aside bind:this={el} style:left={centre === undefined ? undefined : `${centre}px`} class="wordless-hint" data-wordless-hint aria-label={label ?? t('markup.wordless.label', language)}>
	{#if children}
		{@render children()}
		{@render dismiss()}
	{:else if noticeKey && partly}
		<ScanBanner {noticeKey} {arg} {language} {onbar} {ondismiss} />
	{:else}
		<p class="wordless-text">{t('markup.wordless.body', language)}</p>
		<button type="button" class="wordless-open" onclick={onpoem}>{t('markup.wordless.openPoem', language)}</button>
		{@render dismiss()}
	{/if}
</aside>

{#snippet dismiss()}
	<button type="button" class="wordless-x" aria-label={t('upload.banner.dismiss', language)} onclick={ondismiss}><span aria-hidden="true">×</span></button>
{/snippet}

<style>
	.wordless-hint {
		position: fixed;
		left: 50%;
		transform: translateX(-50%);
		bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px));
		z-index: 30;
		box-sizing: border-box;
		width: min(34rem, calc(100vw - 2rem));
		padding: var(--space-12) var(--space-40) var(--space-12) var(--space-16);
		background: #fffdf8;
		color: var(--ink-primary);
		border: 1px solid var(--lavender);
		border-left: 4px solid var(--lavender-ink);
		border-radius: 12px;
		box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
		font-size: var(--text-2); /* the chrome's body size; at 16 the card ran four lines on a phone and climbed under the Loupe */
		line-height: 1.45;
	}
	/* Below 1024 px CONTROLS lowers to a 44 px pull at the screen's foot (Drawer.svelte); the hint sits just above it. */
	@media (max-width: 1023px) {
		.wordless-hint {
			bottom: calc(var(--pull-height) + 0.75rem + env(safe-area-inset-bottom, 0px));
		}
	}
	/* This card is the box here: the notice's own squircle (`ScanBanner`) comes off. */
	.wordless-hint :global(.scan-banner) {
		margin: 0;
		padding: 0;
		border: none;
		background: none;
	}
	.wordless-hint :global(.scan-banner > p) {
		padding-right: 0;
	}
	.wordless-hint :global(.banner-x) {
		top: -0.25rem;
		right: -2rem;
	}
	.wordless-text {
		margin: 0 0 var(--space-8);
	}
	.wordless-open {
		font: inherit;
		font-weight: 600;
		color: var(--ink-on-jewel);
		background: var(--lavender-ink);
		border: none;
		border-radius: 999px;
		padding: var(--space-8) var(--space-12);
		min-height: 2.25rem;
		cursor: pointer;
	}
	.wordless-x {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		width: 1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		font: inherit;
		font-size: var(--text-4);
		line-height: 1;
		color: var(--ink-tertiary);
		background: transparent;
		border: none;
		border-radius: 6px;
		padding: 0;
		cursor: pointer;
	}
	@media print {
		.wordless-hint {
			display: none;
		}
	}
</style>
