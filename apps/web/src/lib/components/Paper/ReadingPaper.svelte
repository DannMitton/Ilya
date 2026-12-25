<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Language } from '$lib/i18n';
	import { scrollStops } from '$lib/scroll-stops';
	// Lane 136: the GUIDE's and LEARN's own parts (rows, steps, entries, cards), global, beside this file's shared rules.
	import '../Reading/reading-screens.css';

	interface Props {
		language: Language;
		content: Snippet;
	}

	let { language, content }: Props = $props();
</script>

<article class="reading-paper" lang={language === 'fr' ? 'fr' : 'en'}>
	<div class="reading-inner" use:scrollStops>
		{@render content()}
	</div>
</article>

<style>
	/* ── GUIDE AND LEARN: ONE STYLE SYSTEM (lane 136, 2026-12-11) ────────

	   Ratified by Dann on 2026-12-11 at 20:35 UTC (round 5, "that's the nudge we needed"); the build brief is
	   `/mnt/project-files/guide/style/brief-guide-learn-style-build_r2_2026-12-11.md`. The rulings it rests on:
	   one style system, cobalt for the GUIDE and ochre for LEARN; no borrowed hues (sage, rose, and lavender are
	   earmarked elsewhere); within one hue, things are told apart by lightness steps, numbers, and type; oversized
	   Arabic numerals only where order is real; squircles (12 px, as InsightsPane and BlankState) on every block,
	   because Ilya speaks through GUIDE and LEARN.

	   THE SHEET IS GONE HERE, AND ONLY HERE. GUIDE and LEARN are read on screen; print is not a priority. So there
	   is no paper, no shadow, and no side margin: the text sits on the desk, which `+page.svelte` makes cream for
	   these two destinations. TEXT, MELODY, and INSIGHTS keep their print-true sheets.

	   Each top-level part is one screen (`$lib/reading-screens.svelte.ts`). The content components keep every
	   section in the DOM and hide the others, so print shows them all (see the print block at the foot). */
	.reading-paper {
		width: 100%;
		max-width: 816px;
		margin: 0 auto;
		--sheet-pad-x: 0px;
		padding: 2rem var(--sheet-pad-x) 3rem;
		background: none;
		min-height: 400px;
		flex-shrink: 0;
		/* An anchored target clears the sticky desk head (N.77 ship 2: 42px measured, plus a gap). */
		--sticky-chrome: 42px;
		--anchor-gap: 1rem;
		--hairline: color-mix(in srgb, var(--ink-primary) 16%, transparent);
	}

	.reading-inner :global([id]),
	.reading-inner :global([data-screen]) {
		scroll-margin-top: calc(var(--sticky-chrome) + var(--anchor-gap));
	}

	.reading-inner :global(.visually-hidden) {
		position: absolute !important;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}

	/* ── Heading hierarchy ────────────────────────────────── */

	.reading-inner :global(h1) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-6);
		font-weight: 600;
		color: var(--ink-primary, #1a1612);
		line-height: 1.3;
		margin: 0 0 1.5rem 0;
	}

	.reading-inner :global(h2) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-5);
		font-weight: 600;
		color: var(--ink-primary, #1a1612);
		line-height: 1.35;
		margin: 2rem 0 1rem 0;
	}

	.reading-inner :global(h3) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-5);
		font-weight: 600;
		color: var(--ink-primary, #1a1612);
		line-height: 1.35;
		border-top: 1px solid var(--hairline);
		margin: 3.5rem 0 1.25rem 0;
		padding-top: 1.25rem;
	}

	.reading-inner :global(h4) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-4);
		font-weight: 600;
		color: var(--ink-primary, #1a1612);
		line-height: 1.4;
		margin: 2rem 0 0.75rem 0;
	}

	/* ── A screen's way back ─────────────────────────────── */

	.reading-inner :global(a.screen-back) {
		display: inline-block;
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-3);
		font-weight: 700;
		letter-spacing: 0.04em;
		text-decoration: none;
		margin: 0 0 1.25rem 0;
		padding: 0.25rem 0;
	}

	.reading-inner :global(a.screen-back:last-child) {
		margin: 2.5rem 0 0 0;
	}

	.reading-inner :global(a.screen-back:hover) {
		text-decoration: underline;
	}

	/* Decorative arrows: read by eye, never by a screen reader, and never pasted. */
	.reading-inner :global(.arrow),
	.reading-inner :global(.row-arrow) {
		user-select: none;
		-webkit-user-select: none;
	}

	/* ── The blocks: one field, one ink ──────────────────────

	   `.chapter-band` keeps its name and its ids, because the table of contents and the tests find chapters by it,
	   but it is no longer a full-bleed band. It is a squircle header: the palest cobalt in the GUIDE, an ochre step
	   in LEARN, with ink on it. The GUIDE's opening block is the one deep block (`.band-jewel`), with cream on it.
	   LEARN's opening (`.band-open`) has no field at all: its deck is the first line on the page. */
	.reading-paper .reading-inner :global(.chapter-band) {
		margin: 0 0 2rem 0;
		padding: 2rem 32px 28px 32px;
		border-radius: 12px;
		background: var(--cobalt-pale);
		color: var(--ink-primary);
	}

	.reading-paper .reading-inner :global(.chapter-band.band-learn) {
		background: var(--ochre-step-1);
	}

	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-2) { background: var(--ochre-step-2); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-3) { background: var(--ochre-step-3); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-4) { background: var(--ochre-step-4); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-5) { background: var(--ochre-step-5); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-6) { background: var(--ochre-step-6); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-7) { background: var(--ochre-step-7); }
	.reading-paper .reading-inner :global(.chapter-band.band-learn.band-step-8) { background: var(--ochre-step-8); }

	.reading-paper .reading-inner :global(.chapter-band h2),
	.reading-paper .reading-inner :global(.chapter-band h3) {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-weight: 700;
		/* N.77 ship 6's fluid size, kept: 40px from the desk up, and no single word overflows a 320px phone. */
		font-size: clamp(var(--text-6), calc(2.5vw + 17px), var(--display-1)); /* type: fluid, from step 6 to the display tier */
		line-height: 1.1;
		letter-spacing: -0.01em;
		color: var(--ink-primary);
		border-top: none;
		margin: 0;
		padding-top: 0;
	}

	/* An eyebrow (QUICKSTART · 6 STEPS, HOW DO I…, SECTION 3) is typed in capitals in the source, so it pastes as
	   it reads. No text-transform. */
	.reading-paper .reading-inner :global(.band-eyebrow),
	.reading-paper .reading-inner :global(.band-kicker) {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		font-weight: 700;
		line-height: 1.4;
		letter-spacing: 0.14em;
		color: var(--cobalt-ink);
		margin: 0 0 0.5rem 0;
	}

	.reading-paper .reading-inner :global(.band-learn .band-kicker) {
		color: color-mix(in srgb, var(--ochre-ink) 84%, black); /* #5E3E00: 4.86:1 on the deepest step, where ochre ink is 3.94 (lane 192) */
	}

	.reading-paper .reading-inner :global(.chapter-band .band-deck),
	.reading-paper .reading-inner :global(.chapter-band .qs-scene) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-4);
		font-weight: 400;
		line-height: 1.55;
		color: var(--ink-primary);
		margin: 0.75rem 0 0 0;
		max-width: 40em;
	}

	.reading-paper .reading-inner :global(.chapter-band.band-jewel) {
		background: var(--cobalt-jewel);
		padding: 36px 40px;
	}

	.reading-paper .reading-inner :global(.chapter-band.band-jewel .band-deck) {
		color: var(--cream-on-jewel);
		font-size: var(--text-5);
		line-height: 1.45;
		margin: 0;
	}

	.reading-paper .reading-inner :global(.chapter-band.band-open) {
		background: none;
		padding: 0;
		margin-bottom: 2.25rem;
	}

	.reading-paper .reading-inner :global(.chapter-band.band-open .band-deck) {
		font-size: var(--text-5);
		line-height: 1.45;
		margin: 0;
	}

	/* The opening blocks take focus by script when a screen returns to them; the ring must show on both grounds. */
	.reading-paper .reading-inner :global(.chapter-band:focus-visible) {
		outline: 3px solid var(--ink-primary);
		outline-offset: 3px;
	}

	.reading-paper .reading-inner :global(.chapter-band:focus:not(:focus-visible)) {
		outline: none;
	}

	/* ── Big numerals: steps, rows, and cards ─────────────────

	   The number is real text, so it pastes: "3. Step through the bars…". The period and its space are in the
	   source too, clipped from view, because the oversized numeral reads without them. `::marker` and CSS counters
	   do not paste reliably, so the lists' own markers are off. */
	.reading-inner :global(.num-sep) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: pre;
	}

	/* A heading or block that takes focus by script (on arriving at a screen) shows no ring: focus is there for the
	   screen reader and the next Tab, and the screen itself is the visible change. */
	.reading-inner :global(h2[tabindex="-1"]:focus),
	.reading-inner :global(h3[tabindex="-1"]:focus),
	.reading-inner :global(h4[tabindex="-1"]:focus),
	.reading-inner :global([tabindex="-1"]:focus:not(:focus-visible)) {
		outline: none;
	}

	/* Any link or row that takes focus shows a ring at 3:1 or more against its ground. */
	.reading-inner :global(a:focus-visible) {
		outline: 3px solid var(--cobalt-jewel);
		outline-offset: 3px;
		border-radius: 6px;
	}

	:global(.tab-learn) .reading-inner :global(a:focus-visible) {
		outline-color: var(--ochre-jewel);
	}

	/* ── Body text ────────────────────────────────────────── */

	.reading-inner :global(p) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-3);
		color: var(--ink-primary, #1a1612);
		line-height: 1.75;
		margin: 0 0 1.25rem 0;
	}

	/* ── Inline elements ──────────────────────────────────── */

	.reading-inner :global(strong) {
		font-weight: 600;
	}

	.reading-inner :global(em) {
		font-style: italic;
	}

	/* IPA specimens: monospace for clarity */
	.reading-inner :global(code) {
		font-family: var(--font-mono, 'Source Code Pro', monospace);
		font-size: 0.95em; /* type: IPA in a sentence, matched to the letters beside it */
		background: color-mix(in srgb, var(--ink-primary) 6%, transparent);
		padding: 0.1em 0.35em;
		border-radius: 0;
		/* A transcription stays on one line: never broken after its opening slash. */
		white-space: nowrap;
	}

	/* ── Block quotations (Grayson citations) ─────────────── */

	.reading-inner :global(blockquote) {
		margin: 1.5rem 0;
		padding: 1rem 1.25rem;
		border-left: 3px solid var(--ochre);
		background: color-mix(in srgb, var(--ochre) 6%, transparent);
		border-radius: 0 12px 12px 0;
	}

	.reading-inner :global(blockquote p) {
		font-size: var(--text-3);
		margin-bottom: 0.5rem;
	}

	.reading-inner :global(blockquote p:last-child) {
		margin-bottom: 0;
	}

	/* ── Lists ─────────────────────────────────────────────── */

	.reading-inner :global(ul),
	.reading-inner :global(ol) {
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-3);
		color: var(--ink-primary, #1a1612);
		line-height: 1.75;
		margin: 0 0 1.25rem 0;
		padding-left: 1.5rem;
	}

	.reading-inner :global(li) {
		margin-bottom: 0.5rem;
	}

	/* ── Links ─────────────────────────────────────────────── */

	/* Lane 136: no borrowed hues. Links take the reference's own ink, cobalt in the GUIDE, ochre in LEARN. */
	.reading-inner :global(a) {
		color: var(--cobalt-ink);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 2px;
		transition: color 150ms ease;
	}

	:global(.tab-learn) .reading-inner :global(a) {
		color: var(--ochre-ink);
	}

	.reading-inner :global(a:hover) {
		color: var(--ink-primary, #1a1612);
	}

	/* ── Horizontal rules ──────────────────────────────────── */

	.reading-inner :global(hr) {
		border: none;
		border-top: 1px solid var(--stone-300, #d6d3d1);
		margin: 2rem 0;
	}

	/* ── Images ────────────────────────────────────────────── */

	.reading-inner :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: 0;
		margin: 1.5rem 0;
	}

	.reading-inner :global(figure) {
		margin: 1.5rem 0;
	}

	.reading-inner :global(figcaption) {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		color: var(--ink-secondary, #4a4540);
		text-align: center;
		margin-top: 0.5rem;
	}

	/* ── Tables ────────────────────────────────────────────── */

	.reading-inner :global(table) {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-serif, 'Source Serif 4', serif);
		font-size: var(--text-3);
		color: var(--ink-primary, #1a1612);
		margin: 1.5rem 0;
	}

	.reading-inner :global(thead) {
		border-bottom: 2px solid var(--stone-300, #d6d3d1);
	}

	.reading-inner :global(th) {
		font-family: var(--font-sans, 'Source Sans 3', sans-serif);
		font-size: var(--text-2);
		font-weight: 600;
		/* Lane 136: no text-transform, so a header pastes as written (and ⟨о⟩ stays lower-case). */
		color: var(--ink-secondary, #4a4540);
		text-align: left;
		padding: 0.5rem 0.75rem;
		white-space: nowrap;
	}

	.reading-inner :global(td) {
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid var(--stone-200, #e7e5e4);
		line-height: 1.5;
		vertical-align: top;
	}

	.reading-inner :global(tbody tr:hover) {
		background: color-mix(in srgb, var(--ink-primary) 4%, transparent);
	}

	/* IPA cells: monospace for clarity */
	.reading-inner :global(td code),
	.reading-inner :global(th code) {
		font-family: var(--font-mono, 'Source Code Pro', monospace);
		font-size: 0.9em; /* type: IPA in a table, matched to the letters beside it */
		background: color-mix(in srgb, var(--ink-primary) 6%, transparent);
		padding: 0.1em 0.3em;
		border-radius: 0;
	}

	/* ── The menu beside GUIDE and LEARN (lane 136) ───────────
	   The sidebar is cream (`--paper-light`) on every screen, and the current item carries a 3px inset bar in the
	   reference's jewel. Written here, with the rest of the two references' style, because `Drawer.svelte` serves
	   every destination; these selectors reach only GUIDE and LEARN. */
	:global(.app-content.tab-guide .drawer),
	:global(.app-content.tab-learn .drawer) {
		background: var(--paper-light);
	}

	:global(.app-content.tab-guide .learn-toc .toc-link.active),
	:global(.app-content.tab-learn .learn-toc .toc-link.active) {
		border-left: 3px solid var(--cobalt-jewel);
		background: var(--cobalt-pale);
		padding-left: 0.75rem;
	}

	:global(.app-content.tab-learn .learn-toc .toc-link.active) {
		border-left-color: var(--ochre-jewel);
		background: var(--ochre-step-1);
	}

	:global(.app-content.tab-guide .learn-toc .toc-link:focus-visible),
	:global(.app-content.tab-guide .learn-toc .toc-chevron:focus-visible) {
		outline: 3px solid var(--cobalt-jewel);
	}

	:global(.app-content.tab-learn .learn-toc .toc-link:focus-visible),
	:global(.app-content.tab-learn .learn-toc .toc-chevron:focus-visible) {
		outline: 3px solid var(--ochre-jewel);
	}

	/* ── Responsive ────────────────────────────────────────── */

	@media (max-width: 767px) {
		.reading-paper {
			padding-top: 1rem;
			padding-bottom: 1.5rem;
		}

		.reading-paper .reading-inner :global(.chapter-band) {
			padding: 1.5rem 20px 20px 20px;
		}

		.reading-paper .reading-inner :global(.chapter-band.band-jewel) {
			padding: 1.5rem 1rem;
		}

		.reading-paper .reading-inner :global(.chapter-band.band-jewel .band-deck),
		.reading-paper .reading-inner :global(.chapter-band.band-open .band-deck) {
			font-size: var(--text-4);
		}

		.reading-paper .reading-inner :global(.chapter-band .band-deck),
		.reading-paper .reading-inner :global(.chapter-band .qs-scene) {
			font-size: var(--text-3);
		}

		.reading-inner :global(h1) {
			font-size: var(--text-5);
		}

		.reading-inner :global(h2) {
			font-size: var(--text-4);
		}

		.reading-inner :global(table) {
			display: block;
			overflow-x: auto;
			-webkit-overflow-scrolling: touch;
		}

		.reading-inner :global(th),
		.reading-inner :global(td) {
			padding: 0.25rem 0.5rem;
			font-size: var(--text-2);
		}
	}

	/* ── Forced colours ───────────────────────────────────────
	   The pale headers and LEARN's cards sit at 1.02:1 to 1.68:1 against the cream, so in forced colours each block
	   draws a 1px border. The numbers and titles carry the meaning on their own. */
	@media (forced-colors: active) {
		.reading-paper .reading-inner :global(.chapter-band) {
			border: 1px solid CanvasText;
		}
	}

	/* ── Print ────────────────────────────────────────────────
	   Not a priority (Dann, 2026-12-11), but a hidden screen must not vanish: print shows every one, without the
	   ways back. */
	@media print {
		.reading-inner :global([data-screen][hidden]) {
			display: block !important;
		}

		.reading-inner :global(a.screen-back) {
			display: none;
		}
	}
</style>
