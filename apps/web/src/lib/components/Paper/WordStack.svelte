<script lang="ts">
	/**
	 * One word as TEXT prints it: IPA over Cyrillic over its meaning, with the marks for a stress somebody chose. The IPA string is decided
	 * in `shown-ipa.ts`, where a test can reach it.
	 */
	import type { WordStackData } from '$lib/types';
	import { wordKey } from '$lib/text-diff';
	import { VOWEL_LETTER, withAcute } from '@ilya/dictionary';
	import { takesAcute } from '$lib/stress-source';
	import type { NotationPreferences } from '@ilya/phonology';
	import { t, type Language } from '$lib/i18n';
	import { hasProvenanceIcon, provenanceGlyph } from '$lib/text/provenance-icon';
	import { splitBreakMark } from '$lib/syntactic-break';
	import { shownIpa, reconActiveFor } from '$lib/text/shown-ipa';
	import { isCliticWord, isVerifyWord } from '$lib/text/verify-words';
	import GlossSigil from './GlossSigil.svelte';
	import { glossSigilFor } from './gloss-sigil';

	interface Props {
		word: WordStackData;
		notationPrefs: NotationPreferences;
		showStressDiacritics?: boolean;
		language?: Language;
		spotReconstituted?: boolean;
		adjacentCliticReconstituted?: boolean;
		glossOverride?: string;
		/** Where `glossOverride` came from (`ResolvedGloss.source`), so the gloss-end sigil knows whose it is. */
		glossSource?: string;
		/** A poem word the song does not set, drawn grey as Input's Poem view draws it. */
		muted?: boolean;
		onwordclick?: (word: WordStackData) => void;
		/** The singer tapped this word. A screen-only mark, never printed, never on the probe's copy. */
		selected?: boolean;
		/**
		 * The copy the page-fit probe measures (`TextFitProbe.svelte`): drawn the same, with no `data-word-index`, so nothing that looks a word up by
		 * it finds the probe's copy. The probe's container keeps it from a screen reader, the Tab order, and a click. The role stays static
		 * because Svelte's accessibility check needs to see it.
		 */
		probe?: boolean;
	}

	let { word, notationPrefs, showStressDiacritics = false, language = 'en', spotReconstituted = false, adjacentCliticReconstituted = false, glossOverride, glossSource, muted = false, onwordclick, selected = false, probe = false }: Props = $props();

	// Bidirectional XOR: spot always inverts the global setting for this word.
	// Global OFF + spot ON → reconstituted. Global ON + spot ON → reduced.
	// Matches InspectorPanel's reconActive logic exactly.
	const reconActive = $derived(reconActiveFor(spotReconstituted, notationPrefs));

	// The IPA the stack draws (`shown-ipa.ts`); the closed ANALYSIS line reads the
	// same string.
	const displayIpa = $derived(shownIpa(word, notationPrefs, spotReconstituted, adjacentCliticReconstituted));

	// A typed # is drawn as its own element a word space after its host, not fused to it.
	const ipaParts = $derived(splitBreakMark(displayIpa));

	const isClitic = $derived(isCliticWord(word));

	// The acute on each stressed vowel of the word as printed: a compound has one in each part, and a kept old spelling (однѣхъ) counts its old vowels too.
	// In POEM's own spelling a ё that Ilya put back is not written, so the acute stands on its letter («звѣ́здочка»).
	const printed = $derived(word.sourceSpelling ?? word.cyrillic);
	const displayCyrillic = $derived(
		showStressDiacritics && printed && takesAcute(word)
			? withAcute(printed, (nth) => nth === (word.governingStress?.[nth] ?? word.stressIndex), (c) => VOWEL_LETTER.test(c))
			: printed,
	);

	// The gloss prints whole, in both languages, the singer's own included ("one hundred", "I love you").
	const displayGloss = $derived(glossOverride ?? word.gloss ?? '');

	// The gloss-end sigil, a circled T for a machine translation (French), the torso for the singer's own gloss.
	const glossSigil = $derived(glossSigilFor(word, language, glossOverride !== undefined ? { text: glossOverride, source: glossSource ?? 'song' } : undefined));

	// Show provenance icon only for non-standard sources (not dictionary, supplement)
	const showProvenance = $derived(
		word.stressSource !== 'dictionary' &&
		word.stressSource !== 'supplement' &&
		word.stressSource !== undefined &&
		!word.latin
	);

	// A Latin word has no Russian stress to verify (`latin.ts`).
	const isInferred = $derived(isVerifyWord(word));

	// The frame draws only where one of its four icons applies (row 148: no empty circle over a word).
	const iconed = $derived(showProvenance && hasProvenanceIcon(word.stressSource));

	// Whether any top-right icon is present (provenance or R sigla)
	// R sigla shows whenever spot inverts the global, in either direction
	const hasTopRightIcon = $derived(iconed || spotReconstituted);

	// A Latin word opens no word card: nothing there applies to it, and a stress set there would print a mark it must not have.
	function handleClick() {
		if (!word.latin) onwordclick?.(word);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!word.latin && (e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			onwordclick?.(word);
		}
	}
