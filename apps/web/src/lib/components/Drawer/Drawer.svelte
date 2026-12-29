<script lang="ts">
	/**
	 * THE DRAWER: the controls beside the paper on a desk, and over it on a phone.
	 *
	 * In Studio it is one path of five bands, read top to bottom: REPERTOIRE, PIECE, INPUT, ANALYSIS, VOICE. Each opens and closes, and a closed
	 * band shows one line that says its state (Dann 2026-09-10). It draws the same on both of Studio's documents, so nothing in it moves when the
	 * singer turns from one to the other. In LEARN and the GUIDE it holds the table of contents (`ReadingToc.svelte`). The calibration takes the
	 * whole of it (`TakeoverFrame.svelte`).
	 *
	 * The bands' contents are snippets, so their state stays in `+page.svelte`.
	 */
	import type { Snippet } from 'svelte';
	import { tick, untrack } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import type { Destination, TabId } from '$lib/destinations';
	import Chevron from '$lib/components/Chevron.svelte';
	import Ru from '$lib/components/Ru.svelte';
	import ReadingToc from '$lib/components/Reading/ReadingToc.svelte';
	import DrawerPull from './DrawerPull.svelte';
	import TakeoverFrame from './TakeoverFrame.svelte';
	import { drawerSwipe } from './drawer-swipe';
	import { SectionSet, BAND_IDS } from './sections.svelte';
	import { splitDates } from './bandState';
	import { revealScrollTop, revealYieldsRestore } from './reveal-scroll';
	import { arriveAtCard } from './word-arrival';

	interface Props {
		width: number;
		/** Phone only: whether the drawer is up. */
		raised: boolean;
		/** Whether the layout is the phone's: every window under 1024 px (`layout.ts`). */
		phoneLayout: boolean;
		/** The desk's CONTROLS, hidden by the header's button (Dann 2026-12-22). It stays mounted, so its scroll place and an open take survive. */
		hidden?: boolean;
		language: Language;
		/** Where the singer is: Studio, LEARN, or the GUIDE. */
		destination: Destination;
		/** The document on the paper. The pull names it, and `data-tab` carries it for the tests; no style reads it. */
		activeTab: TabId;
		/** The heading the reader has reached in LEARN or the GUIDE. */
		activeHeadingId: string | null;
		repertoireGroup?: Snippet;
		/** PIECE's contents: the metadata fields. */
		metadataBody?: Snippet;
		inputGroup?: Snippet;
		analysisGroup?: Snippet;
		scoreGroup?: Snippet;
		/** The drawer's one open set. It holds the bands (`BAND_IDS`) and the stations inside them; `+page.svelte` owns, restores, and stores it. */
		sections: SectionSet;
		/** Each band's state line, already in the singer's language (`bandState.ts`). Empty draws no line. */
		repertoireState?: string;
		pieceState?: string;
		/** Whether PIECE's title came from the score's own heading. Draws the tag. */
		pieceFromScore?: boolean;
		inputState?: string;
		analysisState?: string;
		/** What ANALYSIS still says while it is open: how many words are left to verify, which the one open word can't show. */
		analysisOpenState?: string;
		scoreState?: string;
		/** The calibration. Always drawn on Studio and hidden until it is entered (`TakeoverFrame.svelte` says why). */
		voiceTakeover?: Snippet;
		takeoverActive?: boolean;
		onexittakeover?: () => void;
		/** Raise or lower the drawer on a phone. */
		ontogglepull: () => void;
		/**
		 * A counter that goes up when the singer asks for something the drawer holds: a word tap, or a link that opens a pane or a station. The page
		 * has already opened it; this asks the drawer to scroll to `revealTarget`, a selector ('' is ANALYSIS's head, the word tap's).
		 * `reveal-scroll.ts` decides. Ignored while the calibration is up.
		 */
		revealRequest?: number;
		revealTarget?: string;
		/** The Loupe has the screen, so a swipe does nothing (Dann 2026-09-02). */
		gesturesBlocked?: boolean;
		ontabchange: (tab: TabId) => void;
		onheadingnavigate: (id: string) => void;
	}

	let {
		width, raised, phoneLayout, hidden = false, language, destination, activeTab, activeHeadingId = null,
		repertoireGroup, metadataBody, inputGroup, analysisGroup, scoreGroup, sections,
		repertoireState = '', pieceState = '', pieceFromScore = false, inputState = '', analysisState = '', analysisOpenState = '', scoreState = '',
		voiceTakeover, takeoverActive = false, onexittakeover, ontogglepull, revealRequest = 0, revealTarget = '', gesturesBlocked = false,
		ontabchange, onheadingnavigate,
	}: Props = $props();

	/* A swipe down anywhere on the drawer sends it away; the pull's own swipe brings it back. */
	const swipe = drawerSwipe(() => gesturesBlocked, (way) => { if (way === 'down' && phoneLayout && raised) ontogglepull(); });

	let scroller: HTMLElement | undefined = $state();

	/* The calibration gives the drawer back where the singer left it, unless a link asked to go somewhere else. What was open stays open by itself,
	   because nothing unmounts; the scroll does not, because a hidden box has none. A pre-effect reads it while the box still has its layout, and
	   the write waits a frame for the layout to come back. */
	let stowedScrollTop = 0;
	let restoreQueued = false; // a restore is waiting for its frame
	let restoreYields = false; // a reveal ran in that window and decides the scroll
	let takeoverWas = false;
	$effect.pre(() => {
		const active = takeoverActive;
		if (active === takeoverWas) return;
		takeoverWas = active;
		const el = scroller;
		if (!el) return;
		if (active) {
			stowedScrollTop = el.scrollTop;
		} else {
			restoreQueued = true;
			restoreYields = false;
			requestAnimationFrame(() => {
				restoreQueued = false;
				if (!restoreYields) el.scrollTop = stowedScrollTop;
			});
		}
	});

	/* The drawer scrolls by itself only when the singer asks for something it holds (Dann 2026-11-16). Opening a band or a station opens it in place.
	   A link pressed as the calibration is left wins over the restore. */
	let revealSeen = 0;
	$effect(() => {
		const n = revealRequest;
		if (n === revealSeen) return;
		revealSeen = n;
		void tick().then(() => {
			const el = scroller;
			if (!el || untrack(() => takeoverActive)) return;
			const head = el.querySelector(revealTarget || '[data-band-head="analysis"]');
			if (revealYieldsRestore(restoreQueued, !!head)) restoreYields = true;
			const win = el.getBoundingClientRect(), box = head?.getBoundingClientRect();
			const to = revealScrollTop({
				phone: phoneLayout,
				link: !!revealTarget,
				scrollTop: el.scrollTop,
				window: { top: win.top, bottom: win.bottom },
				head: box ? { top: box.top, bottom: box.bottom } : null,
			});
			if (to !== null) el.scrollTop = to;
			if (!revealTarget) arriveAtCard(el); // a word tap brings the card wholly into view, focuses it, and signals (`word-arrival.ts`)
		});
	});
