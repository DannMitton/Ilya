<script lang="ts">
	/**
	 * Voice type slice A (Dann, 2026-09-30): the singer declares a voice type,
	 * the first group of Voice characteristics, before Range, because the
	 * courtesy check (slice B) compares the fields after it against it. The brief is
	 * `docs/sessions/brief-code-voice-type-slice-a_r1_2026-09-30.md`; the ids
	 * and their order are in `voiceTypes.ts`.
	 *
	 * Tier 1 is one radio group, the nine types ending in "Not sure", with
	 * "Clear answer" back to no answer, for the reason `IntakeScale.svelte`
	 * gives: a radio group cannot otherwise be unselected. "More specific"
	 * appears only after a Tier 1 type that has finer labels, lists only that
	 * type's labels, and ends with Other and its text field. Changing Tier 1
	 * clears a finer label that no longer belongs and keeps Other's text
	 * (`withTier1`). "Not sure" has no finer labels, so under it only Other and
	 * its text field show, without the "More specific" heading (desk default,
	 * 2026-09-30 10:46, `brief-code-small-fixes-before-ship_r1_2026-09-30.md`
	 * item 3). Routing stays with the Tier 1 id, so "Not sure" stays union.
	 *
	 * Every choice is optional and saves on change, as the Range fields do. The
	 * component holds no state of its own: the wizard owns the stored voice.
	 */
	import { t, type Language } from '$lib/i18n';
	import { savedFlag, settle } from '$lib/components/Field/settle-field';
	import SavedNote from '$lib/components/Field/SavedNote.svelte';
	import type { VoiceTypeChoice } from './profileStore';
	import { OTHER, TIER1, TIER2, isTier1, withTier1 } from './voiceTypes';

	interface Props {
		value: VoiceTypeChoice;
		language: Language;
		onchange: (next: VoiceTypeChoice) => void;
	}

	let { value, language, onchange }: Props = $props();
	// QUEUE row 62: Enter or leaving the field settles it, and a quiet "Saved" follows.
	let otherSaved = $state(false);
	const otherFlag = savedFlag((v) => (otherSaved = v));

	const T = (key: string) => t(key, language);
	/* Only the three fields: the wizard may pass the whole stored voice. */
	const choice = (): VoiceTypeChoice => ({
		voiceType: value.voiceType,
		voiceTypeSpecific: value.voiceTypeSpecific,
		voiceTypeOther: value.voiceTypeOther
	});

	const tier1 = $derived(isTier1(value.voiceType) ? value.voiceType : undefined);
	const specifics = $derived(tier1 ? TIER2[tier1] : []);
	const notSure = $derived(tier1 === 'not-sure');
	/* The concession at the moment of choice (lane 74, item 4): for contralto, countertenor, and bass-baritone only, shown while that type is selected. */

	function setSpecific(voiceTypeSpecific: string | undefined) {
		onchange({ ...choice(), voiceTypeSpecific });
	}

	/* Typing a label chooses Other; the text is stored as typed, and an empty
	   field stores nothing. */
	function setOther(text: string) {
		onchange({ ...choice(), voiceTypeSpecific: OTHER, voiceTypeOther: text.length > 0 ? text : undefined });
	}
</script>

<div class="voice-type">
	<fieldset class="vt-question">
		<legend class="vt-legend vt-named">{T('voiceType.heading')}</legend>
		<p class="vt-hint">{T('voiceType.hint')}</p>
		{#each TIER1 as id (id)}
			<label class="vt-option">
				<input
					type="radio"
					name="voice-type"
					value={id}
					checked={tier1 === id}
					onchange={() => onchange(withTier1(choice(), id))}
				/>
				<span>{T(`voiceType.type.${id}`)}</span>
			</label>
		{/each}
		<!-- A polite live region, present before the note arrives so a screen reader announces it when the singer chooses. Focus stays on the radio. -->
		<div class="vt-note" aria-live="polite">
		</div>
		{#if tier1}
			<button type="button" class="vt-clear" onclick={() => onchange(withTier1(choice(), undefined))}>
				{T('voiceIntake.clear')}
			</button>
		{/if}
	</fieldset>

	{#if tier1}
		<fieldset class="vt-question" aria-label={notSure ? T('voiceType.other') : undefined}>
			{#if !notSure}<legend class="vt-legend">{T('voiceType.more')}</legend>{/if}
			{#each specifics as id (id)}
				<label class="vt-option">
					<input
						type="radio"
						name="voice-type-specific"
						value={id}
						checked={value.voiceTypeSpecific === id}
						onchange={() => setSpecific(id)}
					/>
					<span>{T(`voiceType.specific.${id}`)}</span>
				</label>
			{/each}
			<label class="vt-option">
				<input
					type="radio"
					name="voice-type-specific"
					value={OTHER}
					checked={value.voiceTypeSpecific === OTHER}
					onchange={() => setSpecific(OTHER)}
				/>
				<span>{T('voiceType.other')}</span>
			</label>
			<input
				class="vt-text"
				type="text"
				aria-label={T('voiceType.other')}
				value={value.voiceTypeOther ?? ''}
				oninput={(e) => setOther(e.currentTarget.value)}
				use:settle={{ onsettle: otherFlag.show }}
			/><SavedNote shown={otherSaved} {language} />
			{#if value.voiceTypeSpecific !== undefined}
				<button type="button" class="vt-clear" onclick={() => setSpecific(undefined)}>
					{T('voiceIntake.clear')}
				</button>
			{/if}
		</fieldset>
	{/if}
</div>

<style>
	/* `IntakeScale.svelte`'s recipes (its `.intake-option` is `.vt-option` here),
	   so the group reads as part of the VOICE pane's stations beside it
	   (`DescribeVoice.svelte`, `InsightsShares.svelte`). */
	.voice-type {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		text-align: left;
	}

	.vt-question {
		margin: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	/* The group heading, the same recipe as `DescribeVoice.svelte`'s `.dv-heading`. */
	.vt-legend {
		padding: 0 0 0.25rem;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--ink-primary);
		font-weight: 600;
	}

	/* The station's own header already says it: kept for a screen reader, not drawn twice. */
	.vt-named {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.vt-hint {
		margin: 0 0 0.25rem;
		font-family: var(--font-ui, var(--font-sans));
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		line-height: 1.4;
	}

	/* The live region stays in the page so the announcement pattern holds, but while it is empty it must not cost a flex gap. */
	.vt-note:empty {
		margin-top: -0.25rem;
	}
	.vt-option {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		font-family: var(--font-ui, var(--font-sans));
		font-size: var(--text-2);
		line-height: 1.35;
		color: var(--ink-secondary);
		cursor: pointer;
	}

	.vt-option input {
		margin: 0.125rem 0 0;
		flex-shrink: 0;
	}

	/* The voice-name field's recipe (`ProfileSwitcher.svelte`, `.ps-input`). */
	.vt-text {
		margin: 0 0 0 1.5rem;
		max-width: 16rem;
		font-family: inherit;
		font-size: var(--text-2);
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--stone-300);
		border-radius: 6px;
		color: var(--ink-primary);
		background: var(--control-surface);
	}
	.vt-text:focus {
		outline: 2px solid var(--rose-jewel);
		outline-offset: 1px;
	}

	.vt-clear {
		align-self: flex-start;
		margin: 0.125rem 0 0 1.5rem;
		padding: 0;
		border: 0;
		background: none;
		font-family: var(--font-ui, var(--font-sans));
		font-size: var(--text-2);
		color: var(--ink-tertiary);
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}
</style>
