<script lang="ts">
	/**
	 * THE VOICE PANE AT REST (N.203 lane 60, Step 2; plan r4 sections 4.1 and 4.2). It replaces `VoiceAnchor`.
	 *
	 * In order (Dann 2026-11-17 15:04, his option 2; lane 65 Step 1): the voice's name with the built switcher and its list; three rows of
	 * equal weight, each a full-width `StationHeader`: "Voice type", with the type chosen (or "Choose a voice type") as its state at the right
	 * (lane 113, brief A1 r2 item 1, DESK DEFAULT; `voiceTypeRowHeader`, `voice-pane.ts`), which opens the built voice type control in
	 * place, and under it what Ilya hears in the seven core vowels, when it has something to say (`VoiceTypeHeard.svelte`); "Describe your voice"; and "What INSIGHTS shares, and how"; then the voice's sentence; then the doors. With no voice saved it shows
	 * the built first-launch form and nothing else. The one filled control in the pane is that form's Start (`ProfileSwitcher.svelte`), as the
	 * Drawer fills one pill at rest (`docs/memory/PRODUCT.md:522`); every door is quiet, because the next thing on the path is the piece, which
	 * INPUT already fills.
	 *
	 * The three rows open in place, as NOTATION opens in ANALYSIS (Dann 2026-11-15 20:20: "they are analogous to text;'s Notation section"). The
	 * two stations (N.203 lane 61, Step 1) are closed on arrival, never stored open (`UNPERSISTED_STATIONS`), and on a phone one at a time across
	 * the station tier. The voice type row is a station of `STATION_IDS` too (`voiceType`, lane 66, Step 3), so all three open one at a time on a phone;
	 * like the other two it is never stored and closed on arrival. The voice type row shows its type as a state line, open or closed (lane 113,
	 * DESK DEFAULT); the other two have none, as before: what they show closed is not defaulted (`OPEN.md`, the walk of 2026-11-18/19). Each answer
	 * and each note saves as it changes, through the seam.
	 *
	 * This component decides nothing about the voices: it renders the published seam (`voice/seam.ts`) and calls its commands. The sentence,
	 * the door names, and the vowel-space rule are in `voice-pane.ts`. The pane is never on screen beside the capture screen (the takeover
	 * stows the Drawer's content), so nothing here is inert during a take.
	 */
	import { t, type Language } from '$lib/i18n';
	import ProfileSwitcher from '$lib/voice/ProfileSwitcher.svelte';
	import VoiceTypeIntake from '$lib/voice/VoiceTypeIntake.svelte';
	import DescribeVoice from '$lib/voice/DescribeVoice.svelte';
	import InsightsShares from '$lib/voice/InsightsShares.svelte';
	import type { OpenKind, VoiceSeam } from '$lib/voice/seam';
	import type { VoiceTypeChoice } from '$lib/voice/profileStore';
	import type { CalibratedFormant, VoiceCharacteristics, Vowel } from '$lib/voice/engine/types';
	import { hearVoiceType } from '$lib/voice/engine/type-guess';
	import { rangeFits, rangeNote } from '$lib/voice/range-check';
	import VoiceTypeHeard from '$lib/voice/VoiceTypeHeard.svelte';
	import type { IntakeAnswers } from '@ilya/score-parser';
	import StationHeader from './StationHeader.svelte';
	import { STATION_IDS, type SectionSet } from './sections.svelte';
	import { paneSentence, recordDoorKey, showVowelSpaceDoor, voiceTypeRowHeader } from './voice-pane';

	interface Props {
		language: Language;
		/** What the wizard published; undefined before its first publication. */
		seam: VoiceSeam | undefined;
		/** The active voice's stored readings: what Ilya hears in them (`engine/type-guess.ts`). */
		formants: Partial<Record<Vowel, CalibratedFormant>>;
		/** The active voice's stored voice type and finer answers. */
		voiceType: VoiceTypeChoice | undefined;
		/** `usableReadingCount(voiceFormants)`. */
		usable: number;
		/** `stableCore(voiceFormants)`: the core vowels sampled and stable, in roster order (lane 68). */
		core: readonly Vowel[];
		/** Whether the active voice has any stored reading, usable or not. */
		hasStoredReading: boolean;
		/** Whether every vowel left can be worked out (lane 59's `finishEarlyState`); `false` until that lane is merged. */
		restWorkedOut?: boolean;
		/** Lane 162: the vowels Ilya synthesizes ([ɨ ɪ ʌ] not recorded). */
		synthetic?: readonly Vowel[];
		onopen: (kind: OpenKind) => void;
		/** The Drawer's open set: the two stations read it and toggle through it, as NOTATION does. */
		sections: SectionSet;
		/** The active voice's six notes and its intake answers, as the page holds them. */
		characteristics: VoiceCharacteristics | undefined;
		intake: IntakeAnswers | undefined;
	}
	let { language, seam, formants, voiceType, usable, core, hasStoredReading, restWorkedOut = false, synthetic = [], onopen, sections, characteristics, intake }: Props = $props();

	const typeRow = $derived(voiceTypeRowHeader(voiceType, language));
	const sentence = $derived(paneSentence({ usable, core, voiceType: voiceType?.voiceType, restWorkedOut, synthetic }, language));
	const heard = $derived(hearVoiceType(formants, voiceType?.voiceType, (type) => rangeFits(type, characteristics)));
	const heardShown = $derived(heard && voiceType?.voiceTypeKept === heard.key ? null : heard);
	/** One question about her type at a time: while her resonances raise one, asked or answered, the range note stays out (`range-check.ts`). */
	const rangeSays = $derived(heard?.kind === 'differs' ? null : rangeNote(voiceType?.voiceType, characteristics, voiceType?.rangeNotesKept, language));
	let typeStation = $state<HTMLElement | undefined>();
	const T = (key: string) => t(key, language);
