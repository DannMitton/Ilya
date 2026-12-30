<script lang="ts">
	/**
	 * The capture screens of VOICE: Welcome, the test fry, one vowel at a time, and the summary sheet. The saved voices are here too (`seam.ts`).
	 *
	 * What it decides is which screen shows and what is saved. The take is `VowelCapture.svelte`'s, the test fry's numbers are `engine/readiness.ts`'s, and
	 * storage is `profileStore.ts`'s. The one session is made here, so the microphone opens once for the fry and the vowels together.
	 */
	import { onMount, tick, untrack } from 'svelte';
	import IlyaName from '$lib/components/IlyaName.svelte';
	import Italics from '$lib/components/Italics.svelte';
	import { t, type Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import { captureSessionFor } from './capture-session';
	import type { Arrival } from './chart/arrival';
	import { printVowelSheet } from './chart/print-sheet';
	import VowelSpaceSheet from './chart/VowelSpaceSheet.svelte';
	import { circleOn } from './circle/circle-on';
	import TestFryStage from './circle/TestFryStage.svelte';
	import RemainingVowels from './circle/RemainingVowels.svelte';
	import { READINESS_CLICKS } from './count-in';
	import type { CaptureSession } from './engine/session';
	import { isPersonal } from './engine/sung';
	import type { CalibratedFormant, Vowel } from './engine/types';
	import MicBefore from './MicBefore.svelte';
	import { hasAnyReadings } from './profileStore';
	import type { ActiveVoice } from './active-voice';
	import { landingFor, requestRefused, type VoiceRequest, type VoiceSeam, type WizardPhase } from './seam';
	import TakeLine from './TakeLine.svelte';
	import type { TakePart } from './take-line';
	import { createTestFry } from './test-fry.svelte';
	import { firstVowel } from './tour';
	import { createVisit } from './visit';
	import { createVoices } from './voices.svelte';
	import VoiceOpening from './opening/VoiceOpening.svelte';
	import VoiceTypeFirst from './VoiceTypeFirst.svelte';
	import { spokenName } from './vowel-names';
	import VowelCapture from './VowelCapture.svelte';

	interface CalibrationWizardProps {
		/**
		 * The auditory input, injectable (the capture screen's `session` is
		 * this one). Defaults to the live session, so
		 * the page shell needs no change; a harness can pass a
		 * StubCaptureSession to drive the readiness and capture paths without a
		 * microphone.
		 */
		session?: CaptureSession;
		/**
		 * Fires when the singer taps Finish on the summary. The page passes it to close the takeover. It writes
		 * nothing: every reading is saved when it is captured (`voices.commit`), and
		 * saving again would move `calibratedAt`, the date INSIGHTS prints.
		 */
		onComplete?: (formants: Partial<Record<Vowel, CalibratedFormant>>) => void;
		/** Publishes the active voice whenever anything about it changes: a reading, another voice, a new name, Start over. */
		onVoiceChange?: (voice: ActiveVoice) => void;
		/**
		 * Opens the Learn module's sung-[o] note (anchor learn-u3-note-o).
		 * The sung-[o] précis ruling (Kimi 2026-07-11; copy Dann's, approved
		 * same day): ONE quiet tertiary ⓘ glyph on the [o] roster row is the
		 * whole affordance — the glyph is the affordance ceiling, there is
		 * no per-vowel framework (Dann gates each vowel individually, and
		 * only [o] is ruled), and it is hidden mid-wizard: the glyph renders
		 * on the summary surface only, never inside a capture ritual. The
		 * return path is the MELODY page itself; the wizard rehydrates to the
		 * summary because the voice has readings.
		 */
		onOpenLearnNote?: () => void;
		/** N.22: active display language, threaded to the i18n dictionary. */
		language: Language;
		/**
		 * N.164: a parent's request to show a phase. Each new `n` lands the
		 * wizard on `phase`, wherever it was, because the wizard stays mounted
		 * while the takeover is stowed and a value read once at mount would
		 * work only the first time. Absent, nothing changes. The pane's doors send `record` or `summary`; a link
		 * pressed over the takeover sends `leave` (`seam.ts`). A request carries `fromRest`.
		 */
		openRequest?: VoiceRequest | null;
		/** The voices, the active id, and the commands, published whole for the pane at rest (`seam.ts`). */
		onSeamChange?: (seam: VoiceSeam) => void;
		/** A `leave` request that was not refused. The page leaves the takeover and opens what the link named. Not `onComplete`: Finish calls that too. */
		onLeave?: () => void;
		/** Whether the takeover is showing. The wizard stays mounted while it is stowed (Back), so the microphone's visit follows this. */
		takeoverVisible?: boolean;
	}

	let {
		// The live auditory input (locked port order step 2). One session for the wizard's lifetime. Outside a visit each run opens and
		// releases the microphone itself; the capture screen holds one visit open while it shows (`visit.ts`). Construction touches no
		// browser API; getUserMedia is requested only inside start() and startReadiness().
		session: captureSession = captureSessionFor(),
		onComplete,
		onVoiceChange,
		onOpenLearnNote,
		language,
		openRequest = null,
		onSeamChange,
		onLeave,
		takeoverVisible = true
	}: CalibrationWizardProps = $props();

	// N.22: dictionary lookup, following ScoreUploader.svelte and
	// MelodyPane.svelte's convention.
	const T = (key: string) => t(key, language);

	/** The saved voices and the working readings (`voices.svelte.ts`). Another voice opens at the sheet if it has readings, else at Welcome. */
	const voices = createVoices({
		firstName: untrack(() => `${T('calib.defaultVoiceName')} 1`),
		nameBase: () => T('calib.defaultVoiceName'),
		onSwitch: (hasReadings) => resetFlow(hasReadings ? 'summary' : 'welcome')
	});
	const activeVoice = $derived(voices.active);
	const voiceType = $derived(activeVoice?.voiceType);
	const profile = $derived(voices.profile);

	let startVowel = $state<Vowel>('i'); // where the capture screen opens
	let chosen = $state(false); // the singer asked to record it, by a door or under the chart, so the circle waits on it
	let arrival = $state.raw<Arrival | null>(null); // the recording circle, on its way to becoming the summary's chart
	let phase = $state<WizardPhase>(hasAnyReadings(untrack(() => voices.profile)) ? 'summary' : 'welcome');

	/* N.164: answer each new `openRequest` once. Refused only for a door asked for over the capture screen (`requestRefused`); a
	   refused request is dropped. A `record` request meets a fresh capture screen: `captureKey` remounts it on the vowel `firstVowel` names. */
	let answeredRequest = 0;
	let captureKey = $state(0);
	$effect(() => {
		const req = openRequest;
		if (!req || req.n === answeredRequest) return;
		answeredRequest = req.n;
		untrack(() => {
			if (requestRefused(phase, req)) return;
			if (req.phase === 'leave') { onLeave?.(); return; }
			if (req.phase === 'opening') { resetFlow('opening'); return; }
			const to = landingFor(req.phase, hasAnyReadings(profile));
			if (to === 'capture') { startVowel = firstVowel(profile); captureKey += 1; }
			resetFlow(to);
			chosen = true;
		});
	});

	// The voice type is asked before the first vowel only if the voice had none on arrival (Dann, 2026-09-30 12:44).
	let askTypeFirst = $state(false);
	let viaOpening = $state(false); // the opening passes Welcome by, so the test fry's last screen says and asks what Welcome does
	$effect(() => { if (phase === 'welcome' && voices.store.activeId) askTypeFirst = !untrack(() => voiceType); });

	/** Interrupt everything transient and show a phase. A take in progress is the capture screen's: it ends when that screen unmounts. */
	function resetFlow(to: WizardPhase) {
		if (phase === 'readiness') captureSession.cancel(); // a test fry holds the microphone
		fry.reset();
		confirmingReset = false;
		chosen = false;
		phase = to;
	}

	// ── The test fry (`test-fry.svelte.ts`), drawn as one `TakeLine` in three parts: Quiet, Breathe, Fry ──────────
	const fry = createTestFry({
		session: untrack(() => captureSession),
		atStart: () => visit.resume(),
		record: (r) => voices.recordReadiness(r)
	});
	$effect(() => () => fry.destroy());
	let reducedMotion = $state(false);
	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const change = () => (reducedMotion = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});
	const fryParts = $derived<TakePart[]>([
		{ id: 'quiet', label: T('calib.readiness.partQuiet'), weight: 1 },
		{ id: 'breathe', label: T('capture.part.breathe'), weight: 2 },
		{ id: 'fry', label: T('capture.part.fry'), weight: 3 }
	]);
	const fryCue = $derived(fry.step === 'quiet' ? T('calib.readiness.quiet') : fry.step === 'breathe' ? T('calib.readiness.countIn') : T('calib.readiness.captureLede'));
	const fryBeats = $derived(fry.step === 'breathe' ? { part: 'breathe', count: READINESS_CLICKS, lit: fry.line.beatsLit } : undefined);
	$effect(() => { if (!takeoverVisible) untrack(fry.leave); });
	onMount(() => {
		const hide = () => { if (document.visibilityState === 'hidden') fry.leave(); };
		document.addEventListener('visibilitychange', hide);
		return () => document.removeEventListener('visibilitychange', hide);
	});

	// ONE visit spans the test fry and the capture screen (`visit.ts`), so Chrome on iOS announces the microphone once on a first
	// journey. There is no second helper: the capture screen is handed this one (`visit` and `onVisitHooks`), and a `captureKey` remount does not close it.
	let visitHooks: { endTake(): void; closeTicks(): void } | null = null;
	const visit = createVisit({
		session: untrack(() => captureSession),
		endTake: () => { if (phase === 'readiness') captureSession.cancel(); visitHooks?.endTake(); },
		closeTicks: () => visitHooks?.closeTicks(),
		wanted: () => takeoverVisible && ((phase === 'readiness' && fry.step !== 'before') || phase === 'capture')
	});
	$effect(() => visit.sync());
	$effect(() => () => visit.destroy());

	// The summary's one table is the sheet's (`chart/VowelSpaceSheet.svelte`), with the roster's marks in it. The
	// symbol convention (an italic f with an upright roman subscript R1 or R2, Titze et al. 2015, Table I; Dann 2026-07-10 and 2026-11-13) is `FrSym.svelte`'s.
	let logAnnounce = $state('');

	// Start over (Phase 2b): clearing a voice's captures deserves one
	// deliberate confirmation, phrased as a question naming the action,
	// never a verdict. It clears readings only; the voice keeps its name.
	let confirmingReset = $state(false);

	// The room notice (spec v1 §3): once per session, no modal, and it stands until the singer closes it (Dann 2026-12-26).
	let toastVisible = $state(false);
	let toastShown = false;

	/** Welcome's Begin: to the screen before the test fry. Nothing listens. */
	function beginReadiness() {
		fry.reset(); fry.cues.start(false);
		viaOpening = false;
		phase = 'readiness';
	}

	/** The opening's circle, inside the tap: a voice to keep the vowels in, if there is none, and the test fry at once. Its last screen asks the voice type, which Welcome would have asked. */
	function takeTurn() {
		if (!activeVoice) voices.create(voices.nextDefaultName);
		askTypeFirst = !voiceType;
		viaOpening = true;
		phase = 'readiness';
		fry.cues.start(true); fry.start();
	}

	/** On to the vowels, with the room notice if the test fry found the room lively. */
	function beginCapture() {
		startVowel = firstVowel(profile);
		phase = 'capture';
		if (!fry.roomLively || toastShown) return;
		toastShown = true;
		toastVisible = true;
	}

	/** The capture screen's reading: into the profile, and announced by the vowel's spoken name, never its bare symbol (§4.6). */
	function commitReading(vowel: Vowel, formant: CalibratedFormant) {
		const kept = voices.commit(vowel, formant);
		const status = kept.reading === 'captured' ? T('calib.roster.reading.captured') : '';
		logAnnounce = `${T('calib.log.addedPrefix')} ${spokenName(vowel, language)}, ${Math.round(kept.f1)} ${T('calib.log.hertz')}, ${status}.`;
	}

	/** The summary's way back to the ten vowels (sheet line 25): the next vowel Ilya's order has not got, or, with nothing recorded, Welcome. */
	function backToTen() {
		confirmingReset = false; // a Start over left half-answered must not wait for the singer's return
		const to = landingFor('record', hasAnyReadings(profile)); // the seam's rule, once
		if (to === 'capture') startVowel = firstVowel(profile);
		chosen = true;
		phase = to;
	}

	/** One of the three vowels under the chart. */
	function recordOne(v: Vowel) {
		confirmingReset = false;
		startVowel = v;
		chosen = true;
		phase = 'capture';
	}

	/** The capture screen is done with: the summary, which the circle becomes where it was pressed. */
	function toSummary(from?: Arrival) {
		arrival = from ?? null;
		phase = 'summary';
		void tick().then(() => document.getElementById('vowel-sheet-title')?.focus({ preventScroll: arrival !== null }));
	}

	/** Leave the intake before the seventh core vowel. Nothing from this sitting is kept. */
	function leaveIntake() {
		voices.revert();
		finish();
	}

	/** Finish closes the takeover and writes nothing: every reading was saved when it was captured, and saving again would move the date INSIGHTS prints. */
	function finish() {
		onComplete?.(profile);
	}

	/** Start over: this voice's readings go, its name stays. */
	function confirmReset() {
		voices.clearReadings();
		resetFlow('welcome');
	}

	// Every field is read here, so the effect runs again on every change to the voice, and `updatedAt` so it runs on every write.
	$effect(() => {
		onVoiceChange?.({
			formants: $state.snapshot(profile) as ActiveVoice['formants'],
			name: activeVoice?.name,
			characteristics: $state.snapshot(activeVoice?.characteristics) as ActiveVoice['characteristics'],
			updatedAt: activeVoice?.updatedAt && (activeVoice.calibratedAt ?? (hasAnyReadings(activeVoice.formants) ? activeVoice.updatedAt : undefined)),
			intake: $state.snapshot(activeVoice?.intake) as ActiveVoice['intake'],
			type: { voiceType, voiceTypeSpecific: activeVoice?.voiceTypeSpecific, voiceTypeOther: activeVoice?.voiceTypeOther },
		});
	});

	// The seam (`seam.ts`): one object, republished whenever the list, the active voice, or the next default name changes.
	$effect(() => {
		onSeamChange?.({
			voices: voices.store.voices.map((v) => ({ id: v.id, name: v.name, createdAt: v.createdAt })),
			activeId: voices.store.activeId,
			nextDefaultName: voices.nextDefaultName,
			select: voices.select,
			create: voices.create,
			duplicate: voices.duplicate,
			rename: voices.rename,
			remove: voices.remove,
			setOwn: voices.setOwn,
			setCharacteristic: voices.setCharacteristic
		});
	});

