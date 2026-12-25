<script lang="ts">
	/* The singer's print and the row under it. A fixed window shows her stored scan page, opened on this bar. The whole page is drawn, so a bar found a
	   little off costs a drag and no music. It is a picture and nothing more: it is not aligned to the drawn notes, which the Loupe spaces for a
	   finger. It shows on every bar of a scanned song, and a song with no scan draws nothing.

	   The row has Previous and Next through the bars, and "Fill from the poem" on a bar the banner lists where the poem has words for it. A
	   hidden twin of the bar's name takes focus when the Loupe opens itself.

	   ZOOM. On the phone the Loupe's own plus and minus (`loupeZoom`) move the print. On the desktop the pair is in this row: a press steps the scale
	   on screen, keeps it for the session (`loupeAperture.scale`), and returns her pinch to 1. A pinch, a wheel with the control key, or a tap enlarges
	   further, up to the scan's own pixels. One finger or a mouse drags the page; a drag past `DRAG_SLOP_PX` is not a tap. */
	import { onDestroy, untrack } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { apertureScale, loupePrint, type PrintStrip } from '$lib/score/loupe-print.svelte';
	import { loupeZoom } from '$lib/score/loupe-fit.svelte';
	import { loupeAperture } from '$lib/score/loupe-aperture.svelte';
	import { APERTURE_MIN_PX, DRAG_SLOP_PX, HANDLE_KEY_PX, clampOffset, inkHeight, openOffset, pressedScale, resizedHeight, scaleFloor, zoomAbout, type Offset } from '$lib/score/loupe-aperture';
	import { poemJoin } from '$lib/text/poem-join.svelte';

	interface Props {
		/** The held bar's number (the song's), or null where the Loupe holds none. */
		bar: number | null;
		/** The Loupe's tag text for the held measure, so the hidden twin reads what the tag reads. */
		tag: string;
		language: Language;
		/** The phone keeps the row, its two text marks, and the print's reading of the Loupe's zoom exactly as they were; the desktop gains the strip's own zoom pair. */
		isPhone: boolean;
	}
	let { bar, tag, language, isPhone }: Props = $props();

	let strip = $state<PrintStrip | null>(null);
	let box = $state<HTMLDivElement | undefined>(undefined);
	let boxW = $state(0);
	let counter = $state<HTMLElement | undefined>(undefined);
	let pinch = $state(1);
	let pos = $state<Offset>({ x: 0, y: 0 });
	let dragging = $state(false);

	const listed = $derived(bar === null ? null : loupePrint.position(bar));
	const prev = $derived(bar === null ? null : loupePrint.neighbour(bar, -1));
	const next = $derived(bar === null ? null : loupePrint.neighbour(bar, 1));
	const canFill = $derived(bar !== null && listed !== null && poemJoin.canFill(bar));
	/* The least the strip's zoom may reach: the page's whole width in the aperture (the page's range, not the bar's). */
	const floor = $derived(strip ? scaleFloor(strip.width, boxW) : 1);
	/* CSS pixels for each pixel of the scan, with her pinch at 1. The window's first height comes from it, and the pinch grows from it. The phone reads
	   the Loupe's zoom. The desktop reads the held scale once she has pressed a button, and before that the bar fitted. */
	const openScale = $derived(
		!strip
			? 1
			: isPhone
				? apertureScale(strip, boxW, { zoom: loupeZoom.factor, pinch: 1 })
				: loupeAperture.scale !== null
					? Math.min(1, Math.max(floor, loupeAperture.scale))
					: apertureScale(strip, boxW, { zoom: 1, pinch: 1 }),
	);
	const scale = $derived(strip ? (isPhone ? apertureScale(strip, boxW, { zoom: loupeZoom.factor, pinch }) : Math.min(1, openScale * pinch)) : 1);
	/* Each end of the strip's range goes quiet when reached. */
	const canOut = $derived(strip !== null && scale > floor + 1e-6);
	const canIn = $derived(strip !== null && scale < 1 - 1e-6);
	/* The phone's plus and minus go grey on these too: their own steps cannot see the print's range. */
	$effect.pre(() => { loupePrint.reach = { out: canOut, in: canIn }; });
	/* The window's height: held once set; before that, the opening system's own ink at the opening scale. */
	const windowH = $derived(loupeAperture.height ?? (strip && boxW > 0 ? inkHeight(strip.focus, strip.height, openScale) : 0));

	$effect(() => {
		const b = bar;
		pinch = 1;
		strip = null;
		if (b === null) return;
		let live = true;
		void loupePrint.strip(b).then((s) => live && (strip = s));
		return () => (live = false);
	});

	/* The height is taken once, when the first page has laid out, and held (the handle sets it after). */
	$effect(() => {
		if (loupeAperture.height === null && windowH > 0) loupeAperture.height = windowH;
	});

	/* Where the page stands in the window: opened on the bar when a page arrives; after that, a change of scale holds what is at the window's centre. */
	let placed: PrintStrip | null = null;
	let lastTick = loupeAperture.recentre;
	/* Until she has dragged, the aperture stays opened on the bar as the window settles (the card finishes growing a moment after it opens); once she has, a change of scale holds what she is looking at. */
	let touched = false;
	let lastScale = 1;
	$effect(() => {
		const s = strip;
		const w = boxW;
		const h = windowH;
		const m = scale;
		if (!s || !(w > 0) || !(h > 0)) return;
		const tick = loupeAperture.recentre;
		untrack(() => {
			const d = { width: s.width, height: s.height, scale: m };
			if (placed !== s || tick !== lastTick) touched = false;
			pos = !touched ? openOffset(s.focus, d, w, h) : clampOffset(zoomAbout(pos, lastScale, m, w, h), d, w, h);
			placed = s;
			lastTick = tick;
			lastScale = m;
		});
	});

	/* The Loupe opened itself: the row's hidden twin takes focus once for each opening. */
	let seen = 0;
	$effect(() => {
		const n = loupePrint.focusRequest;
		if (n > seen && counter) {
			seen = n;
			counter.focus();
		}
	});
	onDestroy(() => loupePrint.closed());

	/* ── The drag and the pinch ────────────────────────────────────────── */
	const down = new Map<number, { x: number; y: number }>();
	let start: { d: number; pinch: number } | null = null;
	let pinched = false;
	let travelled = 0;
	/* Where the one pointer went down and where the page stood then: the pan follows the pointer's whole displacement from there, so the few pixels spent crossing `DRAG_SLOP_PX` are not lost. */
	let grab: { x: number; y: number; at: Offset } | null = null;
	const gap = (): number => {
		const [a, b] = [...down.values()];
		return Math.hypot(a.x - b.x, a.y - b.y);
	};
	/* Her pinch cannot take the page past its own pixels: the most it may reach is what returns the scale to 1. */
	const limit = (p: number): number => Math.min(Math.max(1, 1 / Math.max(1e-6, openScale)), Math.max(1, p));

	/* A press of the desktop's zoom: the scale ON SCREEN, which is the held scale times her pinch, is stepped and held, and her pinch returns to 1. If the pinch
	   stayed, a press after a tap would do nothing. */
	function pressZoom(direction: 1 | -1): void {
		if (!strip) return;
		loupeAperture.scale = pressedScale(scale, direction, floor);
		pinch = 1;
	}

	function onDown(e: PointerEvent): void {
		down.set(e.pointerId, { x: e.clientX, y: e.clientY });
		try {
			(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		} catch {
			/* a pointer that has already gone: nothing to capture */
		}
		if (down.size === 1) {
			travelled = 0;
			grab = { x: e.clientX, y: e.clientY, at: pos };
		}
		if (down.size === 2) {
			start = { d: gap(), pinch };
			pinched = true;
		}
	}
	function onMove(e: PointerEvent): void {
		const before = down.get(e.pointerId);
		if (!before) return;
		down.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (down.size === 2 && start && start.d > 0) {
			pinch = limit((start.pinch * gap()) / start.d);
		} else if (down.size === 1 && strip && grab) {
			travelled += Math.hypot(e.clientX - before.x, e.clientY - before.y);
			if (travelled > DRAG_SLOP_PX) {
				dragging = true;
				touched = true;
				pos = clampOffset({ x: grab.at.x + e.clientX - grab.x, y: grab.at.y + e.clientY - grab.y }, { width: strip.width, height: strip.height, scale }, boxW, windowH);
			}
		}
	}
	function onUp(e: PointerEvent): void {
		down.delete(e.pointerId);
		if (down.size < 2) start = null;
		if (down.size === 0) {
			dragging = false;
			requestAnimationFrame(() => (pinched = false));
		}
	}
	/* A tap enlarges the page in place and a second tap returns it; a click that ends a pinch, or a drag past `DRAG_SLOP_PX`, is not a tap. */
	function onTap(): void {
		if (pinched || travelled > DRAG_SLOP_PX) return;
		pinch = pinch > 1 ? 1 : limit(2);
	}
	/* ── The stretch handle ────────────────────────────────────────────── */
	/* A hand-built handle, not CSS `resize`: INPUT's field uses `resize: vertical`, which does nothing under WebKit, and the singer walks on an iPhone. */
	let stretch: { y: number; h: number } | null = null;
	const tallest = (): number => (strip ? strip.height * scale : 0);
	function onHandleDown(e: PointerEvent): void {
		e.preventDefault();
		try {
			(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		} catch {
			/* a pointer that has already gone */
		}
		stretch = { y: e.clientY, h: windowH };
	}
	function onHandleMove(e: PointerEvent): void {
		if (stretch) loupeAperture.height = resizedHeight(stretch.h, e.clientY - stretch.y, tallest());
	}
	function onHandleUp(): void {
		stretch = null;
	}
	function onHandleKey(e: KeyboardEvent): void {
		const d = e.key === 'ArrowDown' ? HANDLE_KEY_PX : e.key === 'ArrowUp' ? -HANDLE_KEY_PX : 0;
		if (d === 0) return;
		e.preventDefault();
		loupeAperture.height = resizedHeight(windowH, d, tallest());
	}

	/* A trackpad pinch arrives as a wheel with the control key down; left alone it would zoom the whole page. */
	$effect(() => {
		const el = box;
		if (!el) return;
		const wheel = (e: WheelEvent): void => {
			if (!e.ctrlKey) return;
			e.preventDefault();
			pinch = limit(pinch * Math.exp(-e.deltaY * 0.01));
		};
		el.addEventListener('wheel', wheel, { passive: false });
		return () => el.removeEventListener('wheel', wheel);
	});
</script>

{#if bar !== null && loupePrint.hasScan()}
	<div class="print">
		<div
			class="strip"
			data-loupe-aperture
			class:dragging
			style:height={windowH > 0 ? `${windowH}px` : undefined}
			bind:this={box}
			bind:clientWidth={boxW}
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
			onclick={onTap}
			role="presentation"
		>
			{#if strip}
				{#if strip.focus.how === 'extent'}
					<!-- "The notes of your bar are here": a soft wash with no hard edge. It is found from the notes, so it begins late on a bar that opens with a rest and claims nothing about the barlines. Not drawn where the bar was not found. -->
					<div class="wash" aria-hidden="true" style:left="{pos.x + strip.focus.x0 * strip.width * scale}px" style:width="{(strip.focus.x1 - strip.focus.x0) * strip.width * scale}px"></div>
				{/if}
				<img src={strip.url} alt={loupePrint.altFor(bar, language)} style:width="{strip.width * scale}px" style:transform="translate({pos.x}px, {pos.y}px)" draggable="false" />
			{/if}
		</div>
		{#if strip}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				class="handle"
				data-loupe-aperture
				role="slider"
				tabindex="0"
				aria-orientation="vertical"
				aria-label={t('loupe.apertureResize', language)}
				aria-valuemin={APERTURE_MIN_PX}
				aria-valuemax={Math.max(APERTURE_MIN_PX, Math.round(tallest()))}
				aria-valuenow={Math.round(windowH)}
				onpointerdown={onHandleDown}
				onpointermove={onHandleMove}
				onpointerup={onHandleUp}
				onpointercancel={onHandleUp}
				onkeydown={onHandleKey}
			></div>
		{/if}
		{#if strip && strip.focus.how === 'unplaced'}
			<p class="unplaced">{t('loupe.printUnplaced', language)}</p>
		{/if}
		<!-- The arrows step to the next measure, whether or not the banner lists it. -->
		<!-- On the desktop: the two chevrons at the left, `.fill` where it is listed, and the print's own zoom at the right. The phone keeps two text glyphs and no zoom. -->
		<div class="row" class:desk={!isPhone}>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<span class="twin" tabindex="-1" bind:this={counter}>{tag}</span>
			<button type="button" class="step" aria-label={t('loupe.stepPrev', language)} disabled={prev === null} onclick={() => prev !== null && loupePrint.goto(prev)}>
				{#if isPhone}<span aria-hidden="true">&lsaquo;</span>{:else}<svg class="chev back" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3,1.5 7,5 3,8.5" /></svg>{/if}
			</button>
			<button type="button" class="step" aria-label={t('loupe.stepNext', language)} disabled={next === null} onclick={() => next !== null && loupePrint.goto(next)}>
				{#if isPhone}<span aria-hidden="true">&rsaquo;</span>{:else}<svg class="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3,1.5 7,5 3,8.5" /></svg>{/if}
			</button>
			{#if canFill}
				<button type="button" class="fill" onclick={() => bar !== null && poemJoin.fillBar(bar)}>{t('loupe.fillFromPoem', language)}</button>
			{/if}
			{#if !isPhone}
				<button type="button" class="step zoom-first" data-print-zoom="out" aria-label={t('loupe.printZoomOut', language)} disabled={!canOut} onclick={() => pressZoom(-1)}><span aria-hidden="true">{'\u2212'}</span></button>
				<button type="button" class="step" data-print-zoom="in" aria-label={t('loupe.printZoomIn', language)} disabled={!canIn} onclick={() => pressZoom(1)}><span aria-hidden="true">+</span></button>
			{/if}
		</div>
	</div>
{/if}

<style>
	.print {
		margin: 0 8px 4px;
	}

	/* A hairline frame, a fixed window onto the page. It does not scroll: a drag moves the page inside it (`onMove`), so the browser's own pan is taken
	   away here. */
	.strip {
		position: relative;
		overflow: hidden;
		border: 1px solid var(--ink-tertiary);
		border-radius: 0;
		background: var(--control-surface);
		touch-action: none;
		cursor: grab;
		line-height: 0;
		min-height: 2px;
	}

	/* A wash and not a box: it fades in and out across its width, so no edge of it can be read as a barline. */
	.wash {
		position: absolute;
		top: 0;
		bottom: 0;
		pointer-events: none;
		background: linear-gradient(to right, transparent, color-mix(in srgb, var(--sage) 22%, transparent) 30%, color-mix(in srgb, var(--sage) 22%, transparent) 70%, transparent);
		z-index: 1;
	}

	.strip.dragging {
		cursor: grabbing;
	}

	.strip img {
		position: absolute;
		top: 0;
		left: 0;
		display: block;
		max-width: none;
		height: auto;
		transform-origin: 0 0;
		user-select: none;
		-webkit-user-drag: none;
	}

	/* The stretch handle: a grip on the aperture's lower edge. Its own touch-action, so a finger on it is a stretch and not a page scroll. */
	.unplaced {
		margin: 2px 0 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}

	.handle {
		height: 14px;
		margin-top: 2px;
		cursor: ns-resize;
		touch-action: none;
		background: linear-gradient(var(--ink-tertiary), var(--ink-tertiary)) center / 36px 3px no-repeat;
		border-radius: 999px;
	}

	.handle:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 1px;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-top: 4px;
		min-height: 32px;
	}

	/* Its text is the tag; the tag itself stays where it is, so this is for the focus and the screen reader alone. */
	.twin {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.step,
	.fill {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--sage-ink);
		background: none;
		border: 1px solid var(--sage);
		border-radius: 999px;
		min-height: 32px;
		min-width: 32px;
		padding: 0 8px;
		cursor: pointer;
	}

	.step:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.fill {
		margin-left: auto;
	}

	/* The desktop's row: `.fill` sits after the chevrons, and the zoom pair takes the free space to its left, so the chevrons are flush left and the zoom flush right. */
	.row.desk .fill {
		margin-left: 0;
	}

	.row.desk .zoom-first {
		margin-left: auto;
	}

	.chev {
		display: block;
		margin: 0 auto;
	}

	.chev.back {
		transform: rotate(180deg);
	}

	@media (pointer: coarse) {
		.handle {
			height: 24px;
			background-size: 44px 4px;
		}
		.row {
			min-height: 44px;
		}
		.step,
		.fill {
			min-height: 44px;
			min-width: 44px;
		}
	}
</style>
