<!--
	THE CAPTURE SCREEN (N.199 Step 4b; reordered by N.203 lane 59 Step 4, Dann 2026-11-16 00:32). One vowel at a time, in this order: the head and its
	count; the vowel's row (the symbol in a circle, its spoken name, the drawing's credit and the two resonances, and the side view); the take line;
	the cue, alone; the first-time explanation until a take has begun; the ten buttons in Grayson's order; Start and the second button (and, at ten
	recorded, See your vowel space); the vowel space chart; then the hint, the sentence on the dots, the folded readings, the toggle that hides the chart
	and the numbers during a take, and the quiet way back to the summary. A tap on a vowel focuses it; Start records it. It is the capture phase
	for every singer (Step 8, Dann 2026-11-14 21:03); the wheel it replaced is deleted.

	WHAT IT OWNS: the selection, the idle notice, the Clear-all confirmation, the toggle. WHAT IT DOES NOT: the profile, which is the
	wizard's and arrives as `profile`; a captured reading goes back to the wizard through `onCaptured`, which runs the guard, persists,
	and returns the profile with the reading in it, so the dot lands from the same stored values the summary reads. The take itself
	is `capture-ritual.svelte.ts`. Capture shows no verdict: a dot is drawn wherever it falls, the summary asks about it.

	Width: 484 px in the Drawer on desktop, the phone's width on a phone. One component; the chart takes the width it is given. Everything from the
	VOICE header down to the Start row is in view without scrolling (measured in the Step 4 report); nothing is sticky now.
	Words: `i18n.ts`, English and French, ratified by Dann (`OPEN.md` section N.199); never invented here.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { t, tv, type Language } from '$lib/i18n';
	import type { CaptureSession } from './engine/session';
	import type { CalibratedFormant, Vowel } from './engine/types';
	import { VOWELS } from './engine/types';
	import { CORE_VOWELS, coreCount, isPersonal, isSung } from './engine/sung';
	import { createCaptureRitual, GLIDE_MS, type RitualCue, type TakeSample } from './capture-ritual.svelte';
	import TakeLine from './TakeLine.svelte';
	import { takeDots, takePartKey, takePartSpoken, TAKE_PART_IDS, TAKE_WEIGHTS } from './take-line';
	import { createVisit, leaveScreen, type Visit } from './visit';
	import MicBefore from './MicBefore.svelte';
	import { primeAtTap, type MicPermission } from './mic-permission';
	import { resetScrollAncestors } from './scroll-top';
	import { finishEarlyState, finishEarlyText, vowelList } from './chart/finish-early';
	import { spokenName } from './vowel-names';
	import FrSym from './FrSym.svelte';
	import VowelChart from './chart/VowelChart.svelte';
	import { buildChartModel } from './chart/model';
	import { readingListRows } from './chart/readings';
	import { nextVowel } from './chart/tour';
	import { zoomTarget, type View } from './chart/geometry';
	import { createViewMotion } from './chart/view-motion';
	import { creditLine } from './chart/drawings';
	import SagittalDrawing from './chart/SagittalDrawing.svelte';
	import { failedTake, readingTake, type TakeRecord, type TakeVisibility } from './takes';
	import {
		GLYPH_NUDGE, bracket, buttonLabel, buttonStates, cueText, firstTimeExplanation, hintText, hintsFor, idleCue, mainButton, staysAfterTake, stopLabel, tapEffect, clearTapEffect, focusFromDwell
	} from './chart/screen-logic';

	let {
		session,
		language,
		voiceType,
		profile,
		startVowel,
		pass,
		onCaptured,
		onTake,
		onReturn,
		onClearAll,
		onLeave,
		savedComplete = false,
		takeoverVisible = true,
		visit: sharedVisit = undefined,
		onVisitHooks
	}: {
		session: CaptureSession;
		language: Language;
		voiceType?: string;
		/** The wizard's stored, guarded readings. */
		profile: Partial<Record<Vowel, CalibratedFormant>>;
		/** The vowel the screen opens on. */
		startVowel: Vowel;
		/** A list to walk, then return to the summary (a re-take from the summary). Absent: Ilya's order. */
		pass?: Vowel[];
		onCaptured: (vowel: Vowel, formant: CalibratedFormant) => void;
		/** Every take's record, for the voice's take record (Step 5; written for every singer). */
		onTake?: (record: TakeRecord) => void;
		/** Leave for the summary. */
		onReturn: () => void;
		/** The second tap of Start over: the wizard clears this voice's readings. */
		onClearAll: () => void;
		/** Lane 162: leave the intake before the seventh core vowel. Nothing recorded this time is kept (A4d, A5). */
		onLeave?: () => void;
		/** Lane 162: the voice already has a complete profile saved, so leaving loses nothing. */
		savedComplete?: boolean;
		/** Whether the takeover this screen sits in is showing. The microphone is held open only while it is (`visit.ts`). */
		takeoverVisible?: boolean;
		/**
		 * N.203 lane 60 Step 4: the wizard's one visit, which spans the test fry and this screen, so the microphone is announced once on a first journey and a
		 * remount of this screen (`captureKey`) does not close and reopen it. When given, this screen creates no helper of its own, never syncs or destroys the
		 * shared one (the wizard does), and hands the wizard the two things only it can do: end a take, and close the tick context.
		 */
		visit?: Visit;
		/** Hands the wizard this screen's hooks (one object, for the screen's life), and on unmount passes the same object back with `null` so the wizard clears only its own: a remount mounts the new screen before the old one unmounts. */
		onVisitHooks?: (hooks: { endTake(): void; closeTicks(): void } | null, was?: { endTake(): void; closeTicks(): void }) => void;
	} = $props();

	// ── State ───────────────────────────────────────────────────────────────
	let selected = $state<Vowel>(untrack(() => startVowel));
	/** Where the selection moves when the landing is over: it does not change under the dot that is landing. */
	let pendingSelected = $state<Vowel | null>(null);
	let notice = $state<RitualCue | null>(null);
	let confirmingClear = $state(false);
	let hideWhileSinging = $state(false);
	/** The readings list, closed until the singer opens it. Not stored; it never opens by itself, and a take closes it while the chart is hidden. */
	let listOpen = $state(false);
	/** Whether a take has begun on this screen: the first-time explanation shows until one has. */
	let tookAny = $state(false);
	/** A pass ended with the last capture: return to the summary when the landing is over. */
	let returnWhenIdle = $state(false);
	let reducedMotion = $state(false);
	/** The microphone's permission, read by `MicBefore` (lane 117). Not `granted`, and this visit has not asked: Start asks inside the tap. */
	let micState = $state<MicPermission>('pending');
	/** LANE 162, THE INTAKE (Dann 2026-12-16 05:05, 05:41, 18:05 to 18:07 UTC). Takes not stored this visit, by vowel: two in a row bring the stuck panel. */
	let misses = $state<Partial<Record<Vowel, number>>>({});
	/** The core vowels skipped with "Come back to it later", in the order skipped. They return once the others are recorded (A4c). */
	let skipped = $state<Vowel[]>([]);
	/** The vowel whose two takes in a row were not stored, while its panel shows. */
	let stuck = $state<Vowel | null>(null);
	/** The skipped vowels have come back (A4c). */
	let skippedReturned = $state(false);
	/** The leave banner before the seventh core vowel (A5). */
	let leaving = $state(false);

	const sungSet = $derived(new Set(VOWELS.filter((v) => isSung(profile[v]))));
	const model = $derived(buildChartModel(profile, voiceType));
	const listRows = $derived(readingListRows(profile, model.placeholders, language));

	const ritual = createCaptureRitual({
		// The session is the wizard's for the life of this screen; it is read once.
		session: untrack(() => session),
		voiceType: () => voiceType,
		previous: (v) => profile[v],
		reducedMotion: () => reducedMotion,
		primeFirst: () => primeAtTap(micState, session.micRequested),
		onCaptured: (v, f, samples) => {
			recordSamples(v, samples);
			onCaptured(v, { ...f, visibility: takeVisible }); // the reading carries how it was taken
			misses = { ...misses, [v]: 0 };
			skipped = skipped.filter((x) => x !== v);
			stuck = null;
			keepNotice();
			advanceFrom(v);
		},
		// Lane 162: a take that is not stored (A2, A3). The screen stays on the vowel: "Try once more". Two in a row bring the stuck panel (A4a, A4b, A4d).
		onRolledBack: (v, samples) => {
			recordSamples(v, samples);
			keepNotice();
			const n = (misses[v] ?? 0) + 1;
			misses = { ...misses, [v]: n };
			if (n >= 2 && (CORE_VOWELS.includes(v) || isPersonal(profile))) stuck = v;
		},
		onFailed: (v, e) => {
			onTake?.(failedTake(takeContext(v), e));
			keepNotice();
		}
	});

	// The microphone is open once per visit to this screen: while it is mounted and the takeover is showing (Step 1).
	const shared = untrack(() => sharedVisit);
	const visit = shared ?? createVisit({
		session: untrack(() => session),
		endTake: () => ritual.cancel(),
		closeTicks: () => ritual.closeTicks(),
		wanted: () => takeoverVisible
	});
	const hooks = { endTake: () => ritual.cancel(), closeTicks: () => ritual.closeTicks() };
	if (shared) untrack(() => onVisitHooks?.(hooks));
	$effect(() => { if (!shared) visit.sync(); });

	/** The ritual has just set its cue for the take that ended: keep it on the screen if the singer needs to read it, else let the invitation take over. */
	function keepNotice() {
		notice = staysAfterTake(ritual.cue.key) ? ritual.cue : null;
	}

	/** After a take that ended with a reading: carry on from the vowel just sung, and wait. Nothing starts by itself. */
	function advanceFrom(v: Vowel) {
		const after = new Set<Vowel>([...sungSet, v, ...skipped]);
		let next = nextVowel(after, v, pass);
		// Lane 162 (A4c): once every other vowel the tour asks for is recorded, the skipped core vowels come back.
		const back = skipped.filter((x) => x !== v);
		if (back.length > 0 && (next === null || (CORE_VOWELS.every((c) => after.has(c)) && !CORE_VOWELS.includes(next)))) {
			next = back[0];
			skippedReturned = true;
		}
		if (next !== null) pendingSelected = next;
		else if (pass && !notice) returnWhenIdle = true; // a take that leaves a notice to read (a rollback, an uncertain reading) stays until the singer returns
		// all ten sung, no pass: the screen rests where it is
	}

	// ── The chart's view: it rests on the focused vowel and glides on every change of focus (N.203 Step 4) ────────
	/**
	 * The view that moves in on a vowel's zone, widened to hold the reading it has (a re-take) or is about to have. A vowel with no zone (lane 106,
	 * item 1a: no area is drawn on the union bands) has nothing to move in on, so the view rests on the full view, which holds every reading.
	 */
	const targetFor = (v: Vowel, extra?: CalibratedFormant) => {
		const zone = model.zones.find((z) => z.vowel === v);
		if (!zone) return model.full;
		const have = extra ?? profile[v];
		return zoomTarget(model.full, zone, have ? [{ f1: have.f1, f2: have.f2 }] : []);
	};
	/** The view rests wide, on all ten, after a tap clear of every dot (N.204 item 6). It is the view's own state: the focus (`selected`) does not change on that tap. */
	let wide = $state(false);
	let view = $state<View>(untrack(() => targetFor(startVowel)));
	const motion = createViewMotion(untrack(() => targetFor(startVowel)), (v) => (view = v));
	// The subject is the take's vowel while one runs or lands, else the focus. A change of subject, or of the reading it holds, aims the view at
	// it: a glide of about 800 ms, a jump under reduced motion, and none in hidden mode (the chart is not drawn). The dwell is the ritual's: the
	// chart rests on the new dot for its 1.4 s because the subject does not change until the dwell is over.
	$effect(() => {
		const target = wide && ritual.vowel === null ? model.full : targetFor(subject, profile[subject]);
		const ms = reducedMotion || hiding ? 0 : GLIDE_MS;
		untrack(() => motion.to(target, ms));
	});

	let root: HTMLElement;
	onMount(() => {
		// The takeover keeps the scroll position the summary had: a singer who tapped Continue low on a long summary would open this screen scrolled past its
		// head. It opens at the top, so the head and the Start row are in view (Step 4's criterion, after a first visit as well as on it).
		resetScrollAncestors(root.parentElement);
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;
		const change = () => (reducedMotion = mq.matches);
		mq.addEventListener('change', change);
		return () => {
			mq.removeEventListener('change', change);
			motion.stop();
			if (shared) { ritual.destroy(); ritual.closeTicks(); onVisitHooks?.(null, hooks); } // the wizard's visit outlives this screen
			else leaveScreen(visit, ritual); // the ritual ends silently, then the visit closes: no CANCELLED take record is written on the way out
		};
	});

	// The selection moves when the landing is over, and a pass that has run out returns to the summary then.
	$effect(() => {
		if (ritual.phase === 'idle' && pendingSelected !== null) {
			selected = pendingSelected;
			pendingSelected = null;
			wide = false;
		}
	})
	$effect(() => {
		if (returnWhenIdle && ritual.phase === 'idle') {
			returnWhenIdle = false;
			onReturn();
		}
	});

	// ── Derived presentation ───────────────────────────────────────────────
	const active = $derived(ritual.phase !== 'idle' && ritual.phase !== 'landing');
	const running = $derived(ritual.phase !== 'idle');
	const finished = $derived(sungSet.size === VOWELS.length);
	const hiding = $derived(hideWhileSinging && active);
	const personalNow = $derived(isPersonal(profile));
	// Lane 162 (A14): during intake the chart draws no hollow dot, yet every vowel she has not recorded still reads "not yet recorded" where the
	// chart has zones; once personal, a vowel with a hollow dot reads "synthetic value".
	const states = $derived(buttonStates(sungSet, !personalNow && model.zones.length > 0 ? undefined : new Set(model.placeholders.map((p) => p.vowel))));
	const cue = $derived(running && ritual.phase !== 'asking' ? cueText(ritual.cue, language) : cueText(notice ?? idleCue(selected, sungSet), language));
	const hint = $derived(hintText(hintsFor({ active, confirmingClear, selected, sung: sungSet, voiceType, zoned: new Set(model.zones.map((z) => z.vowel)) }), language));
	const main = $derived(mainButton(running, sungSet, selected, language));
	const showExplain = $derived(!tookAny && sungSet.size === 0);
	/** The vowel the chart and the readout are about: the take's, while one is running or landing; else the selection. */
	const subject = $derived(ritual.vowel ?? selected);
	const reading = $derived(profile[subject]);
	/** The readout shows at rest and in the landing, and not while a notice is being read: the cue then has the whole row (Step 7, the pause line on a phone). */
	const showReading = $derived((ritual.phase === 'idle' || ritual.phase === 'landing') && !!reading && !(ritual.phase === 'idle' && notice));
	const hz = $derived(t('calib.common.hz', language));
	const takeParts = $derived(TAKE_PART_IDS.map((id) => ({ id, label: ((key) => (key ? tv(key, language) : ''))(takePartKey(id)), weight: TAKE_WEIGHTS[id] })));
	const takeSpoken = $derived.by(() => {
		if (!ritual.take) return undefined;
		const { key, vars } = takePartSpoken(ritual.take.part);
		return tv(key, language, vars);
	});

	// ── Gestures ───────────────────────────────────────────────────────────
	/** What the singer could see from the tap to the reading: the toggle as it stood at the tap. */
	let takeVisible: TakeVisibility = 'zone';
	/** One record for each fry sample of a take that ran to its end. */
	const recordSamples = (vowel: Vowel, samples: readonly TakeSample[]) =>
		samples.forEach((s, i) => {
			const c = { ...takeContext(vowel), now: s.at, sample: i + 1 };
			onTake?.('error' in s ? failedTake(c, s.error) : readingTake(c, s.formant, !s.used));
		});
	const takeContext = (vowel: Vowel) => ({ vowel, voiceType, visible: takeVisible });
	function startTake(v: Vowel) {
		takeVisible = hideWhileSinging ? 'hidden' : 'zone';
		if (hideWhileSinging) listOpen = false; // the list follows the chart and the readout: out of sight from the tap to the landing
		notice = null;
		confirmingClear = false;
		tookAny = true;
		wide = false;
		visit.resume(); // the Start tap is a gesture: a context the system suspended between takes resumes here
		ritual.begin(v);
	}
	/** A tap focuses a vowel and never records (Dann 2026-11-15 19:23). During a take it does nothing; during the dwell on a new dot it ends the dwell at once (DESK DEFAULT). */
	function tapVowel(v: Vowel | null) {
		if (v === null) {
			if (clearTapEffect(ritual.phase) === 'widen') wide = true; // a tap clear of every dot: the focus stays, the view goes wide
			return;
		}
		const effect = tapEffect(ritual.phase);
		if (effect === 'ignore') return;
		wide = false; // a dot or a chip, including the vowel already selected, brings the view back in
		if (effect === 'endDwellAndFocus') {
			ritual.endDwell();
			// The dwell's queued moves go with it: the next vowel and, at the end of a re-take pass, the return to the summary.
			({ selected, pendingSelected, returnWhenIdle } = focusFromDwell(v));
			return;
		}
		selected = v;
	}
	function pressMain() {
		if (main.disabled) return;
		startTake(selected);
	}
	function pressStop() {
		if (active) {
			ritual.cancel();
			return;
		}
		if (running) return; // the landing: nothing to stop
		if (sungSet.size === 0) return;
		if (!confirmingClear) {
			confirmingClear = true;
			return;
		}
		confirmingClear = false;
		onClearAll();
	}
	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && ritual.cancellable) {
			e.preventDefault();
			ritual.cancel();
		}
	}
	// ── Lane 162: the stuck panel and the leave banner ─────────────────────
	/** Which words the stuck panel says: before seven a core vowel skips (A4a) or, already skipped, ends the sitting (A4d); after seven the synthetic or kept value stays (A4b). */
	const stuckKind = $derived.by(() => {
		if (stuck === null) return null;
		if (!isPersonal(profile)) return skipped.includes(stuck) || skippedReturned ? 'last' : 'core';
		return isSung(profile[stuck]) ? 'kept' : 'synthetic';
	});
	function skipStuck() {
		const v = stuck;
		if (v === null) return;
		skipped = [...skipped.filter((x) => x !== v), v];
		misses = { ...misses, [v]: 0 };
		stuck = null;
		notice = null;
		const next = nextVowel(new Set<Vowel>([...sungSet, ...skipped]), v, pass);
		if (next !== null) selected = next;
	}
	function tryStuckAgain() {
		if (stuck !== null) misses = { ...misses, [stuck]: 0 };
		stuck = null;
		notice = null;
	}
	function anotherDay() {
		const wasPersonal = isPersonal(profile);
		tryStuckAgain();
		if (wasPersonal) onReturn();
		else onLeave?.();
	}
	/** The way back before the seventh core vowel asks first, unless a complete profile is already saved (A5). */
	function requestReturn() {
		if (!isPersonal(profile) && !savedComplete && sungSet.size > 0) leaving = true;
		else onReturn();
	}
	const coreToGo = $derived(CORE_VOWELS.filter((c) => !isSung(profile[c])).length);

	/** The quiet control at the foot, from the fifth core vowel (`isPersonal`, `engine/sung.ts`) to the ninth recorded, at rest: what it offers and what it says (`chart/finish-early.ts`). */
	const finishWords = $derived.by(() => {
		const state = ritual.phase === 'idle' && isPersonal(profile) && !finished ? finishEarlyState(profile, voiceType) : null;
		return state ? finishEarlyText(state, language) : null;
	});
	const seeSpaceShown = $derived(ritual.phase === 'idle' && finished);
	const stopDisabled = $derived(!active && (running || sungSet.size === 0));
