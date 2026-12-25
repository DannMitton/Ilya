<script lang="ts">
	/**
	 * The capture screens of VOICE: Welcome, the test fry, one vowel at a time, and the summary sheet. It also holds the saved voices, and publishes
	 * them to the pane at rest (`seam.ts`).
	 *
	 * What it decides is which screen shows and what is saved. The take is `VowelCapture.svelte`'s, the test fry's numbers are `engine/readiness.ts`'s, and
	 * storage is `profileStore.ts`'s. The one session is made here, so the microphone opens once for the fry and the vowels together.
	 */
	import { onMount, untrack } from 'svelte';
	import { spokenName } from '$lib/voice/vowel-names';
	// N.199: the capture screen and the sheet on the summary, for every singer.
	import { captureSessionFor } from '$lib/voice/chart/stub-switch';
	import VowelSpaceSheet from '$lib/voice/chart/VowelSpaceSheet.svelte';
	import { printVowelSheet } from '$lib/voice/chart/print-sheet';
	import VowelCapture from '$lib/voice/VowelCapture.svelte';
	import MicBefore from '$lib/voice/MicBefore.svelte';
	import { addTake, type TakeRecord } from '$lib/voice/takes';
	import { openTour, type Opening } from '$lib/voice/chart/opening';
	import { landingFor, requestRefused, type CharacteristicField, type VoiceRequest, type VoiceSeam } from '$lib/voice/seam';
	import TakeLine from '$lib/voice/TakeLine.svelte';
	import type { TakePart } from '$lib/voice/take-line';
	import { createVisit } from '$lib/voice/visit';
	import { fryView } from '$lib/voice/readiness-view';
	import { createReadinessLine } from '$lib/voice/readiness-line.svelte';
	import { READINESS_CLICKS } from '$lib/voice/count-in';
	import { t, type Language } from '$lib/i18n';
	import VoiceTypeFirst from '$lib/voice/VoiceTypeFirst.svelte'; import Italics from '$lib/components/Italics.svelte'; import { ilyaItalic } from '$lib/italics';
	import type { CaptureSession } from '$lib/voice/engine/session';
	import type { ReadinessResult } from '$lib/voice/engine/readiness';
	import type { IntakeAnswers, Pitch } from '@ilya/score-parser';
	import { anchorF1sFor, checkPlausibility, buildPlausibilityEvent } from '$lib/voice/engine/plausibility';
	import { voiceLogOn } from '$lib/voice/engine/voice-log';
	import { isPersonal } from '$lib/voice/engine/sung';
	import {
		loadStore,
		saveStore,
		duplicateVoice,
		freeVoiceName,
		voiceAfterDelete, newVoiceId,
		hasAnyReadings,
		assignToVoice, touchVoice,
		type VoiceTypeChoice,
		type ProfileStore,
		type StoredVoice,
		type ReadinessRecord
	} from '$lib/voice/profileStore';
	import type {
		Vowel,
		CalibratedFormant,
		VoiceCharacteristics
	} from '$lib/voice/engine/types';

	// "Describe your voice" and "What INSIGHTS shares, and how" are not phases: they are stations of the pane.
	type Phase = 'welcome' | 'readiness' | 'capture' | 'summary';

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
		 * nothing: every reading is saved when it is captured (`commitReading`), and
		 * `persist()` would move `calibratedAt`, the date INSIGHTS prints.
		 */
		onComplete?: (formants: Partial<Record<Vowel, CalibratedFormant>>) => void;
		/**
		 * Fires with the active voice's working profile and name whenever
		 * either changes, including the paths a per-capture callback
		 * cannot see: hydration on mount, voice switching,
		 * creation, duplication, deletion, rename, and Start over. This is
		 * the main pane's subscription — the Voice Profile envelope
		 * (MarkupPane.svelte, handover v30 §C.1) mirrors the
		 * workshop's readings through the page shell, so the gallery always
		 * shows the voice the drawer is working on, and its TitleHeader
		 * carries the voice's name (Dann's page-furniture ruling in review).
		 * The name is undefined only before first-launch naming.
		 */
		onActiveProfileChange?: (
			formants: Partial<Record<Vowel, CalibratedFormant>>,
			voiceName: string | undefined,
			characteristics: VoiceCharacteristics | undefined,
			/**
			 * The voice's `updatedAt`, ISO 8601. N.127 increment 1 prints it on
			 * Insights' identity line, which closes N.19: written five times,
			 * rendered nowhere (`memo-release-audit-b_r1_2026-08-24.md`).
			 * Additive, so the other readers of this callback are unchanged.
			 */
			updatedAt?: string,
			/** N.172: the voice's Insights intake answers. Additive, like `updatedAt`. */
			intake?: IntakeAnswers,
			/** Voice type slice A: the declared type, which Insights prints. Additive. */
			voiceType?: VoiceTypeChoice
		) => void;
		/**
		 * Opens the Learn module's sung-[o] note (anchor learn-u3-note-o).
		 * The sung-[o] précis ruling (Kimi 2026-07-11; copy Dann's, approved
		 * same day): ONE quiet tertiary ⓘ glyph on the [o] roster row is the
		 * whole affordance — the glyph is the affordance ceiling, there is
		 * no per-vowel framework (Dann gates each vowel individually, and
		 * only [o] is ruled), and it is hidden mid-wizard: the glyph renders
		 * on the summary surface only, never inside a capture ritual. The
		 * return path is the Markup page itself; the wizard rehydrates to the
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
		onActiveProfileChange,
		onOpenLearnNote,
		language,
		openRequest = null,
		onSeamChange,
		onLeave,
		takeoverVisible = true
	}: CalibrationWizardProps = $props();

	// N.22: dictionary lookup, following ScoreUploader.svelte and
	// MarkupPane.svelte's convention.
	const T = (key: string) => t(key, language);
	// Reactive, for names not yet created: a voice added while the page is in
	// French should be offered as "Voix 3".
	const DEFAULT_NAME_BASE = $derived(T('calib.defaultVoiceName'));
	// NOT reactive, deliberately. `loadStore` runs once at construction and the
	// name it falls back to is PERSISTED. A derived here would rename a voice
	// the singer has already saved whenever they switch language, which is
	// rewriting their own data underneath them.
	// svelte-ignore state_referenced_locally
	const INITIAL_NAME_BASE = t('calib.defaultVoiceName', language);

	// ── The voice store (Phase 2b v2, multiple named voices, 2026-07-11) ─────
	// One read at construction; a v1 single profile migrates transparently
	// to become the first named voice. All mutations flow through the
	// functions below and save the whole store, failure-silent.
	let store = $state<ProfileStore>(loadStore(`${INITIAL_NAME_BASE} 1`));
	let activeVoice = $derived(store.voices.find((v) => v.id === store.activeId));
	let opening = $state<Opening>({ start: 'i' }); // where the new capture screen opens, and any list it walks
	let voiceType = $derived(activeVoice?.voiceType); // Voice type slice A: the guard routes from the stored Tier 1 id.
	// The smallest unused sequential default, so deletions never cause
	// name collisions ("Voice 2" existing skips to "Voice 3").
	let nextDefaultName = $derived.by(() => {
		const names = new Set(store.voices.map((v) => v.name));
		let n = store.voices.length + 1;
		while (names.has(`${DEFAULT_NAME_BASE} ${n}`)) n += 1;
		return `${DEFAULT_NAME_BASE} ${n}`;
	});

	// ── The plausibility guard, wizard boundary (amendment LOCKED 2026-07-11) ─
	// One session id per wizard mount, so the console evidence (ruled schema)
	// can group a sitting's extractions for manual audit.
	const guardSessionId = newVoiceId();
	/**
	 * Runs the vowel-aware fR1 window check on a just-captured reading and returns a clone carrying the verdict
	 * as a description. It never changes the reading's status, which comes from its own evidence: the neighbourhood
	 * "never demotes" (Dann 2026-11-13, `docs/memory/PRODUCT.md`). `plausibility`
	 * stands beside it as information, and `confidence` is untouched. The guard sits at this boundary because the profile (the anchors) lives here. The structured console event is emitted for EVERY extraction while the log is on (`voice-log.ts`): the distance-to-edge
	 * distribution of honest readings is the evidence base for any future margin tightening.
	 */
	function withPlausibility(vowel: Vowel, formant: CalibratedFormant): CalibratedFormant {
		if (formant.source !== 'measured-user') return formant;
		const res = checkPlausibility(formant.f1, vowel, voiceType, anchorF1sFor(profile));
		const out: CalibratedFormant = { ...formant, plausibility: res.plausibility };
		// No re-prompt is ever shown now (2026-09-30, `outside.ts`); the field stays in the ruled schema.
		const rePromptShown = false;
		if (voiceLogOn()) console.info('[voice] plausibility', JSON.stringify(buildPlausibilityEvent(vowel, formant.f1, res, rePromptShown, guardSessionId, voiceType)));
		return out;
	}

	// Hydration: the active voice's readings become the working profile; a
	// voice with readings reopens at the summary (the workshop, per Kimi's
	// division of labour), a fresh one at Welcome. With no voices at all,
	// the switcher renders the first-launch naming and the phases wait.
	// svelte-ignore state_referenced_locally
	const initialFormants = activeVoice?.formants ?? {};
	let profile = $state<Partial<Record<Vowel, CalibratedFormant>>>({ ...initialFormants });
	let phase = $state<Phase>(hasAnyReadings(initialFormants) ? 'summary' : 'welcome');

	/* N.164: answer each new `openRequest` once. Refused only for a door asked for over the capture screen (`requestRefused`); a
	   refused request is dropped. A `record` request meets a fresh capture screen: `captureKey` remounts it on the vowel `openTour` names. */
	let answeredRequest = 0;
	let captureKey = $state(0);
	$effect(() => {
		const req = openRequest;
		if (!req || req.n === answeredRequest) return;
		answeredRequest = req.n;
		untrack(() => {
			if (requestRefused(phase, req)) return;
			if (req.phase === 'leave') { onLeave?.(); return; }
			const to = landingFor(req.phase, hasAnyReadings(profile));
			if (to === 'capture') { opening = openTour(profile); captureKey += 1; }
			resetFlow(to);
		});
	});

	// The voice type is asked before the first vowel only if the voice had none on arrival (Dann, 2026-09-30 12:44).
	let askTypeFirst = $state(false);
	$effect(() => { if (phase === 'welcome' && store.activeId) askTypeFirst = !untrack(() => voiceType); });

	function persistStore() {
		saveStore($state.snapshot(store) as ProfileStore);
	}

	// The six note pickers moved to `DescribeVoice.svelte`, which loads the notation font itself and writes through the seam.
	const CHARACTERISTIC_FIELDS: CharacteristicField[] = [
		'rangeLow',
		'rangeHigh',
		'tessituraLow',
		'tessituraHigh',
		'passaggioPrimary',
		'passaggioSecondary'
	];

	/**
	 * Write one characteristic into the active voice, saving on every
	 * change like the formant path. Source is 'manual' — typed entry. The
	 * template seam (Kimi's Q5): a fach-preset pre-fill is this same write
	 * with source 'declared-template', BLOCKED on §A.34's citation-grade
	 * values; no visible affordance renders until they arrive (a greyed
	 * control would advertise what cannot be delivered). Clearing the last
	 * field removes the object entirely, so a fully cleared phase reads as
	 * skipped and analyzeScore's per-dimension defaults apply cleanly.
	 */
	function setCharacteristic(field: CharacteristicField, p: Pitch | undefined) {
		const v = activeVoice;
		if (!v) return;
		const next: VoiceCharacteristics = {
			...(v.characteristics ?? { source: 'manual' }),
			source: 'manual'
		};
		if (p) next[field] = p;
		else delete next[field];
		v.characteristics = CHARACTERISTIC_FIELDS.some((f) => !!next[f]) ? next : undefined;
		touchVoice(v);
		persistStore();
	}

	/** N.172 and voice type slice A: the singer's own answers save on every change, like the characteristics. */
	function setOwn(patch: Parameters<typeof assignToVoice>[1]) {
		const v = activeVoice;
		if (v) { assignToVoice(v, patch); persistStore(); }
	}

	/** Write the working profile into the active voice and save (failure-silent). */
	function persist() {
		const v = activeVoice;
		if (!v) return;
		// LANE 162 (Dann 2026-12-16 05:16 UTC): an unfinished intake is not saved. Below seven core vowels the working profile stays in this visit
		// only, unless the voice already holds a complete profile (a re-take then replaces one reading of it) or the singer is clearing it.
		const working = $state.snapshot(profile) as Partial<Record<Vowel, CalibratedFormant>>;
		if (!isPersonal(working) && isPersonal(v.formants ?? {}) === false && Object.keys(working).length > 0) return;
		v.formants = $state.snapshot(profile) as Partial<Record<Vowel, CalibratedFormant>>;
		v.updatedAt = new Date().toISOString(); v.calibratedAt = hasAnyReadings(v.formants) ? v.updatedAt : undefined; // Start over leaves no readings, so no date
		persistStore();
	}

	// ── Voice management (consensus, 2026-07-11) ─────────────────────────────
	/** Interrupt everything transient and land on the given phase. */
	function resetFlow(to: Phase) {
		// A readiness run holds the microphone, so leaving the phase must
		// release it. A capture in flight is the capture screen's: it ends the
		// take when it unmounts (`ritual.destroy()`).
		if (phase === 'readiness') captureSession.cancel();
		readinessResult = undefined;
		readinessStep = 'before';
		clearReadinessTimers(0);
		clearAllTimers();
		confirmingReset = false;
		toastVisible = false;
		phase = to;
	}

	function createVoice(name: string) {
		const now = new Date().toISOString();
		addVoice({ id: newVoiceId(), name: freeVoiceName(name, store.voices), createdAt: now, updatedAt: now, formants: {} });
	}

	function addVoice(v: StoredVoice) {
		store.voices.push(v);
		store.activeId = v.id;
		profile = { ...v.formants };
		resetFlow(hasAnyReadings(profile) ? 'summary' : 'welcome');
		persistStore();
	}

	function duplicateActiveVoice(name: string) {
		// A duplicate serves Dann's cases 2 and 3: a style variant you re-take
		// a few vowels on, or a progress snapshot you leave alone.
		const v = activeVoice;
		if (v) addVoice(duplicateVoice($state.snapshot(v) as StoredVoice, freeVoiceName(name, store.voices), $state.snapshot(profile) as Partial<Record<Vowel, CalibratedFormant>>));
	}

	function selectVoice(id: string) {
		if (id === store.activeId) return;
		const v = store.voices.find((x) => x.id === id);
		if (!v) return;
		store.activeId = id;
		profile = { ...v.formants };
		resetFlow(hasAnyReadings(profile) ? 'summary' : 'welcome');
		persistStore();
	}

	function renameActiveVoice(name: string) {
		if (activeVoice) { activeVoice.name = freeVoiceName(name, store.voices, activeVoice.id); persistStore(); }
	}

	function deleteActiveVoice() {
		// Only reachable when more than one voice exists (the switcher hides
		// Delete when solo; Start over covers the solo case).
		if (store.voices.length <= 1) return;
		const idx = store.voices.findIndex((v) => v.id === store.activeId);
		if (idx === -1) return;
		store.voices.splice(idx, 1);
		const next = voiceAfterDelete(store.voices, idx);
		store.activeId = next.id;
		profile = { ...next.formants };
		resetFlow(hasAnyReadings(profile) ? 'summary' : 'welcome');
		persistStore();
	}

	// ── Phase 1, the test fry (Dann 2026-11-16 00:31 to 00:35) ─────────────────────────────────────────────────────
	// Before: what is coming, and Start. Nothing listens until Start. The run is `TakeLine` with three parts, Quiet, Breathe, Fry (weights 1, 2, 3),
	// driven from `readiness-line.svelte.ts`'s clock: the line owns none. Quiet has no fixed length: it lasts until the engine's `onQuiet` (on a first run that
	// includes the permission prompt): it fills toward 90 % and then `holds`. Breathe (`READINESS_PREP_MS`, 3.0 s, three clicks and three dots) and Fry (`READINESS_CAPTURE_MS`) are `readiness-line.svelte.ts`'s clock, which `engine/readiness.ts`
	// and the engine read too. The verdict is `readiness-view.ts`: accepted only when the fry was heard AND the detector accepted it; a refusal offers
	// Try again and Continue, and the gate never blocks. 'unmeasured' is now only "no microphone".
	let readinessStep = $state<'before' | 'quiet' | 'breathe' | 'fry' | 'done' | 'unmeasured' | 'refused'>('before');
	/** The accepted run's result (the room toast and the marginal line read it). Never set for a refusal, so a rustle's room is not a finding. */
	let readinessResult = $state<ReadinessResult | undefined>(undefined);
	let fryMarginal = $state(false);
	/** The line's clock (`readiness-line.svelte.ts`): 0 to 1 within the current part, the dots on Breathe, the clicks. Never a measurement. */
	const fryLine = createReadinessLine();
	$effect(() => () => fryLine.destroy());
	let reducedMotion = $state(false);
	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const change = () => (reducedMotion = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});
	const fryRunning = $derived(readinessStep === 'quiet' || readinessStep === 'breathe' || readinessStep === 'fry');
	const fryParts = $derived<TakePart[]>([
		{ id: 'quiet', label: T('calib.readiness.partQuiet'), weight: 1 },
		{ id: 'breathe', label: T('capture.part.breathe'), weight: 2 },
		{ id: 'fry', label: T('capture.part.fry'), weight: 3 }
	]);
	const fryCue = $derived(readinessStep === 'quiet' ? T('calib.readiness.quiet') : readinessStep === 'breathe' ? T('calib.readiness.countIn') : T('calib.readiness.captureLede'));
	const fryBeats = $derived(readinessStep === 'breathe' ? { part: 'breathe', count: READINESS_CLICKS, lit: fryLine.beatsLit } : undefined);
	let snrMarginal = $derived(readinessResult?.room.lively ?? false);

	const clearReadinessTimers = (at?: number) => fryLine.stop(at);
	/** Back to the "before" screen with nothing kept: the takeover left, the page hidden, or the voice changed during a run. */
	function fryToBefore() {
		if (!fryRunning) return;
		captureSession.cancel();
		clearReadinessTimers(0);
		readinessStep = 'before';
	}
	$effect(() => { if (!takeoverVisible) untrack(fryToBefore); });
	onMount(() => {
		const hide = () => { if (document.visibilityState === 'hidden') fryToBefore(); };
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
		wanted: () => takeoverVisible && ((phase === 'readiness' && readinessStep !== 'before') || phase === 'capture')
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

	// The room-SNR toast (spec v1 §3): once per session, no modal, self-dismissing.
	let toastVisible = $state(false);
	let toastShown = false;

	let timers: ReturnType<typeof setTimeout>[] = [];
	function after(ms: number, fn: () => void): ReturnType<typeof setTimeout> {
		// A fired timer prunes itself from the list (Kimi's review polish),
		// so repeated phase entries never accumulate stale ids.
		const t = setTimeout(() => {
			timers = timers.filter((x) => x !== t);
			fn();
		}, ms);
		timers.push(t);
		return t;
	}
	function clearAllTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	/**
	 * Write the readiness gate's finding into the active voice (item 1.4a,
	 * "recorded in the profile's provenance"). Failure-silent, like persist():
	 * a voice that cannot be found simply keeps no record, and an absent record
	 * means "we do not know what the room was like", never "the room was fine".
	 */
	function recordReadiness(record: ReadinessRecord) {
		const v = activeVoice;
		if (!v) return;
		v.readiness = record;
		touchVoice(v);
		persistStore();
	}

	// N.199 Step 5: a take's record, written as `recordReadiness` writes (not `persist()`, which moves the calibration date).
	function recordTake(rec: TakeRecord) {
		const v = activeVoice;
		if (v) { addTake(v, rec); persistStore(); }
	}

	// ── Phase 0 → 1 ────────────────────────────────────────────────────────
	/** Welcome's Begin: to the "before" screen. Nothing listens. */
	function beginReadiness() {
		phase = 'readiness';
		readinessStep = 'before';
		readinessResult = undefined;
		clearReadinessTimers(0);
	}
	function finishFry(run: Parameters<typeof fryView>[0]) {
		const v = fryView(run, new Date().toISOString());
		if (!v) return; // the singer leaving: nothing to say and nothing to record
		clearReadinessTimers(v.kind === 'accepted' ? 1 : undefined);
		recordReadiness(v.record);
		if (v.kind === 'no-mic') readinessStep = 'unmeasured';
		else if (v.kind === 'refused') readinessStep = 'refused';
		else { readinessResult = run.result; fryMarginal = v.marginal; readinessStep = 'done'; }
	}
	/** Start, and Try again: the tap is the gesture (`visit.resume()` opens the visit, or resumes a suspended context, inside it). SNR needs a quiet reference and a fry is not quiet, so Quiet comes first (wizard spec v1 §2 Phase 1). */
	function startFry() {
		readinessResult = undefined;
		fryMarginal = false;
		readinessStep = 'quiet';
		fryLine.quiet(); // inside the tap: the clicks' context, and Quiet's fill while Ilya listens to the room
		visit.resume();
		captureSession.startReadiness({
			onQuiet: () => {
				readinessStep = 'breathe'; // three clicks and three dots, then the fry on the fourth beat
				fryLine.countIn(() => { readinessStep = 'fry'; });
			},
			onComplete: (result) => finishFry({ result }),
			onError: (error) => finishFry({ error })
		});
	}

	// ── Phase 1 → 2 ────────────────────────────────────────────────────────
	function beginCapture() {
		opening = openTour(profile);
		phase = 'capture';
		if (snrMarginal) maybeShowToast();
	}

	function maybeShowToast() {
		if (toastShown) return;
		toastShown = true;
		toastVisible = true;
		after(5000, () => {
			toastVisible = false;
		});
	}
	function dismissToast() {
		toastVisible = false;
	}

	// ── A reading, from the capture screen ──────────────────────────────────
	// A reading into the profile (guard, [ɨ] pass, save, announcement): the capture screen's `onCaptured`.
	function commitReading(vowel: Vowel, formant: CalibratedFormant): CalibratedFormant {
		const checked = withPlausibility(vowel, formant);
		profile = { ...profile, [vowel]: checked };
		persist();
		// The announcement uses the post-pass reading, as the profile holds it
		// (the pass never changes a status, so it is the reading's own).
		const effective = profile[vowel] ?? checked;
		// The polite data delivery (Kimi, 2026-07-10): the number's first
		// availability to non-visual users. Speakable name, never the raw glyph
		// (§4.6 discipline).
		logAnnounce = `${T('calib.log.addedPrefix')} ${spokenName(vowel, language)}, ${Math.round(effective.f1)} ${T('calib.log.hertz')}, ${readingLabel(effective.reading)}.`;
		return effective;
	}

	/** The summary's way back to the ten vowels (sheet line 25): the next vowel Ilya's order has not got, or, with nothing recorded, Welcome. */
	function backToTen() {
		confirmingReset = false; // a Start over left half-answered must not wait for the singer's return
		const to = landingFor('record', hasAnyReadings(profile)); // the seam's rule, once
		if (to === 'capture') opening = openTour(profile);
		phase = to;
	}

	/** Leave the intake before the seventh core vowel. Nothing from this sitting is kept: the working profile returns to what is saved. */
	function leaveIntake() {
		const v = activeVoice;
		profile = (v?.formants ? structuredClone($state.snapshot(v.formants)) : {}) as Partial<Record<Vowel, CalibratedFormant>>;
		finish();
	}

	/** Finish closes the takeover and writes nothing: `persist()` would move `calibratedAt`, the date INSIGHTS prints. */
	function finish() {
		onComplete?.(profile);
	}

	// ── Start over: clears the active voice's readings, keeps its name ──────
	function confirmReset() {
		const v = activeVoice;
		if (v) delete v.takes; // Start over clears the take record with the readings
		profile = {};
		persist();
		resetFlow('welcome');
	}

	function readingLabel(reading: CalibratedFormant['reading'] | undefined): string {
		switch (reading) {
			case 'captured':
				return T('calib.roster.reading.captured');
			default:
				return '';
		}
	}

	// The envelope's mirror (see onActiveProfileChange above): $state.snapshot
	// reads the profile deeply, and activeVoice?.name is read here too, so
	// this effect re-runs on every path that can change a reading or the
	// title — per-vowel writes, whole-object reassignment on voice switch,
	// rename, and the Start over clear — and the main pane never goes stale.
	$effect(() => {
		onActiveProfileChange?.(
			$state.snapshot(profile) as Partial<Record<Vowel, CalibratedFormant>>,
			activeVoice?.name,
			// Reading activeVoice?.characteristics here tracks it, so the effect
			// re-runs when "Describe your voice" writes
			// and the main pane re-analyses. Snapshotted like the formants.
			$state.snapshot(activeVoice?.characteristics) as VoiceCharacteristics | undefined,
			// `updatedAt` is read so every write re-publishes; the value sent is the
			// readings' own date, `calibratedAt`, which Insights prints (desk, 2026-09-30).
			activeVoice?.updatedAt && (activeVoice.calibratedAt ?? (hasAnyReadings(activeVoice.formants) ? activeVoice.updatedAt : undefined)),
			$state.snapshot(activeVoice?.intake) as IntakeAnswers | undefined,
			{ voiceType, voiceTypeSpecific: activeVoice?.voiceTypeSpecific, voiceTypeOther: activeVoice?.voiceTypeOther }
		);
	});

	// The seam (`seam.ts`): one object, republished whenever the list, the active voice, or the next default name changes.
	$effect(() => {
		onSeamChange?.({
			voices: store.voices.map((v) => ({ id: v.id, name: v.name, createdAt: v.createdAt })),
			activeId: store.activeId,
			nextDefaultName,
			select: selectVoice,
			create: (n) => createVoice(n),
			duplicate: duplicateActiveVoice,
			rename: renameActiveVoice,
			remove: deleteActiveVoice,
			setOwn,
			setCharacteristic
		});
	});

	$effect(() => () => clearAllTimers());
</script>

<!--
	Vowel label: the IPA glyph followed by its informal name (Dann, 2026-07-01,
	e.g. "[i] cardinal-i"). The glyph is aria-hidden, matching the discipline
	behind the aria-label speakable-name fix shipped last night: a raw IPA
	glyph read aloud by a screen reader still collapses [ɪ]/[ɨ] onto "ee," so
	only the informal name is announced. Sighted users see both.
-->
{#snippet vowelTag(g: Vowel)}<span class="ipa-tag" aria-hidden="true">[{g}]</span
	>{spokenName(g, language)}{/snippet}

<section class="calibration-wizard" aria-label={T('calib.section.ariaLabel')}>
	<!-- The dedicated polite live region for roster announcements (Kimi
	     consensus, 2026-07-10). A single-purpose hidden region rather than
	     aria-live on the table itself: table semantics plus live region
	     semantics can double-announce or announce structural noise.
	     Rendered unconditionally so the region exists before its first
	     update, which some screen readers require to announce reliably. -->
	<div class="visually-hidden" role="status">{logAnnounce}</div>

	<div class="wizard-body" id="calibration-wizard-body">
	<!-- The switcher is in the VOICE pane at rest (`VoicePane.svelte`, by the seam). Here the voice's name is a plain label at the head of each screen; the summary's sheet carries it on its own line, so the label is not drawn there. -->
	{#if activeVoice && phase !== 'summary'}<p class="wizard-voice-name">{activeVoice.name}</p>{/if}

	{#if activeVoice}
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
				{#if askTypeFirst}<VoiceTypeFirst value={voiceType} {language} onchange={(id) => setOwn({ voiceType: id })} />{/if}
				<button type="button" class="wizard-primary" onclick={beginReadiness}>{T('calib.welcome.beginButton')}</button>
			</div>
		{:else if phase === 'readiness'}
			<div class="wizard-phase" aria-live="polite">
				<h2 id="wizard-title">{T('calib.readiness.title')}</h2>
				{#if readinessStep === 'before'}
					<!-- What is coming, before anything runs (sheet lines 9 and 10, RATIFIED by Dann 2026-11-16). Nothing listens until Start. -->
					<p class="wizard-lede">{T('calib.readiness.intro')}</p> <MicBefore session={captureSession} {language} place="readiness" />
					<button type="button" class="wizard-primary" onclick={startFry}>{T('calib.readiness.start')}</button>
				{:else if fryRunning}
					<p class="wizard-lede">{fryCue}</p>
					<TakeLine parts={fryParts} current={readinessStep} within={fryLine.within} holding={readinessStep === 'quiet' && fryLine.waiting} label={T('calib.readiness.captureAria')} {reducedMotion} beats={fryBeats} />
				{:else if readinessStep === 'unmeasured'}
					<!-- No microphone: it states what happened, assigns no fault, and names the next action. The gate makes no claim about the room or the fry, and does not block. -->
					<p class="wizard-lede">{T('calib.readiness.noMic')}</p>
					<button type="button" class="wizard-primary" onclick={beginCapture}>{T('calib.common.continue')}</button>
				{:else if readinessStep === 'refused'}
					<!-- No fry heard (sheet lines 13 and 14). Try again is quiet and first, Continue filled and last: the gate never blocks, and a strict verdict must not trap a singer in a loop (DESK DEFAULT). -->
					<p class="wizard-lede">{T('calib.readiness.noFry')}</p>
					<button type="button" class="wizard-secondary" onclick={startFry}>{T('calib.roster.tryAgain')}</button>
					<button type="button" class="wizard-primary" onclick={beginCapture}>{T('calib.common.continue')}</button>
				{:else}
					<p class="wizard-lede">{T('calib.readiness.complete')}</p>
					{#if fryMarginal}
						<p class="wizard-guidance">
							{T('calib.readiness.marginal')}
						</p>
					{/if}
					<button type="button" class="wizard-primary" onclick={beginCapture}>{T('calib.common.continue')}</button>
				{/if}
			</div>
		{:else if phase === 'capture'}
			<div class="wizard-phase">
				<!-- The room notice (N.199 Step 8, B2): raised by `beginCapture` when the room read lively, above the screen so it is seen. -->
				{#if toastVisible}
					<div class="wizard-toast" role="status">
						<p>
							{T('calib.capture.toast')}
						</p>
						<button
							type="button"
							class="wizard-toast-dismiss"
							onclick={dismissToast}
							aria-label={T('calib.capture.toastDismissAria')}>×</button
						>
					</div>
				{/if}
				{#key captureKey}<VowelCapture session={captureSession} {language} {voiceType} {profile} startVowel={opening.start} pass={opening.pass}
					onCaptured={commitReading} onTake={recordTake} onReturn={() => (phase = 'summary')} onClearAll={confirmReset} onLeave={leaveIntake} savedComplete={isPersonal(activeVoice?.formants ?? {})} {takeoverVisible} {visit} onVisitHooks={(h, was) => { if (h) visitHooks = h; else if (visitHooks === was) visitHooks = null; }} />{/key}
			</div>
			{:else if phase === 'summary'}
				<!-- YOUR VOWEL SPACE. The sheet is the whole summary: the notes (`SummaryNotes.svelte`: the far-off [ɨ]'s, the unstable readings', and the one on readings outside their ovals), then the chart, the one table with the roster's marks in it, the legend, and the sources. Finish is filled and leads, with Print this sheet after it (the wizard's own button, N.204 item 7); the way back to the ten vowels and Start over are quiet (Dann 2026-09-10, "Filled Finish ... in that order"). Finish writes nothing: every reading was saved when it was captured, so a singer who only looked must not re-date them. -->
				<div class="wizard-phase">
					<VowelSpaceSheet {profile} {voiceType} {language} voiceName={activeVoice?.name} onLearnNote={onOpenLearnNote} />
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
		gap: 1rem;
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
		gap: 0.875rem;
		width: 100%;
	}

	.wizard-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		width: 100%;
	}

	.ipa-tag {
		font-family: 'IPA Vowel Sans', sans-serif;
		opacity: 0.7;
		margin-right: 0.3em;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}

	/* Drawer kinship (Dann, 2026-07-12): the wizard adopts Ilya's drawer
	   vocabulary — the phase heading renders in the section-label recipe
	   (sans smallcaps, 0.12em tracking, the tab's accent colour: sage on
	   Ilya, deeper rose here), and a 2px accent rule fences the
	   working area from the voice switcher, echoing the transcription
	   panel's fenced console. Headings stay h2 semantically. */
	.wizard-phase {
		border-top: 2px solid var(--rose);
		padding-top: 0.875rem;
	}

	.wizard-phase h2 {
		margin: 0;
		width: 100%;
		font-family: var(--font-sans);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--rose-ink);
		font-weight: 600;
		text-align: left;
	}

	.wizard-lede,
	.wizard-guidance {
		margin: 0;
		max-width: 30rem;
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.9375rem;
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
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.875rem;
		color: var(--ink-secondary);
	}
	.wizard-expander summary {
		cursor: pointer;
		color: var(--ink-secondary);
		font-weight: 600;
	}
	.wizard-expander p {
		margin: 0.5rem 0 0;
		color: var(--ink-tertiary);
		line-height: 1.5;
	}

	.wizard-primary,
	.wizard-secondary {
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.9375rem;
		font-weight: 600;
		border-radius: 999px;
		padding: 0.625rem 1.5rem;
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
		font-size: 0.875rem;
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
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border-radius: 0.75rem;
		background: var(--drawer-bg);
		border: 1px solid var(--stone-300);
		width: 100%;
	}
	.wizard-inline-banner p {
		margin: 0;
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.875rem;
		color: var(--ink-secondary);
		text-align: center;
	}
	.wizard-hold-actions {
		display: flex;
		gap: 0.5rem;
	}
	.wizard-hold-actions button {
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.8125rem;
		font-weight: 600;
		padding: 0.375rem 0.875rem;
		border-radius: 999px;
		border: 1px solid var(--stone-300);
		background: #ffffff;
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
		gap: 0.75rem;
		padding: 0.625rem 0.875rem;
		border-radius: 0.75rem;
		background: var(--drawer-bg);
		border: 1px solid var(--prep-amber);
		max-width: 26rem;
	}
	.wizard-toast p {
		margin: 0;
		font-family: var(--font-ui, var(--font-sans));
		font-size: 0.8125rem;
		color: var(--ink-secondary);
		line-height: 1.4;
	}
	.wizard-toast-dismiss {
		background: none;
		border: none;
		color: var(--ink-tertiary);
		font-size: 1rem;
		line-height: 1;
		cursor: pointer;
		padding: 0.125rem 0.375rem;
	}
</style>
