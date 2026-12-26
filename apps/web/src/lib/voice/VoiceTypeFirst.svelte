<script lang="ts">
	/**
	 * The one optional question before the first vowel (Dann, 2026-09-30 12:43
	 * and 12:44; brief `brief-code-calibration-first-moments_r1_2026-09-30.md`):
	 * the singer's voice type, asked only when the voice has none yet. The nine
	 * Tier 1 choices, "Not sure" among them and a good answer. Skippable: Begin
	 * stands without an answer. The answer is the same stored `voiceType` that
	 * the pane's "Voice type" row edits (`VoiceTypeIntake.svelte`), so it routes
	 * the plausibility bands from the first take. Finer labels stay in
	 * that row.
	 */
	import './intake.css';
	import { t, type Language } from '$lib/i18n';
	import { TIER1, type Tier1Id } from './voiceTypes';
	import Italics from '$lib/components/Italics.svelte';
	import { ilyaItalic } from '$lib/italics';

	interface Props {
		value: string | undefined;
		language: Language;
		onchange: (id: Tier1Id) => void;
	}

	let { value, language, onchange }: Props = $props();

	const T = (key: string) => t(key, language);
	/* The concession note for contralto, countertenor, and bass-baritone is retired (Dann 2026-12-16 05:36 UTC: the app names the type she chose). */
</script>

<fieldset class="intake-question vt-first">
	<legend class="intake-legend">{T('calib.voiceTypeFirst.heading')}</legend>
	<p class="intake-hint"><Italics text={ilyaItalic(T('calib.voiceTypeFirst.hint'))} /></p>
	<div class="vt-choices">
		{#each TIER1 as id (id)}
			<label class="intake-option">
				<input type="radio" name="voice-type-first" value={id} checked={value === id} onchange={() => onchange(id)} />
				<span>{T(`voiceType.type.${id}`)}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	/* Two columns, read downward, so the nine choices do not push Begin off a phone screen. */
	.vt-first {
		text-align: left;
		width: 100%;
		max-width: 22rem;
	}
	.intake-hint {
		margin-bottom: var(--space-4);
	}
	/* The choice comes first, then Begin, on every screen (Dann 2026-12-14). */
	.vt-choices {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: repeat(5, auto);
		grid-auto-flow: column; /* reads down, in `TIER1`'s order */
		gap: var(--space-4) var(--space-16);
	}
</style>
