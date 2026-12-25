<!--
	DeskHead — one line across the top of the desk, above the sheet, on every
	display (N.73 S1, §2.2). It replaces `Drawer/TabBar.svelte`, which was
	mounted twice: inside the drawer on desktop, where a closed drawer took
	every destination with it (audit finding F4), and as a fixed 56 px footer
	on the phone.

	Two objects, one line. The boxed pair on the left switches Studio's
	documents, Text, Markup, and Insights (N.127, N.132). Learn and Guide
	sit on the right as set-apart text links. Placement B, ruled by Dann (N.42 §1.3): the
	pair is flush with the sheet's left edge, not the desk's.

	The pair rests as state 1c (N.42 §1.4): no sliding thumb, both words at
	equal weight, the track drawn around them. The destination in the pair is
	drawn as a card, --paper-cream inside the track's full-ink border. When the
	destination is Learn or Guide, neither member is a card, because neither is
	where the singer is.

	The pair is one tab stop with arrow keys inside it, which is the roving
	focus TabBar carried. Learn and Guide are ordinary buttons, so Tab reaches
	each of them, matching how they read: links, not segments.
-->
<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import type { TabId } from '$lib/destinations';
	import { INCLUDE_MARKUP_INSIGHTS } from '$lib/wall';

	interface Props {
		activeTab: TabId;
		language: Language;
		ontabchange: (tab: TabId) => void;
	}

	let { activeTab, language, ontabchange }: Props = $props();

	const T = (key: string) => t(key, language);

	/* LANE 153, THE QUIET BAND (ruled by Dann 2026-12-14 16:17 UTC, option 1
	   of `docs/sessions/proposal-view-switch-overprint_r1_2026-12-14.md`).
	   The hairline under the band shows only while something on the page is
	   beneath it. At rest the band and the desk are one colour, so a line
	   there would draw a box that is not there. "Beneath" is measured, not
	   guessed from scrollTop: the head's next sibling has risen above the
	   head's bottom edge. */
	let headEl: HTMLDivElement | undefined = $state();
	let covering = $state(false);

	$effect(() => {
		void activeTab; // a new destination brings a new page under the band: measure again
		const head = headEl;
		const scroller = head?.parentElement;
		if (!head || !scroller) return;
		let frame = 0;
		const measure = () => {
			frame = 0;
			// The save notices stand between the head and the page and stick with the head, so they are not what slides beneath it.
			let next = head.nextElementSibling;
			if (next?.matches('.save-notices')) next = next.nextElementSibling;
			covering = !!next && scroller.scrollTop > 0 && next.getBoundingClientRect().top < head.getBoundingClientRect().bottom - 0.5;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		measure();
		scroller.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			scroller.removeEventListener('scroll', onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	});

	/* THE WALL. A pair whose second member compiles out is not a pair (E.44
	   §CONTRADICTIONS 6), so a wall-closed build draws no track and no
	   divider: one document, named where the pair would have been, still
	   reachable from Learn and Guide. INCLUDE_MARKUP_INSIGHTS is a build-time literal,
	   so Rollup takes the dead half with it.

	   THE PAIR IS THREE, N.127 increment 1: Insights joins as a third segment
	   in the same track, not as a second row (Design R3, drawing 1d). It
	   reads the voice and the score the marked score reads, so it sits behind
	   the same wall. The name `pairIds` stays; renaming it would move every
	   comment in the tree that cites it. EVERY WIDTH since N.132: Dann ruled
	   the phone direction 2026-09-21, the ratified names at 0.5 rem padding.
	   The three documents fit the 342 px head at a 390 px viewport with
	   54.05 px spare in English and 14.61 px in French, measured on the
	   live build 2026-09-21 (the desk's harness said 54.20 and 14.81). */
	const pairIds: TabId[] = INCLUDE_MARKUP_INSIGHTS ? ['text', 'markup', 'insights'] : ['text'];
	const linkIds: TabId[] = ['learn', 'guide'];

	function label(id: TabId): string {
		switch (id) {
			case 'text': return T('tab.text');
			// Studio's second document, id 'markup' since N.174 D.1. The
			// singer reads MELODY and « CHANT », ruled by Dann 2026-10-31 20:07
			// (the key stays until batch 3). N.132's "Markup" and « Annotation » superseded 2026-08-19's « Partition
			// annotée », ratified for the old name. It was never called Fit, the tool's old shown name.
			case 'markup': return T('tab.markedScore');
			// Studio's third document, N.127. « Aperçus », ruled by Dann 2026-09-12.
			case 'insights': return T('tab.insights');
			case 'learn': return T('tab.learn');
			case 'guide': return T('tab.guide');
		}
	}

	/* In LEARN and the GUIDE no member of the pair is active, so the first takes the Tab stop (lane 192): with none, a
	   keyboard could not leave them for TEXT, MELODY, or INSIGHTS. */
	/* Roving focus inside the pair, carried over from TabBar:40-62. Arrows
	   move and switch; Home and End go to the ends. With the wall closed
	   there is one member and every branch is a no-op. */
	function handlePairKeydown(event: KeyboardEvent) {
		const currentIndex = pairIds.findIndex((id) => id === activeTab);
		let newIndex = currentIndex;

		if (event.key === 'ArrowRight') {
			newIndex = (currentIndex + 1) % pairIds.length;
			event.preventDefault();
		} else if (event.key === 'ArrowLeft') {
			newIndex = (currentIndex - 1 + pairIds.length) % pairIds.length;
			event.preventDefault();
		} else if (event.key === 'Home') {
			newIndex = 0;
			event.preventDefault();
		} else if (event.key === 'End') {
			newIndex = pairIds.length - 1;
			event.preventDefault();
		}

		if (newIndex !== currentIndex && newIndex >= 0) {
			ontabchange(pairIds[newIndex]);
			document.getElementById(`tab-${pairIds[newIndex]}`)?.focus();
		}
	}
</script>

<div class="desk-head" class:covering bind:this={headEl}>
	<!-- aria-label carried over verbatim from TabBar's tablist rather than
	     written fresh: the ratified table has no string for this, and an
	     invented one would be untranslated French. -->
	<!-- N.73 S3 ship two. NO `aria-controls` ON THE PAIR MEMBERS. It read
	     `tabpanel-{id}`, and only one such id was ever in the DOM, so the
	     inactive member always pointed at nothing. S2 is why: it merged
	     Studio's two drawers, so the two members share one drawer and one desk
	     region, and neither owns a panel of its own. `aria-controls` is
	     optional on a `tab` in ARIA 1.2, and an absent reference beats a broken
	     one. `aria-selected` still carries the state, which is what a screen
	     reader announces. `Drawer.svelte` drops its half in the same ship. -->
	<div class="pair" class:single={pairIds.length === 1} role="tablist" aria-label={T('a11y.tabs')}>
		{#each pairIds as id (id)}
			<button
				class="pair-member"
				class:active={activeTab === id}
				role="tab"
				id="tab-{id}"
				aria-selected={activeTab === id}
				tabindex={activeTab === id || (id === pairIds[0] && !pairIds.includes(activeTab)) ? 0 : -1}
				onclick={() => ontabchange(id)}
				onkeydown={handlePairKeydown}
			>
				{label(id)}
			</button>
		{/each}
	</div>
	<div class="links">
		{#each linkIds as id (id)}
			<button class="link" id="tab-{id}" aria-current={activeTab === id ? 'page' : undefined} onclick={() => ontabchange(id)}>
				{label(id)}
			</button>
		{/each}
	</div>
</div>

<style>
	/* Flush left with the SHEET's left edge, not the desk's: --sheet-width is
	   set per destination in +page.svelte, because the transcription sheet and
	   the reading sheet are different widths. Sticky, so a scrolled desk keeps
	   its destinations: that is the whole of finding F4's cure.

	   THE FILL IS THE DESK'S TOKEN, NOT `inherit` (lane 153). It said
	   `background-color: inherit` until N.108 moved the desk fill up to
	   `.app-content` and made `.main-content` transparent, so the head
	   inherited nothing and every page scrolled visibly through the switch
	   (measured: computed rgba(0, 0, 0, 0) on all five destinations).
	   `--desk-fill` is the one desk value `.app-content` declares, and custom
	   properties inherit, so the band is always the desk under it. The
	   box-shadow spread carries the fill to both edges of the page area and
	   the clip-path keeps it to the head's own height (plus headroom for the
	   tap boxes), so the sheet's shadow cannot slide past the band's ends. `e2e/desk-head-band.test.ts` checks
	   the fill is opaque, so a refactor cannot quietly undo this again. */
	.desk-head {
		position: sticky;
		/* MEASURED, not assumed: a sticky child of a padded scroll container
		   sticks at the container's CONTENT edge, so `top: 0` leaves a strip
		   the height of the desk's top padding where the sheet slides past in
		   the open. Pulling the stuck position up by that padding closes the
		   strip. --desk-pad-top is set beside every rule in +page.svelte that
		   changes .main-content's top padding. */
		top: calc(-1 * var(--desk-pad-top, 2rem));
		z-index: 3;
		align-self: center;
		box-sizing: border-box;
		width: 100%;
		max-width: var(--sheet-width, 816px);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.35rem 0 0.6rem; /* ruled 2026-12-14: 42 px stuck, and 44 px tap boxes inside it */
		background-color: var(--desk-fill, var(--desk-surface, #D8D4C8));
		box-shadow: 0 0 0 100vmax var(--desk-fill, var(--desk-surface, #D8D4C8));
		/* 24 px of headroom above the band, so lane 148's 44 px tap boxes around the
		   tabs and links (they reach 3 px above the band) are not clipped away. That
		   strip only ever paints the desk's own colour over the desk. */
		clip-path: inset(-24px -100vmax 0 -100vmax);
	}

	/* 320 px is a 1280 px window at 400%: in French the five names ran 4 px past it (lane 192). */
	@media (max-width: 340px) {
		.desk-head { gap: 0.5rem; }
	}

	/* The hairline, full width, only while page content is beneath the band.
	   A line, not a shadow (Fable's review): the band is part of the desk,
	   not a layer floating over it. Ink at the 24 percent the mocks used. */
	/* The line is one 300 px tile, repeated edge to edge by box-shadows from
	   1200 px left of the head to 2700 px right of it, never one wider box: a
	   box past the page area's edge widened `.main-content`'s scroll area
	   (measured 2308 px wide at 1440, 1210 px at 390), so a sideways swipe
	   panned the page. Shadows paint without adding scroll area, and the tiles
	   do not overlap, so the line keeps one tone (overlapping copies darkened
	   where they met). The page area's own edge clips what is left over. */
	.desk-head::after {
		--line: rgba(26, 22, 18, 0.24);
		content: '';
		position: absolute;
		left: 0;
		bottom: 0;
		width: 300px;
		height: 1px;
		background: var(--line);
		box-shadow:
			-1200px 0 var(--line), -900px 0 var(--line), -600px 0 var(--line), -300px 0 var(--line),
			300px 0 var(--line), 600px 0 var(--line), 900px 0 var(--line), 1200px 0 var(--line),
			1500px 0 var(--line), 1800px 0 var(--line), 2100px 0 var(--line), 2400px 0 var(--line);
		opacity: 0;
		pointer-events: none;
	}

	.desk-head.covering::after {
		opacity: 1;
	}

	/* N.73 C2, ruled by Dann 2026-08-19: the desk above the page is the same
	   negative space as the desk beside it, so it takes the same token. This
	   head still owns the space beneath itself, and the page still sits the
	   ruled gutter below the switch. LANE 153 SPLITS THAT GUTTER: the band
	   keeps the desktop's 0.6 rem under the switch, and the rest is margin,
	   so the stuck band is 42 px tall rather than 56 px and the phone gets
	   14 px of reading back. The page's position at rest does not move. */
	@media (max-width: 767px) {
		.desk-head {
			padding-bottom: 0.6rem;
			margin-bottom: calc(var(--portrait-gutter, 24px) - 0.6rem);
		}
	}

	/* ── The pair ────────────────────────────────────────── */

	/* Not `overflow: hidden` any more (lane 148 fix 6): the members' hit areas reach past the track. The end members round their own
	   corners instead, at the track's inner radius (4 px less the 1 px border), so the card fills the same pixels it did. */
	.pair {
		display: inline-flex;
		border: 1px solid var(--ink-primary, #1a1612);
		border-radius: 6px;
	}
	.pair-member:first-child { border-radius: 5px 0 0 5px; /* shape: inside a chip's 1 px edge */ }
	.pair-member:last-child { border-radius: 0 5px 5px 0; /* shape: inside a chip's 1 px edge */ }
	.pair-member:only-child { border-radius: 5px; /* shape: inside a chip's 1 px edge */ }

	/* Wall closed: no track, no divider, no pair. */
	.pair.single {
		border: none;
		border-radius: 0;
		overflow: visible;
	}

	.pair-member {
		border: none;
		background: transparent;
		color: var(--ink-primary, #1a1612);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		/* 0.5 rem, not 0.7, N.132: ruled by Dann 2026-09-13 and on screen
		   2026-09-21. ONE value at every width, so no media query touches it. */
		padding: 0.3rem 0.5rem;
		cursor: pointer;
	}

	/* HIT AREAS OF 44 BY 44 (lane 148 fix 6; WCAG 2.5.5): an invisible box centred on each control, so a finger finds it and nothing
	   on screen moves. The tab row and the header row above it are far enough apart that the boxes never overlap (measured, 390 by 844). */
	.pair-member,
	.link {
		position: relative;
	}
	.pair-member::after,
	.link::after {
		content: '';
		position: absolute;
		top: calc(50% - 22px);
		bottom: calc(50% - 22px);
		left: min(0px, calc(50% - 22px));
		right: min(0px, calc(50% - 22px));
	}
	/* The divider, at the track's weight and full ink. */
	.pair-member + .pair-member {
		border-left: 1px solid var(--ink-primary, #1a1612);
	}

	/* Treatment C: the card. */
	.pair-member.active {
		background: var(--paper-cream, #F0EBE0);
		cursor: default;
	}

	.pair.single .pair-member.active {
		border: 1px solid var(--ink-primary, #1a1612);
		border-radius: 6px;
	}

	.pair-member:not(.active):hover {
		background: rgba(26, 22, 18, 0.06);
	}

	/* ── Learn and Guide ─────────────────────────────────── */

	.links {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.link {
		border: none;
		border-bottom: 1px solid var(--ink-primary, #1a1612);
		background: transparent;
		color: var(--ink-primary, #1a1612);
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-1);
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0 0 1px;
		cursor: pointer;
	}

	.link:hover {
		border-bottom-width: 2px;
		padding-bottom: 0;
	}

	.pair-member:focus-visible,
	.link:focus-visible {
		outline: 2px solid var(--ink-primary, #1a1612);
		outline-offset: 2px;
	}

	/* The desk head is chrome. The page prints; the desk does not. */
	@media print {
		.desk-head {
			display: none;
		}
	}
</style>
