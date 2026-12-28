<script lang="ts">
	/**
	 * The quiet line that says the voice line is read an octave up or down for the singer's range (Dann 2026-10-08): a small circled 8, a sentence,
	 * a middle dot, and a tap. INSIGHTS and MELODY both draw this one, so the two cannot say it in two ways.
	 *
	 * `shift` is the way the singer's range asks for (−1 lower, +1 higher); the caller draws the line only where a shift would apply. `applied` is
	 * whether it is applied now: then the line says how the song is read and offers "As written", and otherwise it offers "Read for your range".
	 *
	 * The tap is for the screen. A printed copy drops it and its dot.
	 *
	 * `interactive` is false for the copy a pane draws only to measure, which must not take focus.
	 */
	import { t, type Language } from '$lib/i18n';
	import { octavePartKeys, octaveSentenceKey, type OctavePart } from '$lib/score/clef-choice';

	interface Props {
		language: Language;
		shift: -1 | 1;
		applied: boolean;
		/** 'voiceType' where no range is typed and a man's voice type asked for the octave. */
		basis?: 'range' | 'voiceType';
		/** Lane 195: the song changes clef, and only this clef's bars take the octave. */
		part?: OctavePart;
		ontoggle?: () => void;
		interactive?: boolean;
	}

	let { language, shift, applied, basis = 'range', part = undefined, ontoggle = undefined, interactive = true }: Props = $props();

	const byType = $derived(basis === 'voiceType');
	const say = (keys: string[]) => keys.map((k) => t(k, language)).join(' ');
	const state = $derived(applied && part ? say(octavePartKeys(part, false)) : say([octaveSentenceKey({ shift: applied ? shift : 0, basis })]));
	// Paper has no As written button, so a note that names it prints without those words (lanes 180 and 195).
	const printState = $derived(applied && part ? say(octavePartKeys(part, true)) : applied && shift < 0 && byType ? t('octave.readLowerVoiceTypePrint', language) : state);
	const tap = $derived(t(applied ? 'octave.toAsWritten' : byType ? 'octave.toForVoiceType' : 'octave.toForRange', language));
</script>

<p class="octave-line" data-octave-line data-applied={applied ? 'true' : 'false'} data-shift={shift}>
	<span class="octave-circle" aria-hidden="true">8</span>
	{#if printState === state}<span class="octave-state">{state}</span>{:else}<span class="octave-state octave-screen">{state}</span><span class="octave-state octave-paper">{printState}</span>{/if}
	<span class="octave-dot" aria-hidden="true">{'·'}</span>
	<button type="button" class="octave-tap" tabindex={interactive ? 0 : -1} onclick={() => ontoggle?.()}>{tap}</button>
</p>

<style>
	.octave-line {
		box-sizing: border-box;
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-4) var(--space-8);
		font-family: var(--font-serif);
		font-style: italic;
		font-size: var(--text-3);
		line-height: 1.5;
		color: var(--ink-secondary);
	}

	.octave-circle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		box-sizing: border-box;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-family: var(--font-sans);
		font-style: normal;
		font-size: 10px; /* type: a figure drawn inside a ring, sized by the ring */
		line-height: 1;
	}

	.octave-tap {
		appearance: none;
		margin: 0;
		padding: var(--space-2) var(--space-2);
		border: 0;
		background: none;
		font: inherit;
		color: var(--lavender-ink);
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	.octave-tap:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
		border-radius: 6px;
	}

	.octave-paper {
		display: none;
	}
	@media print {
		.octave-screen {
			display: none;
		}
		.octave-paper {
			display: inline;
		}
	}
	@media print {
		.octave-tap,
		.octave-dot {
			display: none;
		}
	}
</style>