</script>

{#if phoneLayout}
	<DrawerPull {raised} {language} {activeTab} {gesturesBlocked} onpull={ontogglepull} />
{/if}
<!-- `inert` while it is lowered: a drawer moved off the screen is still in the page, and `aria-hidden` alone would leave its rows in the Tab order. -->
<aside
	class="drawer"
	class:lowered={phoneLayout && !raised}
	class:hidden-desk={hidden}
	class:reading={destination !== 'studio'}
	data-tab={activeTab}
	style={phoneLayout ? '' : `width: ${width}px`}
	aria-label={t('a11y.drawer', language)}
	inert={(phoneLayout && !raised) || hidden}
	ontouchstart={swipe.begin}
	ontouchend={swipe.end}
>
	<div class="drawer-clip">
	<div class="drawer-body" id="drawer-body" style="{phoneLayout ? '' : `width: ${width}px`}">
		<div class="drawer-content" class:stowed={takeoverActive} bind:this={scroller}>
			{#if destination === 'studio'}
				<!-- The whole 40 px band is the toggle, with a bare chevron at its right end. A div and not an h2, so VoiceOver says "button,
				     collapsed" and not only "heading level 2". -->
				{#snippet bandHead(id: string, label: string, state: string, fromScore: boolean, openState = '')}
					{@const open = sections.has(id)}{@const line = splitDates(open ? openState : state)}
					<div class="group-band caps-label" data-band-head={id}>
						<button type="button" class="band-toggle" aria-expanded={open} aria-controls={open ? `band-${id}` : undefined} onclick={() => sections.toggle(id)}>
							<span class="band-name">{label}</span>
							<Chevron point={open ? 'up' : 'down'} />
						</button>
					</div>
					{#if line.text}
						<p class="band-state">
							<span class="band-state-text"><span class="band-state-head"><Ru text={line.text} /></span>{#if line.dates}<span class="band-state-dates">{line.dates}</span>{/if}</span>
							{#if fromScore}<span class="from-score">{t('meta.fromScore', language)}</span>{/if}
						</p>
					{/if}
				{/snippet}
				<section class="group group-repertoire">
					{@render bandHead(BAND_IDS.repertoire, t('songs.heading', language), repertoireState, false)}
					{#if sections.has(BAND_IDS.repertoire)}
						<div class="band-body" id="band-repertoire">{@render repertoireGroup?.()}</div>
					{/if}
				</section>
				<!-- PIECE, not Song: "some will be arias" (Dann 2026-09-02). -->
				<section class="group group-piece">
					{@render bandHead(BAND_IDS.piece, t('group.piece', language), pieceState, pieceFromScore)}
					{#if sections.has(BAND_IDS.piece)}
						<div class="band-body" id="band-piece">
							{#if metadataBody}<div class="band-inset">{@render metadataBody()}</div>{/if}
						</div>
					{/if}
				</section>
				<section class="group group-input">
					{@render bandHead(BAND_IDS.input, t('group.input', language), inputState, false)}
					{#if sections.has(BAND_IDS.input)}
						<div class="band-body" id="band-input">{@render inputGroup?.()}</div>
					{/if}
				</section>
				<section class="group group-analysis">
					{@render bandHead(BAND_IDS.analysis, t('console.placeholder', language), analysisState, false, analysisOpenState)}
					{#if sections.has(BAND_IDS.analysis)}
						<div class="band-body" id="band-analysis">{@render analysisGroup?.()}</div>
					{/if}
				</section>
				<!-- VOICE. Its id stays `scoreMarkup`, the value every singer's browser has stored. -->
				<section class="group group-score">
					{@render bandHead(BAND_IDS.scoreMarkup, t('group.scoreMarkup', language), scoreState, false)}
					{#if sections.has(BAND_IDS.scoreMarkup)}
						<div class="band-body" id="band-scoreMarkup">{@render scoreGroup?.()}</div>
					{/if}
				</section>
			{:else}
				{#key destination}
					<ReadingToc doc={destination} {language} {activeHeadingId} {scroller} ondocchange={ontabchange} onnavigate={onheadingnavigate} />
				{/key}
			{/if}
		</div>
		{#if destination === 'studio' && voiceTakeover}
			<TakeoverFrame active={takeoverActive} {language} onexit={onexittakeover}>{@render voiceTakeover()}</TakeoverFrame>
		{/if}
	</div>
	</div>
</aside>


<style>
	/* The drawer has no fill, no edge, and no shadow of its own on a desk: its groups float on the desk of whichever document is showing (Dann
	   2026-09-02), and `+page.svelte` paints that desk once, under the drawer and the paper both. */
	.drawer {
		position: relative;
		display: flex;
		flex-direction: row;
		height: 100%;
		flex-shrink: 0;
	}

	.drawer.hidden-desk {
		width: 0 !important;
		visibility: hidden;
	}

	.drawer-clip {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		position: relative;
	}

	.drawer-body {
		height: 100%;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	/* One box scrolls, and nothing in it is pinned. The gutter shows desk on every side of the groups, the top included, so they read as floating
	   (Dann 2026-09-03). `HeaderBar` spends the same gutter to set Undo and Redo against the groups' right edge. */
	.drawer-content {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: var(--drawer-gutter) var(--drawer-gutter) var(--space-12);
	}

	/* The calibration has the drawer. The groups keep their state and give up their box. */
	.stowed {
		display: none;
	}

	/* ── THE GROUPS ───────────────────────────────────────────
	   Flush, with no gap between them: the divot is two 20 px corners meeting, and a margin would draw a gap instead. */
	.group {
		background: var(--drawer-bg);
		border-radius: 20px; /* shape: the drawer's surface, 20 px (Dann, 2026-09-02) */
		overflow: hidden;
		padding-bottom: var(--space-4);
	}

	/* A person list open in PIECE hangs past the card, over the next one: clipped, it showed one name of the translators. The band keeps the
	   corners the clip gave it. */
	.group:has(:global(.select-dropdown)) {
		position: relative;
		z-index: 1;
		overflow: visible;
	}

	/* ── THE BAND ─────────────────────────────────────────────
	   The family's head tint with the label in the family's ink, 4.8 to 5.7:1 (Dann 2026-10-30).

	   It carries its own corners and does not rely on the group's clip, because after a band was closed its top corners have drawn square until the
	   next reload. The bottom pair is the group's own corner where it crosses a closed band standing on 4 px of padding. */
	.group-band {
		display: flex;
		align-items: stretch;
		height: 40px;
		margin: 0;
		white-space: nowrap;
		border-radius: 20px 20px 0 0; /* shape: the drawer's surface, 20 px (Dann, 2026-09-02) */
	}

	.group-band:last-child {
		border-bottom-left-radius: 8px 16px; /* shape: the group's own corner, cut across the band */
		border-bottom-right-radius: 8px 16px; /* shape: the group's own corner, cut across the band */
	}

	.band-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* The hue names the family (Dann 2026-12-13): lavender for a song and its music, sage for text, rose for the voice. Cobalt is the GUIDE's alone.
	   Focus rings inside a group take its hue, except in the sage groups, whose hue is the app's own ring. */
	.group-repertoire .group-band,
	.group-piece .group-band {
		background: var(--lavender-head);
		color: var(--lavender-ink);
	}

	/* The ink tier: --lavender reads 2.99:1 on the band's body, under the 3:1 a focus ring needs. */
	.group-repertoire :global(:focus-visible),
	.group-piece :global(:focus-visible) {
		outline-color: var(--lavender-ink);
	}

	.group-input .group-band,
	.group-analysis .group-band {
		background: var(--sage-head);
		color: var(--sage-ink);
	}

	.group-score .group-band {
		background: var(--rose-head);
		color: var(--rose-ink);
	}

	.group-score :global(:focus-visible) {
		outline-color: var(--rose-jewel);
	}

	/* The padding is the button's and not the band's, so the focus ring runs along the band's own edge. */
	.band-toggle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-12);
		width: 100%;
		height: 100%;
		padding: 0 var(--band-inset);
		font: inherit;
		letter-spacing: inherit;
		text-transform: inherit;
		color: inherit;
		background: none;
		border: none;
		cursor: pointer;
	}

	.band-toggle:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}

	.band-toggle :global(.chevron) {
		opacity: 0.85;
	}

	/* One line and never two: a wrapped state would make a closed band taller than a short open one. Tabular numerals, so a count does not shift the
	   words beside it as it climbs. */
	.band-state {
		display: flex;
		align-items: baseline;
		gap: var(--space-8);
		margin: var(--space-4) 0 0;
		padding: 0 var(--band-inset) var(--space-4);
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-variant-numeric: tabular-nums;
		color: var(--ink-primary);
	}

	/* One line high, and its overflow is hidden: dates that don't fit whole wrap under it, out of sight, rather than end in « (1… ». */
	.band-state-text {
		display: flex;
		flex-wrap: wrap;
		min-width: 0;
		height: 1.5em;
		line-height: 1.5;
		overflow: hidden;
		white-space: pre;
	}

	.band-state-head {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* No inset of its own: each station inside carries one. `.band-inset` is for PIECE's fields, which are not a station. */
	.band-body {
		min-width: 0;
	}

	.band-inset {
		margin: 0 var(--space-16);
	}

	/* ── THE STATIONS ─────────────────────────────────────────
	   Global, because other components write the stations and Svelte scopes a rule to the file that writes the markup. The inset, the hairline, and
	   the body belong to the frame, so the frame sets them here and no station repeats them.

	   One rule for each boundary, drawn by the station under it. None under a band, because the band is the boundary. */
	.group :global(.station) {
		margin: 0 var(--space-16);
		border-top: 1px solid rgba(var(--ink-primary-rgb), 0.1);
	}

	.group-band + :global(.station),
	.group-repertoire .band-body > :global(.station:first-child),
	.group-analysis .band-body > :global(.station:first-child) {
		border-top: none;
	}

	/* The first thing under a band stands as far from it as two fields stand from each other (Dann 2026-09-10). */
	.group-band + :global(.station),
	.group-band + .band-body {
		margin-top: var(--space-4);
	}

	/* No padding above, because the station's own row holds that gap. The row is outside this column, so the column's gap never adds to it. */
	.group :global(.station-body) {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		padding: 0 0 var(--space-12);
	}

	/* ── THE ONE MOTION ───────────────────────────────────────
	   A body fades in at `--motion`. Its height is not animated, so the groups under it step down once and do not travel under the singer's hand.
	   It ends on `transform: none`, because a live transform would trap the drop-down lists inside the body. */
	.group :global(.station-body),
	.band-body {
		animation: drawer-body-in var(--motion) both;
	}

	/* Global, because the calibration's frame arrives on it too. */
	@keyframes -global-drawer-body-in {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	/* ── THE PHONE'S LAYOUT ───────────────────────────────────
	   `layout.ts` owns the width. The drawer covers the screen down to the pull.
	   It rises a short way as it fades in (Blend, Dann 2026-12-26). */
	@media (max-width: 1023px) {
		.drawer {
			position: fixed !important;
			left: 0 !important;
			right: 0 !important;
			top: 0 !important;
			bottom: var(--pull-height) !important;
			width: auto !important;
			height: auto !important;
			z-index: 60;
			overflow: visible;
			/* Here it covers the app's header as well as the desk, so it paints the desk itself, with the value `+page.svelte` declares. */
			background: var(--desk-fill, var(--desk-surface));
			transition: transform 220ms cubic-bezier(0.2, 0, 0, 1), opacity var(--motion), visibility 0s !important;
		}

		/* Out of sight, once the fade is over, and out of reach of a touch at once, so all of the paper can be reached. */
		.drawer.lowered {
			transform: translateY(28px);
			opacity: 0;
			visibility: hidden;
			transition-delay: 0s, 0s, 180ms !important;
			pointer-events: none;
		}

		.drawer-clip {
			width: 100% !important;
			height: 100%;
		}

		.drawer-body {
			width: 100% !important;
		}
	}

	/* Beside LEARN and the GUIDE it is a page of its own: a cream list, at every width. */
	.drawer.reading {
		background: var(--paper-light);
	}

	@media (prefers-reduced-motion: reduce) {
		.drawer {
			transition: none !important; /* the phone's slide is `!important` too */
		}

		.group :global(.station-body),
		.band-body {
			animation: none;
		}
	}
</style>
