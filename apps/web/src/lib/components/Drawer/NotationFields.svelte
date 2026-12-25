<script lang="ts">
	/* ── NOTATION: the seven switches for how the page writes its sounds ──
	   The state is the document's (`+page.svelte` owns and saves it), and both
	   Transcription and MELODY obey it: MELODY puts the stress acute on the
	   Cyrillic underlay (N.119), never on the IPA line, whose stress mark is
	   always drawn (`pipeline.ts`).

	   The class names still read `cosmetic`; the heading reads Notation.
	   ────────────────────────────────────────────────────────────────── */
	import type { NotationPreferences } from '@ilya/phonology';
	import { t, type Language } from '$lib/i18n';
	import StationHeader from './StationHeader.svelte';

	interface Props {
		notationPrefs: NotationPreferences;
		showStressDiacritics: boolean;
		openSyllabification: boolean;
		language: Language;
		/** The hue of an engaged switch: sage, on both of Studio's documents, because nothing in the drawer changes when the singer turns the page. */
		accent?: string;
		onnotationchange: (prefs: NotationPreferences) => void;
		onstressdiacriticschange: (value: boolean) => void;
		onopensyllabificationchange: (value: boolean) => void;
		/** Held in `+page.svelte`, so it survives a trip to LEARN and back, which takes this component down. */
		expanded: boolean;
		onexpandedchange: (value: boolean) => void;
		/** `2 of 7 changed`, at the right end of the station's row, open or closed (Dann 2026-09-10). '' while every switch is at its default. */
		changed?: string;
	}

	let {
		notationPrefs,
		showStressDiacritics,
		openSyllabification,
		language,
		accent = 'var(--sage)',
		onnotationchange,
		onstressdiacriticschange,
		onopensyllabificationchange,
		expanded,
		onexpandedchange,
		changed = '',
	}: Props = $props();

	function handleToggle(key: keyof NotationPreferences, value: boolean) {
		const next = { ...notationPrefs, [key]: value };
		// Geminates/Shcha cascade: toggling geminates also toggles shcha
		if (key === 'geminate') {
			next.shcha = value;
		}
		onnotationchange(next);
	}

	const preference = (name: string, key: keyof NotationPreferences) => ({ name, on: notationPrefs[key], set: (value: boolean) => handleToggle(key, value) });

	/** The seven toggles, in the order drawn. `name` is the word's place in `i18n.ts`, as `cosmetic.<name>.left` and `.right`. */
	const toggles = $derived([
		{ name: 'stressAcutes', on: showStressDiacritics, set: onstressdiacriticschange },
		preference('reducedVowel', 'reducedVowel'),
		preference('palatalNasal', 'palatalNasal'),
		preference('geminates', 'geminate'),
		preference('shcha', 'shcha'),
		preference('reconstitution', 'reconstitution'),
		{ name: 'openSyllabification', on: openSyllabification, set: onopensyllabificationchange },
	]);
</script>

<div class="station cosmetic-section" style="--notation-accent: {accent}">
	<StationHeader
		label={t('cosmetic.heading', language)}
		expanded={expanded}
		ontoggle={() => onexpandedchange(!expanded)}
		controls="notation-toggles"
		status={changed === '' ? undefined : changedStatus}
	/>
	{#snippet changedStatus()}<span class="notation-changed">{changed}</span>{/snippet}
	{#if expanded}
	<div class="cosmetic-grid" id="notation-toggles">
		{#each toggles as { name, on, set } (name)}
			<span class="cosmetic-label-left" class:label-inactive={on}>{t(`cosmetic.${name}.left`, language)}</span>
			<button
				class="toggle-switch"
				class:active={on}
				role="switch"
				aria-checked={on}
				aria-label={t(`cosmetic.${name}.right`, language)}
				onclick={() => set(!on)}
			>
				<span class="toggle-thumb"></span>
			</button>
			<span class="cosmetic-label-right" class:label-inactive={!on}>{t(`cosmetic.${name}.right`, language)}</span>
		{/each}
	</div>
	{/if}
</div>

<style>
	/* N.65 ship one. THE LABEL RECIPE IS NOT HERE ANY MORE. It is
	   `StationHeader.svelte`, the drawer's one owner for a station label,
	   and this component's two differences went with it: the accent is that
	   component's `accent` prop, and the collapsed no-gap variant is its
	   `tight` prop. The reason for the no-gap case is unchanged and is
	   recorded there. */

	.cosmetic-section {
		margin-top: 0;
	}

	/* N.115 increment 3. THE COUNT, IN THE STATE LINE'S STYLE: `Drawer.svelte`'s
	   `.band-state` recipe, 14 px sans with tabular figures on one line, in
	   SECONDARY ink because it is apparatus rather than the singer's own
	   content. Declared here
	   because Svelte scopes a rule to the file that writes the markup, and it
	   overrides `StationHeader`'s own quieter status type, which it sits
	   inside. */
	.notation-changed {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 400;
		font-variant-numeric: tabular-nums;
		color: var(--ink-secondary);
	}

	/* ── Cosmetic toggle grid ────────────────────────────── */
	/* Three-column grid: left label | toggle | right label   */

	.cosmetic-grid {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		gap: 0.5rem 0.5rem;
		align-items: center;
	}

	.cosmetic-label-left,
	.cosmetic-label-right {
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		transition: color 0.15s ease;
	}

	.cosmetic-label-left {
		text-align: right;
	}

	.cosmetic-label-right {
		text-align: left;
	}

	.cosmetic-label-left.label-inactive,
	.cosmetic-label-right.label-inactive {
		color: var(--ink-tertiary);
	}

	/* ── Toggle switches ──────────────────────────────────── */

	.toggle-switch {
		position: relative;
		width: 32px;
		height: 18px;
		border-radius: 999px;
		border: none;
		background: var(--stone-300);
		cursor: pointer;
		padding: 0;
		flex-shrink: 0;
		transition: background 0.15s ease;
	}

	.toggle-switch.active {
		background: var(--notation-accent, var(--sage));
	}

	.toggle-thumb {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--control-surface);
		transition: transform 0.15s ease;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
	}

	.toggle-switch.active .toggle-thumb {
		transform: translateX(14px);
	}
</style>