</script>

<svelte:window onkeydown={onKeydown} />

<div class="capture" bind:this={root}>
	<!-- The cue, spoken: the vowel by its name, never the bare glyph (§4.6). The eye reads the bracketed symbol below. -->
	<p class="visually-hidden" role="status" aria-live="polite">{cue.ear}</p>

	<header class="head">
		<h2>{tv('capture.title', language)}</h2>
		<p class="count">{personalNow ? tv('capture.count', language, { n: sungSet.size }) : tv('capture.count.core', language, { n: coreCount(profile) })}</p>
	</header>

	<!-- The vowel's row: the symbol, its name and credit and the two resonances, and the side view (N.203 Step 4, Dann 2026-11-16 00:32). -->
	<div class="glyph-row">
		<div class="glyph-circle" aria-hidden="true">
			<span class="glyph" style="transform: translate({GLYPH_NUDGE[selected][0]}em, {GLYPH_NUDGE[selected][1]}em)">{selected}</span>
		</div>
		<div class="glyph-words">
			<p class="vowel-name">{spokenName(selected, language)}</p>
			<p class="credit">{creditLine(selected, language)}</p>
			{#if showReading && reading && !hiding}
				<div class="readout" aria-hidden="true">
					<div class="readout-line"><FrSym n={1} /><span>{Math.round(reading.f1)} {hz}</span></div>
					<div class="readout-line">
						<FrSym n={2} />
						{#if typeof reading.f2 === 'number'}<span>{Math.round(reading.f2)} {hz}</span>{:else}<span class="try">{t('calib.roster.tryAgain', language)}</span>{/if}
					</div>
				</div>
			{/if}
		</div>
		<!-- The side view, in a squircle with a fixed frame: the ten drawings share one box, so the picture changes in place (Dann 2026-11-12, entry 41). -->
		<div class="squircle" role="img" aria-label={tv('capture.drawingAlt', language, { name: spokenName(selected, language) })}>
			<div class="squircle-frame"><SagittalDrawing {selected} /></div>
		</div>
	</div>

	<TakeLine
		parts={takeParts}
		current={ritual.take?.part ?? null}
		within={ritual.take?.within ?? 0}
		holding={ritual.take?.holding ?? false}
		label={tv('capture.bar', language)}
		{reducedMotion}
		dots={takeDots(ritual.take)}
		valueText={takeSpoken}
	/>
	<p class="cue" aria-hidden="true">{cue.eye}</p>
	{#if stuckKind}
		<div class="stuck" role="group">
			<p>{stuckKind === 'core' ? tv('capture.stuck.core', language) : tv(`capture.stuck.${stuckKind}`, language, { v: bracket(stuck!) })}</p>
			{#if stuckKind === 'core'}
				<button type="button" onclick={skipStuck}>{tv('capture.stuck.skip', language)}</button>
			{:else}
				<button type="button" onclick={tryStuckAgain}>{tv('capture.stuck.tryAgain', language)}</button>
				<button type="button" onclick={anotherDay}>{tv('capture.stuck.anotherDay', language)}</button>
			{/if}
		</div>
	{:else if skippedReturned && skipped.length > 0 && ritual.phase === 'idle'}
		<p class="stuck-note">{skipped.length === 1 ? tv('capture.skipped.one', language, { v: bracket(skipped[0]) }) : tv('capture.skipped.many', language, { vowels: vowelList(skipped, language) })}</p>
	{/if}
	{#if leaving}
		<div class="stuck" role="group">
			<p>{tv('capture.leave.body', language, { n: coreToGo })}</p>
			<button type="button" onclick={() => (leaving = false)}>{tv('capture.leave.carryOn', language)}</button>
			<button type="button" onclick={() => { leaving = false; onLeave?.(); }}>{tv('capture.leave.leave', language)}</button>
		</div>
	{/if}
	{#if showExplain}
		<p class="explain-first">{firstTimeExplanation(selected, language)}</p>
	{/if}

	<div class="buttons" role="group" aria-label={tv('capture.vowels', language)}>
		{#each VOWELS as v (v)}
			{@const isSelected = v === selected}
			<button
				type="button"
				class="vowel-btn"
				class:sung={states[v] === 'sung'}
				class:placed={states[v] === 'placed'}
				class:selected={isSelected}
				aria-label={buttonLabel(v, states[v], isSelected, language, personalNow)}
				aria-pressed={isSelected}
				onclick={() => tapVowel(v)}
			>
				<span class="btn-glyph" style="transform: translate({GLYPH_NUDGE[v][0]}em, {GLYPH_NUDGE[v][1]}em)">{v}</span>
			</button>
		{/each}
	</div>

	<div class="actions">
		<button type="button" class="main" disabled={main.disabled} onclick={pressMain}>{main.label}</button>
		<button type="button" class="stop" disabled={stopDisabled} onclick={pressStop}>{stopLabel(active, confirmingClear, language)}</button>
	</div>
	<!-- Lane 117: before a visit's first request, what Start will bring (the browser's own prompt). Beside the Start row, so the row stays in view. -->
	<MicBefore {session} {language} place="capture" refresh={ritual.phase} bind:permission={micState} />
	{#if seeSpaceShown}
		<button type="button" class="see-space" onclick={onReturn}>{tv('capture.seeSpace', language)}</button>
	{/if}

	<!-- The vowel space chart, below the buttons (Dann 2026-11-16 00:32). -->
	<div class="chart-box">
		{#if hiding}
			<p class="hidden-note">{tv('capture.hidden', language)}</p>
		{:else}
			<VowelChart {model} {view} {language} active={running ? subject : null} onFocus={tapVowel} />
		{/if}
	</div>

	<p class="hint">{hint}</p>
	<p class="explain">{tv('capture.explain', language)}</p>

	<!-- The readings list (N.199 readings brief, Step 1): fR1 and fR2 for each of the ten vowels, folded. Closed by default so the chart stays the feature.
	     While the chart is hidden its closed line stays in place, invisible and inert, so the toggle below does not move. -->
	<details class="readings" class:away={hiding} inert={hiding} bind:open={listOpen}>
		<summary id="capture-readings-summary">{tv('sheet.readings', language)}</summary>
		<table aria-labelledby="capture-readings-summary">
			<thead>
				<tr>
					<th scope="col" class="c-vowel">{tv('sheet.col.vowel', language)}</th>
					<th scope="col"><FrSym n={1} /> <span class="col-unit">{tv('sheet.col.fr1', language)}</span></th>
					<th scope="col"><FrSym n={2} /> <span class="col-unit">{tv('sheet.col.fr2', language)}</span></th>
				</tr>
			</thead>
			<tbody>
				{#each listRows as r (r.vowel)}
					<tr class:placed-row={r.kind === 'placed'} data-row={r.vowel} data-kind={r.kind}>
						<th scope="row" class="c-vowel">
							<svg class="mark" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
								<circle cx="6" cy="6" r={r.kind === 'sung' ? 4.5 : 4} class={r.kind === 'sung' ? 'mark-sung' : 'mark-placed'} />
							</svg>
							<span class="row-sym" aria-hidden="true">{r.vowel}</span>
							<span class="visually-hidden">{buttonLabel(r.vowel, r.kind, false, language, personalNow)}</span>
						</th>
						<td><span class="num">{r.fR1.hzText} {hz}</span> <span class="note">{r.fR1.text}</span></td>
						<td>
							{#if r.fR2}
								<span class="num">{r.fR2.hzText} {hz}</span> <span class="note">{r.fR2.text}</span>
							{:else if r.kind === 'sung'}
								<span class="try">{t('calib.roster.tryAgain', language)}</span>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</details>

	<label class="hide-toggle">
		<!-- Fixed at the tap for the take's record (`takeVisible`), so the box is not live while a take runs (Step 6a). -->
		<input type="checkbox" bind:checked={hideWhileSinging} disabled={running} />
		<span>{tv('capture.hide', language)}</span>
	</label>

	{#if !personalNow && sungSet.size > 0 && ritual.phase === 'idle' && !leaving}
		<button type="button" class="return" onclick={requestReturn}>{tv('capture.leave.leave', language)}</button>
	{/if}
	{#if finishWords}
		<button type="button" class="return" onclick={onReturn}>{finishWords.link}</button>
		{#if finishWords.caption}<p class="finish-caption">{finishWords.caption}</p>{/if}
	{/if}
</div>

<style>
	/* Lane 162: the stuck panel and the leave banner, in the cue's quiet register. */
	.stuck {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.stuck p {
		flex-basis: 100%;
		margin: 0;
	}
	.stuck-note {
		margin: 0;
	}
	.capture {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		width: 100%;
		/* A largest width: the chart's own frame, 484 px (`chart/model.ts` `CHART_W`). In the desk Drawer the content is 484 px already (520 less 32 less
		   36), so the phone and the desk are unchanged; in the Drawer as a sheet (`max-width: 1399px`) the chart no longer fills the sheet and pushes the
		   ten buttons below the fold. Its parent centres it (`CalibrationWizard.svelte` `.wizard-phase`); the auto margins keep it centred where it does not. */
		max-width: 484px;
		margin-inline: auto;
		box-sizing: border-box;
		text-align: left;
		color: var(--ink-primary);
		font-family: var(--font-sans);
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
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		border-bottom: 2px solid var(--rose-jewel);
		padding-bottom: 0.4rem;
	}
	.head h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.375rem;
		font-weight: 600;
	}
	.count {
		margin: 0;
		font-size: 0.875rem;
		color: var(--ink-secondary);
	}
	.glyph-row {
		container-type: inline-size;
		display: flex;
		gap: 0.7rem;
		align-items: center;
		min-height: 4.5rem;
	}
	.glyph-circle {
		flex: none;
		width: min(6rem, 20cqw);
		height: min(6rem, 20cqw);
		box-sizing: border-box;
		border-radius: 50%;
		background: var(--rose-wash);
		border: 2px solid var(--rose-jewel);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'IPA Vowel Sans', 'Source Sans 3', sans-serif;
		font-size: min(3.25rem, 11cqw);
		line-height: 1;
	}
	.glyph {
		display: inline-block;
	}
	.glyph-words {
		flex: 1;
		min-width: 0;
	}
	.vowel-name {
		margin: 0 0 0.3rem;
		font-size: 0.9375rem;
		line-height: 1.35;
	}
	.credit {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.squircle {
		flex: none;
		position: relative;
		/* The side view takes the width the row allows: about 208 px in the desk Drawer and 154 px on a 390 px phone (plan r4 section 4.4's target 220 and 155). */
		width: min(13.75rem, 43cqw);
		aspect-ratio: 1;
		box-sizing: border-box;
		border-radius: 24%;
		background: #ffffff;
		border: 2px solid var(--rose-jewel);
		overflow: hidden;
	}
	.squircle-frame {
		position: absolute;
		inset: 6%;
	}

	.chart-box {
		position: relative;
		width: 100%;
		aspect-ratio: 484 / 280;
		background: var(--paper-light, #f5f1e8);
		border: 1.25px solid var(--ink-stave);
		box-sizing: border-box;
		overflow: hidden;
	}
	.chart-box :global(.vowel-chart) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.hidden-note {
		margin: 0;
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 1.5rem;
		font-size: 0.9375rem;
		color: var(--ink-secondary);
	}
	/* The cue sits alone in its row, two lines tall at the most: a longer notice (a rolled-back take, an error) grows the row by a line. */
	.cue {
		margin: 0;
		min-height: 2.5em;
		font-family: var(--font-serif);
		font-size: 1.1875rem;
		line-height: 1.25;
	}
	.readout {
		margin-top: 0.35rem;
		display: flex;
		flex-direction: column;
		gap: 1px;
		font-size: 0.9375rem;
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		color: var(--ink-primary);
	}
	.readout-line {
		display: flex;
		justify-content: space-between;
	}
	.try {
		font-weight: 400;
		color: var(--ink-secondary);
	}
	.explain-first {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.buttons {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.vowel-btn {
		min-height: 44px;
		height: 44px;
		padding: 0;
		border-radius: 22px;
		box-sizing: border-box;
		font-family: 'IPA Vowel Sans', 'Source Sans 3', sans-serif;
		font-size: 1.125rem;
		cursor: pointer;
		background: transparent;
		color: var(--ink-primary);
		border: 1.5px solid var(--rose-jewel);
	}
	/* MID ROSE, DARK TEXT, lane 128 (Dann 2026-12-10 01:44 UTC, chose it over deep rose with white): --rose with --ink-primary is 5.63:1. */
	.vowel-btn.sung {
		background: var(--rose);
		color: var(--ink-primary);
	}
	.vowel-btn.selected {
		border: 2.5px solid var(--ink-primary);
	}
	.vowel-btn.selected:not(.sung) {
		background: var(--rose-wash);
	}
	.vowel-btn:focus-visible,
	.main:focus-visible,
	.stop:focus-visible,
	.see-space:focus-visible,
	.return:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}
	.btn-glyph {
		display: inline-block;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
	}
	.main,
	.stop,
	.see-space,
	.return {
		min-height: 44px;
		border-radius: 22px;
		font: inherit;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
	}
	/* One line in both languages (Step 8c.2): the label never wraps, and the row wraps as a whole where the two do not fit (320 px). The padding keeps
	   the longest French label off the button's edge. */
	.main {
		flex: 2;
		white-space: nowrap;
		padding: 0 0.9rem;
		border: none;
		background: var(--rose);
		color: var(--ink-primary);
	}
	/* Disabled: a pale wash with quiet text, so it never reads as the mid-rose fill beside it (lane 128; was a lavender-grey literal). */
	.main:disabled {
		background: var(--rose-wash);
		color: var(--ink-tertiary);
		cursor: default;
	}
	.stop {
		flex: 1 0 auto;
		padding: 0 1rem;
		white-space: nowrap;
		border: 1.5px solid var(--rose-jewel);
		background: transparent;
		color: var(--rose-ink);
	}
	.stop:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.hint {
		margin: 0;
		min-height: 2.6rem;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.explain {
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
		color: var(--ink-tertiary);
	}
	.readings summary {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 44px;
		font-size: 0.9375rem;
		cursor: pointer;
		list-style: none;
	}
	.readings summary::-webkit-details-marker {
		display: none;
	}
	/* The marker is drawn here, not by the browser: a chevron that turns when the list is open. */
	.readings summary::before {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		margin: 0 0.25rem 0 0.4rem;
		border-right: 2px solid var(--rose-ink);
		border-bottom: 2px solid var(--rose-ink);
		transform: rotate(-45deg);
		transition: transform 0.12s ease;
	}
	.readings[open] summary::before {
		transform: rotate(45deg);
	}
	.readings summary:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: 2px;
	}
	/* Hidden mode: the closed line keeps its place and is not seen or reached; the toggle below it does not move. */
	.readings.away {
		visibility: hidden;
	}
	.readings table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
		margin-bottom: 0.4rem;
	}
	.readings th,
	.readings td {
		text-align: left;
		padding: 0.18rem 0.4rem 0.18rem 0;
		border-bottom: 1px solid var(--stone-300, #d6d3d1);
		font-weight: 400;
		white-space: nowrap;
	}
	.readings thead th {
		font-weight: 600;
		border-bottom: 1.5px solid var(--rose-jewel);
	}
	.col-unit {
		font-weight: 400;
		font-size: 0.6875rem;
		color: var(--ink-tertiary);
	}
	.c-vowel {
		width: 1%;
	}
	.mark {
		display: inline-block;
		vertical-align: middle;
		margin-right: 0.3rem;
	}
	.mark-sung {
		fill: var(--rose-jewel);
	}
	.mark-placed {
		fill: var(--paper-light, #f5f1e8);
		stroke: var(--rose-jewel);
		stroke-width: 1.5;
		stroke-dasharray: 2.5 2;
	}
	.row-sym {
		display: inline-block;
		min-width: 1.1em;
		font-family: 'IPA Vowel Sans', 'Source Sans 3', sans-serif;
		font-size: 1.05rem;
	}
	.num {
		font-weight: 600;
		color: var(--ink-primary);
	}
	.note {
		color: var(--ink-secondary);
		margin-left: 0.2em;
	}
	/* A vowel not yet sung is a placeholder: the tertiary grey, with the legend's hollow dot. */
	.placed-row .num,
	.placed-row .note,
	.placed-row .row-sym {
		color: var(--ink-tertiary);
		font-weight: 400;
	}
	.hide-toggle {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 44px;
		font-size: 0.9375rem;
		cursor: pointer;
	}
	.hide-toggle input {
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--rose-jewel);
	}
	.finish-caption {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.see-space {
		padding: 0 1.1rem;
		border: 1.5px solid var(--rose-jewel);
		background: transparent;
		color: var(--rose-ink);
	}
	.return {
		align-self: flex-start;
		padding: 0 1.1rem;
		border: none;
		background: transparent;
		color: var(--rose-ink);
		text-decoration: underline;
		font-weight: 400;
	}
	</style>
