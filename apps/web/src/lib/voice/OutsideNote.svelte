<script lang="ts">
	/**
	 * The summary's one note (Dann, 2026-09-30 12:43; brief
	 * `docs/sessions/brief-code-calibration-first-moments_r1_2026-09-30.md`).
	 * It names the unstable readings (lane 67), once, and
	 * offers Keep or Re-take; with one reading, its own sentence and "Keep it" (lane 68). Strings ratified 2026-11-18 10:49 and 14:00, verbatim. Which readings,
	 * and which sentence, come from `outside.ts`; the wizard owns the profile. Lane 107 adds a third kind, 'zone': the readings outside their own vowel's coloured
	 * oval, with Keep and Re-take exactly as the unstable note has them. `SummaryNotes.svelte` places all three.
	 */
	import type { Snippet } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import type { Vowel } from './engine/types';
	import { outsideNote, type OutsideNoteKind } from './outside';

	interface Props {
		vowels: Vowel[];
		language: Language;
		/** The wizard's `vowelTag`, so a vowel reads here as it does in the roster. */
		tag: Snippet<[Vowel]>;
		onkeep: () => void;
		onretake: () => void;
		/** 'igh': the far-off [ɨ]'s note (lane 67, Step 7): its own sentence, and Keep it, Re-take, and "Use Ilya's estimate for now". 'zone': lane 107's. */
		kind?: OutsideNoteKind;
		onuseestimate?: () => void;
	}

	let { vowels, language, tag, onkeep, onretake, kind = 'unstable', onuseestimate }: Props = $props();

	const T = (key: string) => t(key, language);
	/* {vowels} is the list of tags (the unstable and zone notes; the [ɨ] note names its vowel in its own words). */
	const parts = $derived.by(() => {
		const [before, after = ''] = T(outsideNote(kind, vowels.length).key).split('{vowels}');
		return { before, after };
	});
</script>

<div class="outside-note" role="status">
	<p>
		{parts.before}{#if kind !== 'igh'}{#each vowels as g, i (g)}{#if i > 0}{', '}{/if}{@render tag(g)}{/each}{/if}{parts.after}
	</p>
	<div class="outside-actions">
		<button type="button" onclick={onkeep}>{T(kind === 'igh' || vowels.length === 1 ? 'calib.summary.keepOne' : 'calib.summary.keepAll')}</button>
		<button type="button" onclick={onretake}>{T('calib.common.retake')}</button>
		{#if kind === 'igh'}<button type="button" onclick={onuseestimate}>{T('calib.summary.useEstimate')}</button>{/if}
	</div>
</div>

<style>
	/* The wizard's inline banner and its hold actions (`.wizard-inline-banner`,
	   `.wizard-hold-actions` in `CalibrationWizard.svelte`). */
	.outside-note {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border-radius: 0.75rem;
		background: var(--drawer-bg);
		border: 1px solid var(--stone-300);
		width: 100%;
		box-sizing: border-box;
	}
	.outside-note p {
		margin: 0;
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.875rem;
		color: var(--ink-secondary);
		text-align: center;
		line-height: 1.45;
	}
	/* Wraps, and no button breaks inside a word: on a phone the three buttons of the far-off [ɨ]'s note stand two and one, each on one line (lane 67, Step 8). */
	.outside-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.outside-actions button {
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.8125rem;
		font-weight: 600;
		padding: 0.375rem 0.875rem;
		border-radius: 999px;
		border: 1px solid var(--stone-300);
		background: #ffffff;
		color: var(--ink-secondary);
		cursor: pointer;
		hyphens: none;
	}
	.outside-actions button:hover {
		border-color: var(--sage);
		color: var(--sage-ink);
	}
</style>
