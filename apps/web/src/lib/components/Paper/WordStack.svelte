<script lang="ts">
	import type { WordStackData } from '$lib/types';
	import type { NotationPreferences } from '@ilya/phonology';
	import { t, type Language } from '$lib/i18n';
	import { hasProvenanceIcon } from './provenance-icon';
	import { splitBreakMark } from '$lib/syntactic-break';
	import { shownIpa, reconActiveFor } from './shown-ipa';
	import { isCliticWord, isVerifyWord } from './verify-words';
	import GlossSigil from './GlossSigil.svelte';
	import { glossSigilFor } from './gloss-sigil';
	import { otherStressDesign, otherStresses } from './other-stress';

	interface Props {
		word: WordStackData;
		notationPrefs: NotationPreferences;
		showStressDiacritics?: boolean;
		language?: Language;
		spotReconstituted?: boolean;
		adjacentCliticReconstituted?: boolean;
		glossOverride?: string;
		/** Lane 149: where `glossOverride` came from (`ResolvedGloss.source`), so the gloss-end sigil knows whose it is. */
		glossSource?: string;
		/** Rows 109 and 110: a poem word the song does not set, drawn grey as Input's Poem view draws it. */
		muted?: boolean;
		onwordclick?: (word: WordStackData) => void;
		/** N.201: the singer tapped this word. A screen-only mark, never printed, never on the probe's copy. */
		selected?: boolean;
		/**
		 * THE COPY THE PAGE-FIT PROBE MEASURES (`TextFitProbe.svelte`, step 7, part 1): the same stack, drawn the same, with no
		 * `data-word-index`, so nothing that looks a word up by it (a test's locator, `[data-word-index="0-0"]`) can find the
		 * probe's copy beside the page's own while it is in the document. The probe's container is `aria-hidden` and `inert`,
		 * which keeps it from a screen reader, the tab order, and a click. (The role stays static: Svelte's a11y check
		 * needs to see it.)
		 */
		probe?: boolean;
	}

	let { word, notationPrefs, showStressDiacritics = false, language = 'en', spotReconstituted = false, adjacentCliticReconstituted = false, glossOverride, glossSource, muted = false, onwordclick, selected = false, probe = false }: Props = $props();

	// Bidirectional XOR: spot always inverts the global setting for this word.
	// Global OFF + spot ON → reconstituted. Global ON + spot ON → reduced.
	// Matches InspectorPanel's reconActive logic exactly.
	const reconActive = $derived(reconActiveFor(spotReconstituted, notationPrefs));

	// The IPA the stack draws (`shown-ipa.ts`, N.201: the four cases moved there
	// unchanged, because the closed ANALYSIS line reads the same string).
	const displayIpa = $derived(shownIpa(word, notationPrefs, spotReconstituted, adjacentCliticReconstituted));

	// Row 163: a typed # is drawn as its own element a word space after its host, not fused to it.
	const ipaParts = $derived(splitBreakMark(displayIpa));

	// Apply combining acute accent to the stressed vowel in Cyrillic
	const displayCyrillic = $derived.by(() => {
		if (!showStressDiacritics || !word.cyrillic) return word.cyrillic;
		if (word.stressIndex === undefined || word.stressIndex < 0) return word.cyrillic;
		// Acute accent is a confidence signal: suppress for clitics (no independent stress)
		// and inferred/VERIFY words (stress uncertain). Unreduced cardinal vowels may
		// still display — that is a vowel quality question, not a confidence question.
		if (isClitic || word.stressSource === 'inferred') return word.cyrillic;

		const chars = [...word.cyrillic];
		const vowels = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
		let vowelCount = 0;

		for (let i = 0; i < chars.length; i++) {
			if (vowels.includes(chars[i])) {
				if (vowelCount === word.stressIndex) {
					// ё and Ё are inherently stressed — never add acute accent
					if (chars[i] !== 'ё' && chars[i] !== 'Ё') {
						chars[i] = chars[i] + '\u0301';
					}
					break;
				}
				vowelCount++;
			}
		}

		return chars.join('');
	});

	/* DESIGN STUDY (`other-stress.ts`): null unless the address asks for a design. */
	const altDesign = otherStressDesign();
	const alts = $derived(altDesign ? otherStresses(word) : []);
	/** The mark sits under the word's letters, not its comma. */
	const altWord = $derived.by(() => {
		const word = (displayCyrillic ?? '').replace(/[^\p{L}\p{M}]+$/u, '');
		return { word, after: (displayCyrillic ?? '').slice(word.length) };
	});
	/** The Cyrillic in runs, so the dot can sit under the vowel that could take the stress. */
	const altRuns = $derived.by(() => {
		const runs: { text: string; alt: boolean }[] = [];
		let vowel = -1;
		for (const ch of displayCyrillic ?? '') {
			const isVowel = /[аеёиоуыэюя]/i.test(ch);
			if (isVowel) vowel++;
			const alt = isVowel && alts.includes(vowel);
			if (alt || !runs.length || runs[runs.length - 1].alt) runs.push({ text: ch, alt });
			else runs[runs.length - 1].text += ch;
		}
		return runs;
	});

	// Strip leading subject pronouns from verb glosses, but ONLY when
	// 2+ words remain after stripping (preserves conjugation signal).
	// "we will descend" → "will descend" ✓
	// "I love" → "I love" (kept: single word after strip looks like infinitive)
	const displayGloss = $derived.by(() => {
		// Gloss override from Dictionary panel takes precedence
		const raw = glossOverride ?? word.gloss;
		if (!raw) return '';
		const pronouns = ['i ', 'you ', 'he ', 'she ', 'it ', 'we ', 'they ', 'one '];
		const lower = raw.toLowerCase();
		for (const p of pronouns) {
			if (lower.startsWith(p)) {
				const remainder = raw.slice(p.length);
				// Only strip if remainder is multi-word (has a space)
				if (remainder.includes(' ')) {
					return remainder;
				}
			}
		}
		return raw;
	});

	const isClitic = $derived(isCliticWord(word));

	// Lane 149: the gloss-end sigil, a circled T for a machine translation (French), the torso for the singer's own gloss.
	const glossSigil = $derived(glossSigilFor(word, language, glossOverride !== undefined ? { text: glossOverride, source: glossSource ?? 'song' } : undefined));

	// Show provenance icon only for non-standard sources (not dictionary, supplement, clitic)
	const showProvenance = $derived(
		word.stressSource !== 'dictionary' &&
		word.stressSource !== 'supplement' &&
		word.stressSource !== 'clitic' &&
		word.stressSource !== undefined &&
		!word.latin
	);

	// A Latin word has no Russian stress to verify (`latin.ts`).
	const isInferred = $derived(isVerifyWord(word));

	// The frame draws only where one of its four icons applies (row 148: no empty circle over a word).
	const iconed = $derived(showProvenance && hasProvenanceIcon(word.stressSource));

	// Whether any top-right icon is present (provenance or R sigla)
	// R sigla shows whenever spot inverts the global, in either direction
	const hasTopRightIcon = $derived(iconed || spotReconstituted || (altDesign === 'two' && alts.length > 0));

	// A Latin word opens no Inspector: nothing there applies to it, and a stress
	// set there would print a stress mark the brief forbids.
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
	class:has-top-right-icon={hasTopRightIcon}
	class:is-inferred={isInferred}
	class:is-latin={word.latin}
	class:muted
	class:selected={selected && !probe}
	role="button"
	tabindex={word.latin ? -1 : 0}
	aria-disabled={word.latin || undefined}
	data-word-index={probe ? undefined : `${word.lineIndex}-${word.wordIndex}`}
	onclick={handleClick}
	onkeydown={handleKeydown}
