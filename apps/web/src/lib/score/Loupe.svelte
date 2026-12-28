<script lang="ts">
	/*
	 * THE LOUPE: the measure being corrected, enlarged, on a card that rests above the page. It moves nothing on the page, and it does not print. It is the one
	 * thing that may float over the paper (Dann 2026-08-25).
	 *
	 * From the top: the header (`LoupeHeader`), the singer's own print where there is one (`LoupePrintStrip`), the measure's name and what is taken in it, the
	 * music (`LoupeMusic`, drawn by `loupe-engraver.ts`), the bar (`LoupeModeBar`), and the panel with the syllables or the corrections.
	 */
	import { onMount, type Snippet } from 'svelte';
	import { fillMarks } from '$lib/phrasing';
	import { t, type Language } from '$lib/i18n';
	import { TAP_FLOOR_PX, watchCoarsePointer } from '$lib/input-modality';
	import type { Cursor } from './entry';
	import { centreOnPage, hitsFor } from './loupe';
	import LoupeBarLine from './LoupeBarLine.svelte';
	import LoupeHeader from './LoupeHeader.svelte';
	import LoupeModeBar from './LoupeModeBar.svelte';
	import LoupeMusic from './LoupeMusic.svelte';
	import type { PlacementControls } from './LoupePlacementRow.svelte';
	import LoupePrintStrip from './LoupePrintStrip.svelte';
	import LoupeSyllables from './LoupeSyllables.svelte';
	import { GUTTER, LoupeEngraver, type Frame, type LoupePage } from './loupe-engraver';
	import { songKey, type MeasureHold } from './loupe-fit';
	import { songSizes } from './loupe-fit.svelte';
	import type { LoupeMode } from './loupe-panel.svelte';
	import { LoupePlace } from './loupe-place.svelte';
	import { loupePrint } from './loupe-print.svelte';
	import type { LoupeRenderBundle } from './loupe-render-bundle';
	import { animatePanel, ModeTween, reducedMotion } from './loupe-tween.svelte';
	import { loadNotationFont, type LoadedNotationFont } from './notation-fonts';
	import { pageSystemOf, pageSystemRanges } from './page-systems';
	import type { PairingMap, Slot } from './pairings';

	interface Props {
		open: boolean;
		/** The held measure's printed number. */
		measureLabel: string | null;
		/** What is taken, in words: the note, its beat, and its length. Empty in a gap. */
		noteLine?: string;
		measureIndex: number | null;
		/** The held measure's notes, in order, without its rests. */
		ownIds: readonly string[];
		selectedEventId: string | null;
		/** The gap the cursor stands in: the entry before it, `null` before the first; absent where the cursor is on an entry. */
		gapAfter?: string | null;
		/** Changes whenever the page's drawing is replaced, so that the page is read again. */
		revision: unknown;
		/** What the page was drawn from. */
		bundle?: LoupeRenderBundle | null;
		language: Language;
		/** What the measure holds against what its meter asks for; null where the two agree. */
		fill: { actual: number; expected: number } | null;
		meter?: { beats: number; beatType: number } | null;
		/** A tap on an entry takes it, and does nothing else (Dann 2026-09-17). */
		onpick: (eventId: string) => void;
		/** Every place the cursor can stand in the measure, first gap to last. */
		positions: readonly Cursor[];
		onpickgap: (after: string | null) => void;
		/** What the card must stand clear of on the left: the landscape dock, or the open drawer. */
		dockInset: number;
		isPhone: boolean;
		/** The whole poem's syllables, and where each is placed. */
		slots: readonly Slot[];
		pairings: PairingMap;
		/** A tap on a syllable places it on the taken note. */
		onplace: (slot: Slot) => void;
		placement?: PlacementControls;
		/** Whether the panel is open. The page keeps it, and the mode, because this component goes when the Loupe closes. */
		syllablesOpen: boolean;
		ontogglesyllables: () => void;
		mode: LoupeMode;
		onmode: (mode: LoupeMode) => void;
		/** What Undo and Redo would do; null draws no button. */
		undoLabel: string | null;
		redoLabel: string | null;
		onundo: () => void;
		onredo: () => void;
		onclose: () => void;
		/** The correction controls, shown in the panel. */
		corrections?: Snippet;
	}

	let {
		open,
		measureLabel,
		noteLine = '',
		measureIndex,
		ownIds,
		selectedEventId,
		gapAfter = undefined,
		revision,
		bundle = null,
		language,
		fill,
		meter = null,
		onpick,
		positions,
		onpickgap,
		dockInset,
		isPhone,
		slots,
		pairings,
		onplace,
		placement,
		syllablesOpen,
		ontogglesyllables,
		mode,
		onmode,
		undoLabel,
		redoLabel,
		onundo,
		onredo,
		onclose,
		corrections,
	}: Props = $props();

	const T = (key: string) => t(key, language);

	/* The page moves under the card when the drawer opens or closes. Its container's own size says when it has stopped, which the drawer's state does not. */
	let layoutTick = $state(0);
	$effect(() => {
		const el = document.querySelector('.markup-paper-container');
		if (!el || typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(() => (layoutTick += 1));
		watch.observe(el);
		return () => watch.disconnect();
	});

	const engraver = new LoupeEngraver();
	const tween = new ModeTween();
	let notationFont = $state<LoadedNotationFont | null>(null);
	/* Carets need a finger's width between them only where there is a finger (Dann 2026-08-10). */
	let coarsePointer = $state(false);
	const unwatchPointer = watchCoarsePointer((coarse) => (coarsePointer = coarse));
	onMount(() => {
		let alive = true;
		loadNotationFont().then(
			(font) => {
				if (alive) notationFont = font;
			},
			() => {
				/* No face, so no meter panel; the rest is drawn. */
			},
		);
		return () => {
			alive = false;
			unwatchPointer();
			engraver.dispose();
			tween.dispose();
		};
	});

	/* The carets show, and the chosen mode is filled in the bar, on one condition: the two come and go together (Dann 2026-09-20). */
	const caretsOn = $derived(mode === 'corrections' && syllablesOpen);

	let frame = $state<Frame | null>(null);
	let system = $state({ at: 0, of: 0 });

	/* The page is asked two things: where the held measure stands, and how large it is on screen. The drawing comes from the score. */
	$effect(() => {
		void revision;
		void layoutTick;
		void syllablesOpen;
		frame = null;
		if (!open || measureIndex === null || !bundle) return;
		const container = document.querySelector('.markup-paper-container');
		const onPage = container && hitsFor(container, ownIds).nodes[0]?.closest('[data-system]');
		if (!onPage) return;
		const unitPx = onPage.getBoundingClientRect().width / Number(onPage.getAttribute('width'));
		if (!(unitPx > 0)) return;

		const page: LoupePage = { container, bundle, font: notationFont, unitPx, isPhone, coarsePointer, dockInset };
		const hold: MeasureHold = { measure: measureIndex, ids: [...ownIds], positions: [...positions], meter };
		const song = songKey(bundle.readingScore, window.innerWidth - dockInset, isPhone, coarsePointer);
		const drawn = engraver.draw(page, hold, songSizes.get(song), { eventId: selectedEventId, gapAfter: caretsOn ? gapAfter : undefined });
		if (!drawn) return;
		frame = drawn;
		const ranges = pageSystemRanges([...container.querySelectorAll('[data-system], [data-verse-system]')].map((el) => el.getAttribute('data-system')));
		system = { at: pageSystemOf(container, ranges, measureIndex, bundle) + 1, of: ranges.length };

		/* The first opening on a song draws at full size and works out the song's own size in the background; `songSizes` then draws this again. */
		if (songSizes.begin(song)) {
			void engraver.fit(page, hold).then(
				(size) => songSizes.finish(song, size),
				() => songSizes.finish(song, null),
			);
		}
	});

	/* The measure's name: its number, its system where the page tells, and its count where that disagrees with the meter. */
	const tag = $derived.by(() => {
		if (measureLabel === null || !frame) return '';
		const placed = system.at > 0 && system.of > 0;
		const marks = { m: measureLabel, s: system.at, t: system.of };
		if (!fill) return fillMarks(T(placed ? 'loupe.measureTag' : 'loupe.measureTagShort'), marks);
		const count = fillMarks(T(placed ? 'loupe.measureTagBoth' : 'loupe.measureTagFill'), { ...marks, a: fill.actual, e: fill.expected });
		return `${count}, ${T(fill.actual < fill.expected ? 'loupe.fill.short' : 'loupe.fill.over')}`;
	});
	const heading = $derived(loupePrint.tagFor(measureLabel, language) ?? tag);

	/*
	 * WHERE THE CARD STANDS. The music keeps one height on the screen, whatever the panel below it does (Dann 2026-09-20). So the card hangs from its top, and
	 * the part that never changes height, `.loupe-top`, is what is centred on the page. The panel hangs under it and scrolls inside the room that is left.
	 */
	let topHeight = $state(0);
	const PANEL_FOOT = 8;
	/** The card's bottom padding and its two borders (`.loupe`). */
	const CARD_SIDES = 12 + 1.4 * 2;
	/** Before `.loupe-top` is measured, for one frame: the lines above the music, then the rule and the bar. */
	const LINES_ESTIMATE = 46.5;
	const BAR_ESTIMATE = 19 + TAP_FLOOR_PX;
	const cardHeight = $derived(frame ? (topHeight || frame.windowHeight + LINES_ESTIMATE + BAR_ESTIMATE) + CARD_SIDES : 0);
	const cardTop = $derived.by(() => {
		if (!frame) return 0;
		return centreOnPage(frame.stageTop, frame.stageBottom, window.innerHeight, cardHeight, GUTTER) - cardHeight / 2;
	});
	/* The desk's drag, and the phone's top and bottom. */
	const place = new LoupePlace(() => ({ left: frame?.left ?? 0, top: cardTop, width: frame?.width ?? 0, height: cardHeight }), () => dockInset, GUTTER);
	const shift = $derived(place.shift);
	const panelRoom = $derived(frame ? place.room(PANEL_FOOT) : 0);

	/* When the panel opens, closes, or changes, its height is read before the change and animated after it. */
	let panelEl = $state<HTMLElement | undefined>(undefined);
	let panelBefore = 0;
	$effect.pre(() => {
		void caretsOn;
		void syllablesOpen;
		panelBefore = panelEl?.offsetHeight ?? 0;
	});
	$effect(() => {
		const direction = tween.update({ carets: caretsOn, panel: syllablesOpen }, reducedMotion());
		if (direction && panelEl) animatePanel(panelEl, panelBefore, direction);
	});
</script>

{#if open && frame}
	<div
		class="loupe"
		tabindex="-1"
		role="group"
		aria-label={T('loupe.title')}
		class:eased={frame.eased}
		class:dragging={place.active}
		class:up={place.edge === 'bottom' && syllablesOpen}
		style="left: {frame.left + shift.x}px; width: {frame.width}px; {place.pin(cardTop, PANEL_FOOT)}"
	>
		<div class="loupe-top" bind:offsetHeight={topHeight}>
			<LoupeHeader {language} {isPhone} {undoLabel} {redoLabel} {onundo} {onredo} {onclose} {place} />
			<LoupePrintStrip bar={measureLabel === null ? null : Number.parseInt(loupePrint.readingLabelOf(measureLabel) ?? measureLabel, 10)} tag={heading} {language} {isPhone} />
			<p class="loupe-tag"><LoupeBarLine text={heading} scan={measureLabel !== null && loupePrint.hasScan()} title={T('loupe.recentre')} /></p>
			<!-- Always two lines, so the music does not move between a note and a gap (Dann 2026-09-28). -->
			<p class="loupe-note" aria-live="polite">{noteLine || '\u00a0'}</p>
			<LoupeMusic {frame} {isPhone} {caretsOn} {selectedEventId} inGap={gapAfter !== undefined} {onpick} {onpickgap} />
			<div class="loupe-rule"></div>
			<LoupeModeBar {mode} open={syllablesOpen} {isPhone} locked={tween.locked} {language} {onmode} ontoggle={ontogglesyllables} />
		</div>
		<div class="loupe-panel" class:tween={tween.locked} bind:this={panelEl} id="loupe-panel" style="max-height: {panelRoom}px;">
			{#if syllablesOpen && mode === 'corrections'}
				{@render corrections?.()}
			{:else if syllablesOpen && slots.length > 0}
				<LoupeSyllables id="loupe-syllables" {slots} {pairings} {selectedEventId} {isPhone} {onplace} {placement} {language} />
			{/if}
		</div>
	</div>
{/if}

<style>
	/*
	 * Above the install prompt (`InstallPrompt.svelte`, 9000), which would otherwise cover the panel. `touch-action: none` keeps a downward swipe for closing
	 * the card; the music and the panel take back the pans they need.
	 */
	.loupe {
		position: fixed;
		z-index: 9100;
		touch-action: none;
		box-sizing: border-box;
		padding: 0 10px 12px; /* space: counted in loupe-engraver.ts and CARD_SIDES: the music is fitted to what is left */
		border: 1.4px solid var(--ink-secondary);
		border-radius: var(--float-radius);
		background: var(--paper-light);
		box-shadow: var(--float-shadow);
		animation: loupe-rise 180ms ease-out;
	}
	@keyframes loupe-rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.loupe.eased:not(.dragging) {
		transition: width 150ms ease-out, left 150ms ease-out;
	}
	/* A phone's card at the bottom of the screen: the panel opens above the header and the music (Dann 2026-11-01). */
	.loupe.up { display: flex; flex-direction: column-reverse; }
	.loupe.up .loupe-panel { padding-top: var(--space-8); }
	.loupe.up :global(.loupe-header) { border-radius: 0; }
	@media (prefers-reduced-motion: reduce) {
		.loupe,
		.loupe.eased {
			animation: none;
			transition: none;
		}
	}
	/* Two lines, a heading and its subtitle: where the Loupe is, and what is taken. */
	.loupe-tag {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--ink-tertiary);
	}
	.loupe-note {
		margin: 0 0 var(--space-4);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 400;
		color: var(--ink-tertiary);
	}
	.loupe-rule {
		margin: var(--space-8) 0;
		height: 1px;
		background: rgba(var(--ink-secondary-rgb), 0.25);
	}
	.loupe-panel {
		overflow-y: auto;
		overscroll-behavior: contain;
		touch-action: pan-x pan-y;
	}
	/* No scrollbar while the panel is still shorter than what it holds. */
	.loupe-panel.tween {
		overflow: hidden;
	}
	@media print {
		.loupe {
			display: none !important;
		}
	}
</style>