</script>

<section class="calibration-wizard" aria-label={T('calib.section.ariaLabel')}>
	<!-- The dedicated polite live region for roster announcements (Kimi
	     consensus, 2026-07-10). A single-purpose hidden region rather than
	     aria-live on the table itself: table semantics plus live region
	     semantics can double-announce or announce structural noise.
	     Rendered unconditionally so the region exists before its first
	     update, which some screen readers require to announce reliably. -->
	<div class="sr-only" role="status">{logAnnounce}</div>

	<div class="wizard-body" id="calibration-wizard-body">
	<!-- The switcher is in the VOICE pane at rest (`VoicePane.svelte`, by the seam). Here the voice's name is a plain label at the head of each screen; the summary's sheet carries it on its own line, so the label is not drawn there. -->
	{#if phase === 'opening'}
		{#if takeoverVisible}<VoiceOpening {language} onstart={takeTurn} />{/if}
	{:else if activeVoice && phase !== 'summary'}<p class="wizard-voice-name">{activeVoice.name}</p>{/if}

	{#if activeVoice}
		{#snippet onward()}
			{#if viaOpening && askTypeFirst}<VoiceTypeFirst value={voiceType} {language} onchange={(id) => voices.setOwn({ voiceType: id })} />{/if}
			<button type="button" class="wizard-primary" onclick={beginCapture}>{T('calib.common.continue')}</button>
		{/snippet}
		{#if phase === 'welcome'}
			<div class="wizard-phase">
				<h2 id="wizard-title">{T('calib.welcome.title')}</h2>
				<!-- Phase 0 onboarding copy, Dann's draft (2026-07-01), closing the
				     placeholder flagged in wizard spec v1 §5 / pacifier spec v11 §15. -->
				<p class="wizard-lede">
					<Italics text={ilyaItalic(T('calib.welcome.lede'))} />
				</p>
				<details class="wizard-expander">
					<summary>{T('calib.welcome.fryQuestion')}</summary>
					<p>
						<Italics text={ilyaItalic(T('calib.welcome.fryAnswer'))} />
					</p>
				</details>
				{#if askTypeFirst}<VoiceTypeFirst value={voiceType} {language} onchange={(id) => voices.setOwn({ voiceType: id })} />{/if}
				<button type="button" class="wizard-primary" onclick={beginReadiness}>{T('calib.welcome.beginButton')}</button>
			</div>
		{:else if phase === 'readiness' && circleOn() && fry.step !== 'before'}
			<div class="wizard-phase" aria-live="polite"><TestFryStage {fry} {language} {reducedMotion} seven={viaOpening} {onward} /></div>
		{:else if phase === 'readiness'}
			<div class="wizard-phase" aria-live="polite">
				<h2 id="wizard-title">{T(viaOpening && fry.step === 'done' ? 'opening.seven' : 'calib.readiness.title')}</h2>
				{#if fry.step === 'before'}
					<!-- What is coming, before anything runs (sheet lines 9 and 10, RATIFIED by Dann 2026-11-16). Nothing listens until Start. -->
					<p class="wizard-lede">{T('calib.readiness.intro')}</p> <MicBefore session={captureSession} {language} place="readiness" />
					<button type="button" class="wizard-primary" onclick={fry.start}>{T('calib.readiness.start')}</button>
				{:else if fry.running}
					<p class="wizard-lede">{fryCue}</p>
					<TakeLine parts={fryParts} current={fry.step} within={fry.line.within} holding={fry.step === 'quiet' && fry.line.waiting} label={T('calib.readiness.captureAria')} {reducedMotion} beats={fryBeats} />
				{:else if fry.step === 'no-mic'}
					<!-- No microphone: it states what happened, assigns no fault, and names the next action. The gate makes no claim about the room or the fry, and does not block. -->
					<p class="wizard-lede"><Italics text={ilyaItalic(T('calib.readiness.noMic'))} /></p>
					<button type="button" class="wizard-secondary" onclick={fry.start}>{T('calib.roster.tryAgain')}</button>
					{@render onward()}
				{:else if fry.step === 'refused'}
					<!-- No fry heard (sheet lines 13 and 14). Try again is quiet and first, Continue filled and last: the gate never blocks, and a strict verdict must not trap a singer in a loop (DESK DEFAULT). -->
					<p class="wizard-lede">{T('calib.readiness.noFry')}</p>
					<button type="button" class="wizard-secondary" onclick={fry.start}>{T('calib.roster.tryAgain')}</button>
					{@render onward()}
				{:else}
					<p class="wizard-lede">{T(viaOpening ? 'opening.sevenHow' : 'calib.readiness.complete')}</p>
					{#if fry.marginal}
						<p class="wizard-guidance">
							{T('calib.readiness.marginal')}
						</p>
					{/if}
					{@render onward()}
				{/if}
			</div>
		{:else if phase === 'capture'}
			<div class="wizard-phase">
				<!-- The room notice: raised by `beginCapture` when the room read lively, above the screen so it is seen. -->
				{#if toastVisible}
					<div class="wizard-toast" role="status">
						<p>
							<IlyaName text={T('calib.capture.toast')} />
						</p>
						<button
							type="button"
							class="wizard-toast-dismiss"
							onclick={() => (toastVisible = false)}
							aria-label={T('calib.capture.toastDismissAria')}>×</button
						>
					</div>
				{/if}
				{#key captureKey}<VowelCapture session={captureSession} {language} {voiceType} {profile} {startVowel} {chosen} told={viaOpening && fry.step === 'done'} cues={fry.cues}
					onCaptured={commitReading} onTake={voices.recordTake} onReturn={toSummary} onClearAll={confirmReset} onLeave={leaveIntake} savedComplete={isPersonal(activeVoice?.formants ?? {})} {visit} onVisitHooks={(h, was) => { if (h) visitHooks = h; else if (visitHooks === was) visitHooks = null; }} />{/key}
			</div>
			{:else if phase === 'summary'}
				<!-- YOUR VOWEL SPACE. The sheet is the whole summary: the chart, its one table, the legend, and the sources. Finish is filled and leads, with Print this sheet after it; the way back to the ten vowels and Start over are quiet (Dann 2026-09-10, "Filled Finish ... in that order"). -->
				<div class="wizard-phase">
					<VowelSpaceSheet {profile} {voiceType} {language} voiceName={activeVoice?.name} onLearnNote={onOpenLearnNote} {arrival}>
						{#snippet underChart()}{#if circleOn() && isPersonal(profile)}<RemainingVowels {profile} {language} onpick={recordOne} />{/if}{/snippet}
					</VowelSpaceSheet>
					<button type="button" class="wizard-primary" onclick={finish}>{T('calib.summary.finishButton')}</button>
					<button type="button" class="wizard-secondary" onclick={() => printVowelSheet({ profile, voiceType, language, voiceName: activeVoice?.name })}>{T('sheet.print')}</button>
					<button type="button" class="wizard-secondary" onclick={backToTen}>{T('calib.summary.backToTen')}</button>
					{#if confirmingReset}
						<div class="wizard-inline-banner">
							<p>{T('calib.summary.resetConfirm')}</p>
							<div class="wizard-hold-actions">
								<button type="button" onclick={confirmReset}>{T('calib.summary.startFreshButton')}</button>
								<button type="button" onclick={() => (confirmingReset = false)}>{T('calib.summary.keepProfileButton')}</button>
							</div>
						</div>
					{:else if hasAnyReadings(profile)}
						<button type="button" class="wizard-secondary" onclick={() => (confirmingReset = true)}>{T('calib.summary.startOverButton')}</button>
					{/if}
				</div>
		{/if}
	{/if}
	</div>
</section>

<style>
	.calibration-wizard {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-16);
		padding: 0;
	}

	/* Drawer-margin alignment (Dann, 2026-07-12): the wizard's structural
	   elements (phase container, roster, banners) span the panel's full
	   width, sharing the transcription panel's 1rem content edges, so the
	   two drawers read as one designed surface. Prose lines keep a
	   readable measure inside that width. */
	.wizard-phase {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-16);
		width: 100%;
		border-top: 2px solid var(--rose);
		padding-top: var(--space-16);
	}

	.wizard-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-16);
		width: 100%;
	}

	/* Drawer kinship (Dann, 2026-07-12): the wizard adopts Ilya's drawer
	   vocabulary — the phase heading renders in the section-label recipe
	   (sans smallcaps, 0.12em tracking, the tab's accent colour: sage on
	   Ilya, deeper rose here), and a 2px accent rule fences the
	   working area from the voice switcher, echoing the transcription
	   panel's fenced console. Headings stay h2 semantically. */
	.wizard-phase h2 {
		margin: 0;
		width: 100%;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		color: var(--rose-ink);
		font-weight: 600;
		text-align: left;
	}

	.wizard-lede,
	.wizard-guidance {
		margin: 0;
		max-width: 30rem;
		font-family: var(--font-ui);
		font-size: var(--text-3);
		line-height: 1.5;
		text-align: center;
		color: var(--ink-secondary);
	}

	.wizard-guidance {
		color: var(--prep-amber);
	}

	.wizard-expander {
		width: 100%;
		max-width: 26rem;
		font-family: var(--font-ui);
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.wizard-expander summary {
		cursor: pointer;
		color: var(--ink-secondary);
		font-weight: 600;
	}
	.wizard-expander p {
		margin: var(--space-8) 0 0;
		color: var(--ink-tertiary);
		line-height: 1.5;
	}

	.wizard-primary,
	.wizard-secondary {
		font-family: var(--font-ui);
		font-size: var(--text-3);
		font-weight: 600;
		border-radius: 999px;
		padding: var(--space-12) var(--space-24);
		cursor: pointer;
		border: 1px solid transparent;
	}
	/* The ritual's own actions are mid rose with dark text (Dann 2026-12-10, over deep rose
	   with white): `--rose` with `--ink-primary` is 5.63:1. */
	.wizard-primary {
		background: var(--rose);
		color: var(--ink-primary);
		transition: opacity 0.12s;
	}
	.wizard-primary:hover {
		opacity: 0.85;
	}
	.wizard-secondary {
		background: transparent;
		color: var(--ink-secondary);
		border-color: var(--stone-300);
	}
	.wizard-voice-name {
		margin: 0;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		font-weight: 600;
		color: var(--rose-ink);
	}
	.wizard-secondary:hover {
		border-color: var(--rose);
		color: var(--rose-ink);
	}

	/* THE TOUCH FLOOR, N.114b item 9. MEASURED at 43.5 px: `0.625rem` twice
	   plus a 0.9375rem line lands half a pixel short of the ruled 44, and the
	   ruling puts a third action in this column, so the shortfall is now three
	   targets rather than two. Coarse pointer only, twinned on
	   `StationHeader`'s `.station-disclosure` and `IntakePanel`'s row, so a
	   desk's geometry does not move. It reaches Finish as well, by half a
	   pixel. */
	@media (pointer: coarse) {
		.wizard-primary,
		.wizard-secondary {
			min-height: 44px;
		}
	}

	.wizard-inline-banner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-8);
		padding: var(--space-12) var(--space-16);
		border-radius: 12px;
		background: var(--drawer-bg);
		border: 1px solid var(--stone-300);
		width: 100%;
	}
	.wizard-inline-banner p {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-2);
		color: var(--ink-secondary);
		text-align: center;
	}
	.wizard-hold-actions {
		display: flex;
		gap: var(--space-8);
	}
	.wizard-hold-actions button {
		font-family: var(--font-ui);
		font-size: var(--text-2);
		font-weight: 600;
		padding: var(--space-8) var(--space-16);
		border-radius: 999px;
		border: 1px solid var(--stone-300);
		background: var(--control-surface);
		color: var(--ink-secondary);
		cursor: pointer;
	}
	.wizard-hold-actions button:hover {
		border-color: var(--rose);
		color: var(--rose-ink);
	}

	.wizard-toast {
		display: flex;
		align-items: center;
		gap: var(--space-12);
		padding: var(--space-12) var(--space-16);
		border-radius: 12px;
		background: var(--drawer-bg);
		border: 1px solid var(--prep-amber);
		max-width: 26rem;
	}
	.wizard-toast p {
		margin: 0;
		font-family: var(--font-ui);
		font-size: var(--text-2);
		color: var(--ink-secondary);
		line-height: 1.4;
	}
	.wizard-toast-dismiss {
		background: none;
		border: none;
		color: var(--ink-tertiary);
		font-size: var(--text-3);
		line-height: 1;
		cursor: pointer;
		padding: var(--space-2) var(--space-8);
	}
</style>