>
	<!-- Top-right icon area: provenance icons and/or R sigla -->
	{#if hasTopRightIcon}
		<span class="icon-area" aria-hidden="true">
			{#if iconed}
				<span class="provenance-icon">
					{#if word.stressSource === 'user-dictionary'}
						<svg viewBox="0 0 16 16" class="prov-svg"><path d="M8 2C6.5 1 4 .5 1 1v11c3 0 5.5.5 7 2 1.5-1.5 4-2 7-2V1c-3-.5-5.5 0-7 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><line x1="8" y1="2" x2="8" y2="14" stroke="currentColor" stroke-width="1"/></svg>
					{:else if word.stressSource === 'user-composer'}
						<svg viewBox="0 0 16 16" class="prov-svg"><ellipse cx="4" cy="13" rx="2.5" ry="1.8" transform="rotate(-20 4 13)" fill="currentColor"/><ellipse cx="11.5" cy="12" rx="2.5" ry="1.8" transform="rotate(-20 11.5 12)" fill="currentColor"/><rect x="5.5" y="1.5" width="1.3" height="11.5" fill="currentColor"/><rect x="12.5" y="1.5" width="1.3" height="10.5" fill="currentColor"/><rect x="5.5" y="1.5" width="8.3" height="2" rx="0.3" fill="currentColor"/></svg>
					{:else if word.stressSource === 'user-override'}
						<svg viewBox="0 0 16 16" class="prov-svg"><path d="M8 1a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 14s-1 0-1-1 1-5 6-5 6 4 6 5-1 1-1 1H3z" fill="currentColor"/></svg>
					{:else if word.stressSource === 'yo-restored'}
						<svg viewBox="0 0 16 16" class="prov-svg"><circle cx="5.5" cy="2.5" r="1.3" fill="currentColor"/><circle cx="10.5" cy="2.5" r="1.3" fill="currentColor"/><path d="M4 10h8c0-3-2-4.5-4-4.5S4 7 4 10c0 2.5 1.5 4.5 4 4.5 1.5 0 3-.5 4-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
					{/if}
				</span>
			{/if}
			{#if altDesign === 'two' && alts.length > 0}<span class="recon-sigla">{alts.length + 1}</span>{/if}
			{#if spotReconstituted}
				<span class="recon-sigla">R</span>
			{/if}
		</span>
	{/if}

	<!-- THE SPOKEN ORDER (lane 172, screen-reader pass). A screen reader names the word from its rows in document order, so the
	     Cyrillic comes first, then the IPA, then the gloss; CSS `order` keeps the drawn order (IPA on top). The Cyrillic carries
	     lang="ru" so a reader with a Russian voice speaks it as Russian. No aria-label: the name is what is printed (WCAG 2.5.3). -->
	<!-- Cyrillic row: fixed height, anchor row -->
	<span class="cyrillic-row" lang={word.latin ? undefined : 'ru'}>
		{#if alts.length === 0}{displayCyrillic}{:else if altDesign === 'dot'}{#each altRuns as run}{#if run.alt}<span class="alt-vowel">{run.text}</span>{:else}{run.text}{/if}{/each}{:else}<span class:alt-dots={altDesign === 'dots'}>{altWord.word}{#if altDesign === 'dots'}<svg class="alt-line" aria-hidden="true"><line x1="1" x2="100%" y1="1.5" y2="1.5" /></svg>{/if}</span>{#if altDesign === 'chevron'}<svg class="alt-chevron" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 4.6 L4 1.8 L6.5 4.6 M1.5 7.4 L4 10.2 L6.5 7.4" /></svg>{/if}{altWord.after}{/if}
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

	<!-- VERIFY label for inferred stress: sits on the bottom border, interrupting it -->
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
		padding: 2px 4px;
		border-radius: 2px;
		transition: background-color 150ms ease;
		line-height: 1.15;
		box-sizing: border-box;
		height: 100%;
	}

	.word-stack:hover {
		background-color: color-mix(in srgb, var(--sage) 8%, transparent);
	}

	.word-stack:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 2px;
	}

	/* Inferred stress: dashed outline box.
	   Outline paints outside the box model — zero layout impact.
	   Content alignment is identical to non-VERIFY stacks. */
	.is-inferred {
		position: relative;
		margin-right: 3px;
	}

	/* Dashed box via pseudo-element for asymmetric sizing.
	   Content fits within 56px row at line-height 1.15 (no overflow).
	   Top: -4px for breathing room. Bottom: -5px to clear gloss descenders.
	   VERIFY label at -6px. Total intrusion = 4 + 6 = 10px < 20px gap. No collisions. */
	.is-inferred::before {
		content: '';
		position: absolute;
		top: -4px;
		left: -2px;
		right: -2px;
		bottom: -5px;
		border: 1.5px dashed #78716c;
		border-radius: 3px;
		pointer-events: none;
	}

	/* N.201: THE TAPPED WORD'S MARK, on screen only. The focus outline's own
	   2 px sage, kept on a pointer tap (`:focus-visible` hides it there), and
	   5 px out on a VERIFY word so the dashed box stays in view. It is not the
	   rule below, which hides the box. Dann rules its look on his walk. */
	.word-stack.selected {
		outline: 2px solid var(--sage);
		outline-offset: 2px;
	}
	.is-inferred.selected {
		outline-offset: 5px;
	}

	/* Override focus ring for inferred words: sage ring outside the dashed box */
	.is-inferred:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 5px;
	}
	.is-inferred:focus-visible::before {
		display: none;
	}

	.ipa-row {
		order: 1;
		font-family: var(--font-sans);
		font-size: 1rem;
		color: var(--ink-secondary);
		white-space: nowrap;
	}

	.cyrillic-row {
		order: 2;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 600;
		color: var(--ink-primary);
		white-space: nowrap;
	}

	/* DESIGN STUDY: the other-stress mark, four designs. Sage jewel, 5.2:1 on the page cream. */
	.alt-dots {
		position: relative;
	}
	/* Round dots, drawn (a CSS dotted line is square at this size), tight under the letters and clear of the gloss. In SVG, so they print with backgrounds off. */
	.alt-line {
		position: absolute;
		left: 0;
		bottom: 0.13em;
		width: 100%;
		height: 3px;
		overflow: visible;
	}
	.alt-line line {
		stroke: var(--sage-jewel);
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-dasharray: 0.01 4;
	}
	.alt-vowel {
		position: relative;
	}
	.alt-vowel::after {
		content: '';
		position: absolute;
		left: 50%;
		bottom: 0.02em;
		width: 0.2em;
		height: 0.2em;
		border-radius: 50%;
		background: var(--sage-jewel);
		transform: translateX(-50%);
		print-color-adjust: exact;
		-webkit-print-color-adjust: exact;
	}
	.alt-chevron {
		width: 7px;
		height: 11px;
		margin-left: 2px;
		vertical-align: -1px;
	}
	.alt-chevron path {
		fill: none;
		stroke: var(--sage-jewel);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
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
		font-size: 0.8rem;
		font-style: italic;
		color: var(--sage-ink);
		white-space: nowrap;
		min-height: 1.04rem;
	}

	/* Lane 149: the gloss-end sigil sits 2px after the gloss, in flow, so the page-fit probe measures it. */
	.gloss-row :global(.gloss-sigil) {
		margin-left: 2px;
	}

	/* Clitic: IPA shows arrow, gloss shows role */
	.clitic-ipa {
		color: var(--ink-tertiary);
	}

	.clitic-arrow {
		color: var(--sage-ink);
		font-size: 0.85rem;
	}

	.clitic-gloss {
		font-style: italic;
	}

	/* Reduced gap for clitics to visually connect with host */
	.is-clitic {
		padding-left: 1px;
		padding-right: 1px;
	}

	/* ── Top-right icon area ──────────────────────────────── */

	/* Reserve right padding when any top-right icon is present */
	.has-top-right-icon .ipa-row {
		padding-right: 14px;
	}

	.icon-area {
		position: absolute;
		top: -12px;
		right: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
		color: #78716c;
		opacity: 0.4;
		transition: opacity 150ms ease;
		font-size: 12px;
	}

	.word-stack:hover .icon-area {
		opacity: 1;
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
		font-size: 9px;
		line-height: 1;
	}

	/* VERIFY label: fieldset-legend pattern.
	   Sits centred on the bottom border, background interrupts the dashed line.
	   10px smallcaps matches pagination weight. */
	.verify-label {
		position: absolute;
		bottom: -6px;
		left: 50%;
		transform: translateX(-50%);
		font-family: var(--font-sans);
		font-size: 10px;
		font-variant-caps: small-caps;
		letter-spacing: 0.04em;
		color: #78716c;
		background: var(--paper-cream);
		padding: 0 4px;
		white-space: nowrap;
		line-height: 1;
		z-index: 1;
	}

	/* A poem word the song does not set (`--ink-tertiary`'s grey, as Input draws it). */
	.word-stack.muted {
		opacity: 0.45;
	}

	@media print {
		.word-stack.selected {
			outline: none;
		}
		.word-stack {
			cursor: default;
			background: transparent !important;
		}
		.word-stack:hover {
			background: transparent;
		}
		.verify-label {
			background: white;
		}
	}
</style>