</script>

<div
	class="word-stack"
	class:is-clitic={isClitic}
	class:is-enclitic={isClitic && word.isEnclitic}
	class:has-top-right-icon={hasTopRightIcon}
	class:is-inferred={isInferred}
	class:is-latin={word.latin}
	class:muted
	class:selected={selected && !probe}
	role="button"
	tabindex={word.latin ? -1 : 0}
	aria-disabled={word.latin || undefined}
	data-word-index={probe ? undefined : wordKey(word.lineIndex, word.wordIndex)}
	onclick={handleClick}
	onkeydown={handleKeydown}
>
	<!-- Top-right icon area: provenance icons and/or R sigla -->
	{#if iconed || spotReconstituted}
		<span class="icon-area" aria-hidden="true">
			{#if iconed}
				<span class="provenance-icon">
					<svg viewBox="0 0 16 16" class="prov-svg">{@html provenanceGlyph(word.stressSource)}</svg>
				</span>
			{/if}
			{#if spotReconstituted}
				<span class="recon-sigla">R</span>
			{/if}
		</span>
	{/if}

	<!-- THE SPOKEN ORDER (screen-reader pass). A screen reader names the word from its rows in document order, so the
	     Cyrillic comes first, then the IPA, then the gloss; CSS `order` keeps the drawn order (IPA on top). The Cyrillic carries
	     lang="ru" so a reader with a Russian voice speaks it as Russian. No aria-label: the name is what is printed (WCAG 2.5.3). -->
	<!-- Cyrillic row: fixed height, anchor row -->
	<span class="cyrillic-row" lang={word.latin ? undefined : 'ru'}>
		{displayCyrillic}
	</span>

	<!-- IPA row: fixed height -->
	<span class="ipa-row" class:clitic-ipa={isClitic && !reconActive}>
		{#if isClitic && !reconActive}
			<span class="clitic-arrow" aria-hidden="true">{ipaParts.text}</span><span class="sr-only">{t(word.isEnclitic ? 'a11y.enclitic' : 'a11y.proclitic', language)}</span>{#if ipaParts.brk}<span class="ipa-break">#</span>{/if}
		{:else}
			<!-- A Latin word with no IPA keeps the row's height, as the gloss row does. -->
			{ipaParts.text || (word.latin && !ipaParts.brk ? '\u00A0' : '')}{#if ipaParts.brk}<span class="ipa-break">#</span>{/if}
		{/if}
	</span>

	<!-- Gloss row: ALWAYS rendered to reserve vertical space.
	     Empty glosses produce a blank row at the same height,
	     keeping Cyrillic baseline consistent across all stacks. -->
	<span class="gloss-row" class:clitic-gloss={isClitic && displayGloss}>
		{displayGloss || '\u00A0'}{#if glossSigil && displayGloss}<GlossSigil kind={glossSigil} />{/if}
	</span>

	<!-- VERIFY label for inferred stress: sits on the top border, interrupting it -->
	{#if isInferred}
		<span class="verify-label">{t('verify.label', language)}</span>
	{/if}
</div>

<style>
	.word-stack {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: flex-end;
		position: relative;
		cursor: pointer;
		padding: 0 var(--space-4);
		border-radius: 6px;
		transition: background-color 150ms ease;
		line-height: var(--stack-step);
		box-sizing: border-box;
		height: 100%;
	}

	.word-stack:hover {
		background-color: color-mix(in srgb, var(--sage) 8%, transparent);
	}

	/* Inferred stress: dashed outline box.
	   Outline paints outside the box model — zero layout impact.
	   Content alignment is identical to non-VERIFY stacks. */
	.is-inferred {
		position: relative;
		margin-right: 3px; /* space: room for the dashed box, which reaches past the word */
	}

	/* Dashed box via pseudo-element for asymmetric sizing. Its lower edge stops inside the stack, clear of the translation row
	   beneath it, and its label sits on the upper edge, in the space over the stack, clear of a raised ʲ. */
	.is-inferred::before {
		content: '';
		position: absolute;
		top: -5px;
		left: -1px;
		right: -1px;
		bottom: 0;
		border: 1.5px dashed var(--stone-500);
		border-radius: 6px;
		pointer-events: none;
	}

	/* The ring round the word the keyboard is on, and the tapped word's mark, on screen only. It stands 2 px out at the top and the sides, and 5 px out
	   on a VERIFY word, so the dashed box stays in view. At the foot it closes on the stack's own edge, in the 2 px between the meaning's
	   descenders and the accent of a French capital in the translation, and it takes the place of the dashed box's own foot. No row moves for it. */
	.word-stack:focus-visible {
		outline: none;
	}
	.word-stack:focus-visible::after,
	.word-stack.selected::after {
		content: '';
		position: absolute;
		inset: -2px -2px 1.5px;
		border-radius: 6px;
		outline: 2px solid var(--sage-jewel);
		pointer-events: none;
	}
	.is-inferred:focus-visible::after,
	.is-inferred.selected::after {
		inset: -5px -5px 1.5px;
	}
	.is-inferred.selected::before {
		border-bottom-color: transparent;
	}
	.is-inferred:focus-visible::before {
		display: none;
	}

	/* THE STEADY STACK (Dann, 2026-12-28, "A one size"): every row one step high and one size, so the baselines stand 19 px apart whatever a
	   row holds (a superscript, an arrow, a blank meaning). The two typefaces have lowercase letters of nearly one height (0.478 and 0.475 em), but
	   the browser sets the sans 1 px higher in a 19 px line, since it rounds each face's own height, and `top` gives that back. */
	.ipa-row,
	.cyrillic-row,
	.gloss-row {
		height: var(--stack-step);
	}

	.ipa-row {
		position: relative;
		top: 1px;
		order: 1;
		font-family: var(--font-sans);
		font-size: var(--stack-type); /* type: one size for the whole stack, `stack-layout.ts` */
		color: var(--ink-secondary);
		white-space: nowrap;
	}

	.cyrillic-row {
		order: 2;
		font-family: var(--font-serif);
		font-size: var(--stack-type); /* type: one size for the whole stack, `stack-layout.ts` */
		font-weight: 600;
		color: var(--ink-primary);
		white-space: nowrap;
	}

	/* A Latin word: italic, the engraving convention for text in another language. */
	.is-latin .cyrillic-row {
		font-style: italic;
	}

	.is-latin {
		cursor: default;
	}

	.gloss-row {
		order: 3;
		font-family: var(--font-serif);
		font-size: var(--stack-type); /* type: one size for the whole stack, `stack-layout.ts` */
		font-style: italic;
		color: var(--sage-ink);
		white-space: nowrap;
	}

	/* The gloss-end sigil sits 2px after the gloss, in flow, so the page-fit probe measures it. */
	.gloss-row :global(.gloss-sigil) {
		margin-left: var(--space-2);
	}

	/* Clitic: IPA shows arrow, gloss shows role */
	.clitic-ipa {
		color: var(--ink-tertiary);
	}

	.clitic-arrow {
		color: var(--sage-ink);
	}

	.clitic-gloss {
		font-style: italic;
	}

	/* Reduced gap for clitics to visually connect with host. A proclitic keeps the full inset on its left, where no host
	   stands, so a line that begins with one starts at the same edge as every other line. */
	.is-clitic {
		padding-left: 1px; /* space: a clitic stands close to its word */
		padding-right: 1px; /* space: a clitic stands close to its word */
	}
	.is-clitic:not(.is-enclitic) {
		padding-left: var(--space-4);
	}

	/* ── Top-right icon area ──────────────────────────────── */

	/* Reserve right padding when any top-right icon is present */
	.has-top-right-icon .ipa-row {
		padding-right: 14px; /* space: the width of the mark at the top right */
	}

	.icon-area {
		position: absolute;
		top: -15px;
		right: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1px; /* space: two marks in the room of one */
		color: var(--stone-500); /* at full strength: touch and print have no hover, and at 0.4 it drew at 1.7 to 1 on white */
		font-size: var(--text-2);
	}

	.word-stack:hover .icon-area {
		color: var(--ink-secondary);
	}

	.provenance-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 16px;
		height: 16px;
		border: 1px solid currentColor;
		border-radius: 50%;
	}

	.prov-svg {
		width: 9px;
		height: 9px;
	}

	/* R sigla for spot reconstitution: circular, matching provenance icons */
	.recon-sigla {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 16px;
		height: 16px;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 9px; /* type: a letter drawn inside a ring, sized by the ring */
		line-height: 1;
	}

	/* VERIFY label: fieldset-legend pattern.
	   Sits centred on the top border, background interrupts the dashed line.
	   10px smallcaps matches pagination weight. */
	.verify-label {
		position: absolute;
		top: -10px;
		left: 50%;
		transform: translateX(-50%);
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-variant-caps: small-caps;
		letter-spacing: 0.04em;
		color: var(--stone-500);
		background: var(--paper-cream);
		padding: 0 var(--space-4);
		white-space: nowrap;
		line-height: 1;
		z-index: 1;
	}

	/* The marks at the top right take the corner, so the label keeps left. */
	.has-top-right-icon .verify-label {
		left: 2px;
		transform: none;
	}

	/* A poem word the song does not set (`--ink-tertiary`'s grey, as Input draws it). */
	.word-stack.muted {
		opacity: 0.45;
	}

	/* The tint and the cursor are taken off on paper by `app.css`, for every word. */
	@media print {
		.word-stack.selected::after {
			display: none;
		}
		.verify-label {
			background: white;
		}
	}
</style>
