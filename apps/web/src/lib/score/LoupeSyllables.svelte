<!--
  The syllables, inside the Loupe's panel. A tap on one places it on the note that is taken (`placeSyllableOnSelected` in `+page.svelte`). On a phone
  they are a strip that scrolls sideways, and glides after a placement; on the desktop, a wrapped paragraph.

  It shows the syllables and where each has landed, and never edits one. Placing a syllable does not remove it: the list is made from the
  transcription each time.

  Nothing takes focus when this appears (Dann 2026-09-17). A singer who tabs to a syllable places it with Return or Space, as with any button.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { slotKey } from '$lib/score/pairings';
	import type { Slot, PairingMap } from '$lib/score/pairings';
	import { placedSlotKeys } from '$lib/score/placement-scope';
	import type { PlacementControls } from '$lib/score/LoupePlacementRow.svelte';
	import type { Language } from '$lib/i18n';
	import LoupePlacementRow from '$lib/score/LoupePlacementRow.svelte';

	interface Props {
		slots: readonly Slot[];
		pairings: PairingMap;
		/** The note the loupe has taken, so the row can outline its syllable. */
		selectedEventId: string | null;
		/** The phone strip scrolls sideways and glides; the desk wraps and grows. */
		isPhone: boolean;
		/** A tap on a syllable: it places on whichever note is selected, or does
		    nothing (`+page.svelte`'s own guard) where there is none. */
		onplace: (slot: Slot) => void;
		/** `Loupe.svelte`'s own toggle button points `aria-controls` at this id. */
		id: string;
		/** Clear placements and Place from here, a row under the syllables. Absent: no row. */
		placement?: PlacementControls;
		language?: Language;
	}
	let { slots, pairings, selectedEventId, isPhone, onplace, id, placement, language = 'en' }: Props = $props();

	const keyOf = (s: Slot) => slotKey(s.origin);

	/* A slot counts as placed when SOME note carries a pairing that came from it. Placed syllables are drawn darker. */
	const placedKeys = $derived(placedSlotKeys(pairings));

	/** The one highlight: the syllable on the taken note, read from that note's own pairing. A note with no syllable highlights nothing, since no syllable is "next". */
	const selectedKey = $derived.by(() => {
		if (!selectedEventId) return null;
		const p = pairings[selectedEventId];
		return p?.kind === 'syllable' ? slotKey(p.origin) : null;
	});

	/* The reading order: a new line at a poem's line, a space between words, and a hyphen inside a word, kept with the syllable before it. The slots
	   already come in this order, so this looks only at neighbours. */
	type Lead = 'line' | 'space' | null;
	const items = $derived.by(() =>
		slots.map((s, i) => {
			const prev = i > 0 ? slots[i - 1] : undefined;
			const next = i < slots.length - 1 ? slots[i + 1] : undefined;
			let lead: Lead = null;
			if (prev) {
				lead =
					prev.origin.lineIndex !== s.origin.lineIndex
						? 'line'
						: prev.origin.wordIndex !== s.origin.wordIndex
							? 'space'
							: null;
			}
			const trailingHyphen =
				next !== undefined &&
				next.origin.lineIndex === s.origin.lineIndex &&
				next.origin.wordIndex === s.origin.wordIndex;
			// The # of a syntactic break follows its unit's last syllable, in the IPA and never in the Cyrillic (`pairings.ts`).
			return { slot: s, index: i, lead, trailingHyphen, brk: s.ipa.endsWith('#') };
		}),
	);

	/* THE PHONE'S GLIDE, ruled: "after each placement the row glides so the
	   syllable after the one placed sits about 64 px from the left edge; with
	   `prefers-reduced-motion`, it jumps." Read once, at mount, and kept live
	   by the standard `matchMedia` listener (`Pacifier.svelte`'s own
	   precedent), because a singer can change the OS setting mid-session. */
	let reducedMotion = $state(false);
	onMount(() => {
		if (typeof matchMedia !== 'function') return;
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const onChange = () => (reducedMotion = mq.matches);
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	let rowEl = $state<HTMLElement | undefined>(undefined);

	/**
	 * A tap on ONE syllable. Places it (`onplace`, which is
	 * `+page.svelte`'s `placeSyllableOnSelected`; a no-op there with no note
	 * selected is that function's own guard, not this one's), then, on a
	 * phone only, glides the strip so the NEXT syllable in this row (not
	 * necessarily the note selection's own next target, which can land
	 * anywhere in the score) sits about 64 px in from the left edge.
	 */
	function tap(index: number): void {
		onplace(slots[index]);
		if (!isPhone || !rowEl) return;
		const nextEl = rowEl.querySelector<HTMLElement>(`[data-slot-index="${index + 1}"]`);
		if (!nextEl) return;
		const left = Math.max(0, nextEl.offsetLeft - 64);
		rowEl.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' });
	}
</script>

{#if isPhone}
	<!-- The phone's strip: one row, as tall as a touch target, that scrolls sideways. The Loupe takes every touch for its closing swipe
	     (`touch-action: none`), so the strip claims the sideways pan for itself, and a downward drag that begins here still closes the Loupe. -->
	<div class="loupe-syl-row" bind:this={rowEl} {id}>
		{#each items as it (keyOf(it.slot))}{@const key = keyOf(it.slot)}{#if it.lead === 'line'}<span
					class="loupe-syl-break"
					aria-hidden="true"
				></span>{:else if it.lead === 'space'}{' '}{/if}<button
				type="button"
				class="loupe-syl-slot"
				class:is-placed={placedKeys.has(key)}
				class:is-selected={selectedKey === key}
				class:joins-prev={it.lead === null}
				class:joins-next={it.trailingHyphen}
				data-slot-index={it.index}
				onclick={() => tap(it.index)}
			>{it.slot.cyrillic}{it.trailingHyphen ? '-' : ''}</button>{#if it.brk}<span class="loupe-syl-hash" aria-hidden="true">#</span>{/if}{/each}
	</div>
{:else}
	<!-- THE DESK PARAGRAPH: wraps at the poem's own line breaks (a real
	     `<br>` at `lead === 'line'`, the browser's own wrap everywhere else),
	     serif at 16 px over a 26 px line, and scrolls downward past four
	     lines (`max-height: 104px`, the CSS below). No swipe exists on a
	     desk (`+page.svelte`), so there is no glide to build. -->
	<div class="loupe-syl-wrap">
		<p class="loupe-syl-text" {id}>{#each items as it (keyOf(it.slot))}{@const key = keyOf(it.slot)}{#if it.lead === 'line'}<br
					/>{:else if it.lead === 'space'}{' '}{/if}<button
					type="button"
					class="loupe-syl-slot"
					class:is-placed={placedKeys.has(key)}
					class:is-selected={selectedKey === key}
					onclick={() => tap(it.index)}
				>{it.slot.cyrillic}{it.trailingHyphen ? '-' : ''}</button>{#if it.brk}<span class="loupe-syl-hash" aria-hidden="true">#</span>{/if}{/each}</p>
	</div>
{/if}
{#if placement}<LoupePlacementRow {placement} {language} />{/if}

<style>
	/* Plain text and not a chip: only `.is-selected` gets a visible box. */
	.loupe-syl-slot {
		border: none;
		background: none;
		margin: 0;
		padding: 0;
		cursor: pointer;
		font: inherit;
		/* A placed syllable is black. */
		color: var(--ink-tertiary);
	}
	.loupe-syl-slot.is-placed {
		color: var(--ink-primary);
	}
	/* The one highlight: a white fill with a lavender outline inside the box's edge, where the Loupe's own mark is drawn outside it. */
	.loupe-syl-slot.is-selected {
		background: var(--control-surface);
		outline: 1.4px solid var(--lavender);
		outline-offset: -1.4px;
		border-radius: 6px;
	}
	/* The # of a syntactic break: outside the button, so a tap on it places nothing, and one word space of the IPA font after its syllable, as on Text
	   and MELODY. */
	.loupe-syl-hash {
		margin-inline-start: 0.256em;
		color: var(--ink-tertiary);
		cursor: default;
	}
	.loupe-syl-slot:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 1px;
	}

	/* ── THE PHONE STRIP ── */
	.loupe-syl-row {
		display: flex;
		align-items: stretch;
		height: 44px;
		overflow-x: auto;
		overflow-y: hidden;
		/* The strip's own sideways pan, inside the Loupe's `touch-action: none`. */
		touch-action: pan-x;
		scrollbar-width: none;
		font-family: var(--font-serif);
		font-size: var(--text-3);
		/* NO VISIBLE SCROLL BAR, and a soft fade at both ends, ruled. */
		mask-image: linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent);
		-webkit-mask-image: linear-gradient(
			to right,
			transparent,
			black 16px,
			black calc(100% - 16px),
			transparent
		);
	}
	.loupe-syl-row::-webkit-scrollbar {
		display: none;
	}
	.loupe-syl-row .loupe-syl-slot {
		display: inline-flex;
		align-items: center;
		flex: 0 0 auto;
		height: 100%;
		padding: 0 3px;
		white-space: nowrap;
	}
	/* NO GAP AROUND A HYPHEN WITHIN ONE WORD: `padding: 0 3px` above reads
	   right between two syllables of the SAME word, where the hyphen already
	   carries the join and a singer should read "Моск-ва," not "Моск- ва."
	   `.joins-prev`/`.joins-next` zero the one side that would otherwise open
	   a gap next to that hyphen; the desk paragraph needs neither, since
	   `display: inline` there carries no padding at all. */
	.loupe-syl-row .loupe-syl-hash {
		display: inline-flex;
		flex: 0 0 auto;
		align-items: center;
		white-space: nowrap;
	}
	.loupe-syl-row .loupe-syl-slot.joins-prev {
		padding-left: 0;
	}
	.loupe-syl-row .loupe-syl-slot.joins-next {
		padding-right: 0;
	}
	/* A poem's line break: a wider gap with a short hairline, since the strip is one line. */
	.loupe-syl-break {
		display: inline-flex;
		flex: 0 0 auto;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 100%;
	}
	.loupe-syl-break::before {
		content: '';
		display: block;
		width: 1px;
		height: 16px;
		background: rgba(var(--ink-secondary-rgb), 0.25);
	}

	/* ── THE DESK PARAGRAPH ── */
	.loupe-syl-wrap {
		max-height: 104px;
		overflow-y: auto;
		overflow-x: hidden;
	}
	.loupe-syl-text {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 26px;
	}
	.loupe-syl-wrap .loupe-syl-slot {
		display: inline;
	}

	@media print {
		.loupe-syl-row,
		.loupe-syl-wrap {
			display: none !important;
		}
	}
</style>