</script>

{#if seam}
	<div class="voice-pane">
		<ProfileSwitcher
			voices={seam.voices}
			activeId={seam.activeId}
			{language}
			nextDefaultName={seam.nextDefaultName}
			onSelect={seam.select}
			onCreate={seam.create}
			onDuplicate={seam.duplicate}
			onRename={seam.rename}
			onDelete={seam.remove}
		/>
		{#if seam.voices.length}
			<div class="vp-station" data-vp-row="voiceType" bind:this={typeStation}>
				<StationHeader
					label={typeRow.label}
					expanded={sections.has(STATION_IDS.voiceType)}
					ontoggle={() => sections.toggle(STATION_IDS.voiceType)}
					controls="voice-type-body"
					status={typeStatus}
				/>
				{#snippet typeStatus()}{typeRow.status}{/snippet}
				{#if sections.has(STATION_IDS.voiceType)}
					<div class="vp-station-body" id="voice-type-body"><VoiceTypeIntake value={voiceType ?? {}} {language} onchange={(next) => seam?.setOwn(next)} /></div>
				{/if}
			</div>
			{#if heardShown}
				<VoiceTypeHeard heard={heardShown} value={voiceType ?? {}} {language} onchange={(next) => seam?.setOwn(next)} onanswered={() => typeStation?.querySelector('button')?.focus()} />
			{/if}
			<div class="vp-station" data-station="describeVoice">
				<StationHeader
					label={T('calib.pane.door.describe')}
					expanded={sections.has(STATION_IDS.describeVoice)}
					ontoggle={() => sections.toggle(STATION_IDS.describeVoice)}
					controls="describe-voice-body"
				/>
				{#if sections.has(STATION_IDS.describeVoice)}
					<div class="vp-station-body" id="describe-voice-body">
						<DescribeVoice
							{characteristics}
							{intake}
							voiceType={voiceType?.voiceType}
							rangeSays={rangeSays?.text}
							onrangekept={() => rangeSays && seam?.setOwn({ rangeNotesKept: [...(voiceType?.rangeNotesKept ?? []), rangeSays.key] })}
							{language}
							onnote={seam.setCharacteristic}
							onintake={(next) => seam?.setOwn({ intake: next })}
						/>
					</div>
				{/if}
			</div>
			<div class="vp-station" data-station="insightsShares">
				<StationHeader
					label={T('calib.pane.door.insights')}
					expanded={sections.has(STATION_IDS.insightsShares)}
					ontoggle={() => sections.toggle(STATION_IDS.insightsShares)}
					controls="insights-shares-body"
				/>
				{#if sections.has(STATION_IDS.insightsShares)}
					<div class="vp-station-body" id="insights-shares-body">
						<InsightsShares value={intake} {language} onchange={(next) => seam?.setOwn({ intake: next })} />
					</div>
				{/if}
			</div>
			<p class="vp-sentence">{sentence}</p>
			<div class="vp-doors">
				<button type="button" class="vp-door" onclick={() => onopen('record')}>{T(recordDoorKey(usable))}</button>
				{#if showVowelSpaceDoor(hasStoredReading, voiceType?.voiceType)}
					<button type="button" class="vp-door" onclick={() => onopen('summary')}>{T('calib.pane.door.space')}</button>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.voice-pane {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.6rem;
		padding: 0.25rem 0 0.5rem;
		font-family: var(--font-sans);
	}
	.vp-station-body {
		padding: 0 0.25rem 0.25rem;
	}
	.vp-sentence {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--ink-secondary);
	}
	.vp-doors {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.4rem;
	}
	/* Quiet pills: nothing in the pane at rest is filled but the first-launch Start. */
	.vp-door {
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.875rem;
		font-weight: 600;
		min-height: 2.5rem;
		padding: 0.45rem 1rem;
		border-radius: 999px;
		border: 1px solid var(--stone-300);
		background: transparent;
		color: var(--ink-secondary);
		cursor: pointer;
	}
	.vp-door:hover {
		border-color: var(--rose);
		color: var(--rose-ink);
	}
	.vp-door:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		.vp-door {
			min-height: 44px;
		}
	}
</style>
