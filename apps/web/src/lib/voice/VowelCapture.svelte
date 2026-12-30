<!--
	THE CAPTURE SCREEN (the order is Dann's, 2026-11-16 00:32). One vowel at a time, in this order: the head and its
	count; the vowel's row (the symbol in a circle, its spoken name, the drawing's credit and the two resonances, and the side view); the take line;
	the cue, alone; the first-time explanation at rest until a vowel is recorded; the ten buttons in Grayson's order; Start and the second button (and, at ten
	recorded, See your vowel space); the vowel space chart; then the hint, the sentence on the dots, the folded readings, the toggle that hides the chart
	and the numbers during a take, and the quiet way back to the summary. A tap on a vowel focuses it; Start records it.

	WHAT IT OWNS: the selection, the idle notice, the Clear-all confirmation, the toggle. WHAT IT DOES NOT: the profile, which is the
	wizard's and arrives as `profile`; a captured reading goes back to the wizard through `onCaptured`, which runs the guard, persists,
	and returns the profile with the reading in it, so the dot lands from the same stored values the summary reads. The take itself
	is `capture-ritual.svelte.ts`. Capture shows no verdict: a dot is drawn wherever it falls, the summary asks about it.

	Width: 484 px in the Drawer on desktop, the phone's width on a phone. One component; the chart takes the width it is given. Everything from the
	VOICE header down to the Start row is in view without scrolling.
	Words: `i18n.ts`, English and French, ratified by Dann (`OPEN.md` section N.199); never invented here.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import Italics from '$lib/components/Italics.svelte';
	import { t, tv, type Language } from '$lib/i18n';
	import { ilyaItalic } from '$lib/italics';
	import type { CaptureSession } from './engine/session';
	import type { CalibratedFormant, Vowel } from './engine/types';
	import { VOWELS } from './engine/types';
	import { CORE_VOWELS, coreCount, isPersonal, isSung } from './engine/sung';
	import { createCaptureRitual, GLIDE_MS, type RitualCue } from './capture-ritual.svelte';
	import TakeLine from './TakeLine.svelte';
	import { takeDots, takePartIds, takePartKey, TAKE_WEIGHTS, type FryCount } from './take-line';
	import { combineFrys } from './engine/combine';
	import type { Visit } from './visit';
	import CircleStage, { CIRCLE_PACE, circleOn, type Arrival, type CircleMode } from './circle/CircleStage.svelte'; import { createFryCues, type FryCues } from './circle/fry-cues.svelte';
	import MicBefore from './MicBefore.svelte';
	import { primeAtTap, type MicPermission } from './mic-permission';
	import { resetScrollAncestors } from './scroll-top';
	import { finishEarlyState, finishEarlyText, vowelList } from './finish-early';
	import { spokenName } from './vowel-names';
	import FrSym from './FrSym.svelte';
	import VowelChart from './chart/VowelChart.svelte';
	import { buildChartModel } from './chart/model';
	import { readingListRows } from './chart/readings';
	import { nextVowel, vowelAfter } from './tour';
	import { zoomTarget, type View } from './chart/geometry';
	import { createViewMotion } from './chart/view-motion';
	import { creditLine } from './chart/drawings';
	import SagittalDrawing from './chart/SagittalDrawing.svelte';
	import { failedTake, readingTake, type TakeRecord, type TakeVisibility } from './takes';
	import {
		GLYPH_NUDGE, askAgain, bracket, buttonLabel, buttonStates, cueText, firstTimeExplanation, hintText, hintsFor, mainButton, staysAfterTake, stopLabel, tapEffect, clearTapEffect, cueShown
	} from './chart/screen-logic';

	let {
		session,
		language,
		voiceType,
		profile,
		startVowel, chosen = false, told = false, cues = createFryCues(),
		onCaptured,
		onTake,
		onReturn,
		onClearAll,
		onLeave,
		savedComplete = false,
		visit,
		onVisitHooks
	}: {
		session: CaptureSession;
		language: Language;
		voiceType?: string;
		/** The wizard's stored, guarded readings. */
		profile: Partial<Record<Vowel, CalibratedFormant>>;
		/** The vowel the screen opens on. */
		startVowel: Vowel; /** The singer chose it, so the circle waits on it. */ chosen?: boolean; /** The screen before said "Seven vowels". */ told?: boolean; /** The visit's round of fry cues, begun in the test fry. */ cues?: FryCues;
		onCaptured: (vowel: Vowel, formant: CalibratedFormant) => void;
		/** Every take's record, for the voice's take record (Step 5; written for every singer). */
		onTake?: (record: TakeRecord) => void;
		/** Leave for the summary. */
		onReturn: (from?: Arrival) => void;
		/** The second tap of Start over: the wizard clears this voice's readings. */
		onClearAll: () => void;
		/** Leave the intake before the seventh core vowel. Nothing recorded this time is kept (A4d, A5). */
		onLeave?: () => void;
		/** The voice already has a complete profile saved, so leaving loses nothing. */
		savedComplete?: boolean;
		/**
		 * The wizard's one visit, which spans the test fry and this screen, so the microphone is announced once on a first journey and a
		 * remount of this screen (`captureKey`) does not close and reopen it. This screen never syncs or destroys it (the wizard does), and hands the
		 * wizard the two things only it can do: end a take, and close the tick context.
		 */
		visit: Visit;
		/** Hands the wizard this screen's hooks (one object, for the screen's life), and on unmount passes the same object back with `null` so the wizard clears only its own: a remount mounts the new screen before the old one unmounts. */
		onVisitHooks?: (hooks: { endTake(): void; closeTicks(): void } | null, was?: { endTake(): void; closeTicks(): void }) => void;
	} = $props();

	/** The breathing circle (`circle/`) draws this screen (`circle-on.ts`); what happens is still decided here. `picked`: the singer tapped a vowel, so the screen waits on it. `noFry`: the last take ended because no fry came. */
	const circle = circleOn();
	let picked = $state(untrack(() => chosen));
	let noFry = $state(false);

	// ── State ───────────────────────────────────────────────────────────────
	let selected = $state<Vowel>(untrack(() => startVowel));
	/** Where the selection moves when the landing is over: it does not change under the dot that is landing. */
	let pendingSelected = $state<Vowel | null>(null);
	let notice = $state<RitualCue | null>(null);
	let confirmingClear = $state(false);
	let hideWhileSinging = $state(false);
	/** The readings list, closed until the singer opens it. Not stored; it never opens by itself, and a take closes it while the chart is hidden. */
	let listOpen = $state(false);
	let reducedMotion = $state(false);
	/** The microphone's permission, read by `MicBefore`. Not `granted`, and this visit has not asked: Start asks inside the tap. */
	let micState = $state<MicPermission>('pending');
	/** LANE 162, THE INTAKE (Dann 2026-12-16 05:05, 05:41, 18:05 to 18:07 UTC). Takes not stored this visit, by vowel: two in a row bring the stuck panel. */
	let misses = $state<Partial<Record<Vowel, number>>>({});
	/** The core vowels skipped with "Come back to it later", in the order skipped. They return once the others are recorded (A4c). */
	let skipped = $state<Vowel[]>([]);
	/** The vowel whose two takes in a row were not stored, while its panel shows. */
	let stuck = $state<Vowel | null>(null);
	/** The skipped vowels have come back (A4c). */
	let skippedReturned = $state(false);
	/**
	 * THE CIRCLE-BACK (Dann 2026-12-26 07:24 UTC: "a circle-back as a resolution, not a third one right away"). The vowels whose two frys stood apart, in the order sung, each with
	 * its two frys. A third settles it. They are kept for this visit only: from one day to the next a voice moves by nearly as much as the limit itself, so on a later
	 * visit a re-take is a fresh pair.
	 */
	let apart = $state<{ vowel: Vowel; frys: readonly [CalibratedFormant, CalibratedFormant] }[]>([]);
	/** The vowels put off with "Come back to it later" in the circle-back. They stay marked as uncertain, and a tap on one asks again. */
	let putOff = $state<Vowel[]>([]);
	/** The session is at its end and the circle-back has begun. Before that, a tap on a vowel that stood apart re-takes it whole, as any re-take. */
	let settling = $state(false);
	/** The singer has asked to finish without the vowels left; the circle-back stands between them and the summary. */
	let ending = $state(false);
	/** The leave banner before the seventh core vowel (A5). */
	let leaving = $state(false);

	const sungSet = $derived(new Set(VOWELS.filter((v) => isSung(profile[v]))));
	const model = $derived(buildChartModel(profile, voiceType));
	const listRows = $derived(readingListRows(profile, model.placeholders, language));

	const ritual = createCaptureRitual({
		pace: circle ? CIRCLE_PACE : undefined,
		// The session is the wizard's for the life of this screen; it is read once.
		session: untrack(() => session),
		reducedMotion: () => reducedMotion,
		primeFirst: () => primeAtTap(micState, session.micRequested),
		onCaptured: (v, frys) => {
			recordFrys(v, frys);
			const pair = frys.length === 1 ? pairOf(v) : undefined;
			const reading = pair ? combineFrys(pair, frys[0]) : combineFrys([frys[0], frys[1]]);
			onCaptured(v, { ...reading, visibility: takeVisible }); // the reading carries how it was taken
			apart = apart.filter((x) => x.vowel !== v);
			putOff = putOff.filter((x) => x !== v);
			if (reading.uncertain && !pair) apart = [...apart, { vowel: v, frys: [frys[0], frys[1]] }];
			misses = { ...misses, [v]: 0 };
			skipped = skipped.filter((x) => x !== v);
			stuck = null;
			picked = false;
			keepNotice();
			if (reading.uncertain && pair) notice = { key: 'capture.stillApart', vowel: v };
			advanceFrom(v);
		},
		// A take that is not stored (A2, A3). The screen stays on the vowel: "Try once more". Two in a row bring the stuck panel (A4a, A4b, A4d).
		onRolledBack: (v, frys) => {
			recordFrys(v, frys, true);
			keepNotice();
			const n = (misses[v] ?? 0) + 1;
			misses = { ...misses, [v]: n };
			if (n >= 2 && (CORE_VOWELS.includes(v) || isPersonal(profile))) stuck = v;
		},
		onFailed: (v, e) => {
			onTake?.(failedTake(takeContext(v), e));
			noFry = 'cause' in e && (e.cause as { reason?: string } | undefined)?.reason === 'gate-timeout'; if (noFry) cues.miss();
			keepNotice();
		}
	});

	// What the wizard's visit asks of this screen when it closes (Back, or the page hidden).
	const hooks = { endTake: () => ritual.cancel(), closeTicks: () => ritual.closeTicks() };
	untrack(() => onVisitHooks?.(hooks));

	/** The two frys a third would settle, once the circle-back has begun. */
	const pairOf = (v: Vowel) => (settling ? apart.find((x) => x.vowel === v)?.frys : undefined);
	/** The vowels the circle-back still asks about. */
	const toSettle = $derived(apart.map((x) => x.vowel).filter((v) => !putOff.includes(v)));
	/** The last vowel to settle has landed, and the singer had asked to finish: on to the summary once the dot has been seen. */
	let leaveAfter = $state(false);

	/** The ritual has just set its cue for the take that ended: keep it on the screen if the singer needs to read it, else let the invitation take over. */
	function keepNotice() {
		notice = staysAfterTake(ritual.cue.key) ? ritual.cue : null;
	}

	/** The vowel after `last`, and what the move means: a skipped vowel is back, or the circle-back has begun. */
	function comesAfter(last: Vowel, done: Iterable<Vowel>): Vowel | null {
		const { vowel, why } = vowelAfter({ done, last, skipped, apart: toSettle, ending: ending || circle }); // the circle settles what stood apart right after the seventh, and asks for none of the last three
		if (why === 'skipped') skippedReturned = true;
		settling = why === 'apart';
		return vowel;
	}

	/** After a take that ended with a reading: carry on from the vowel just sung, and wait. Nothing starts by itself. */
	function advanceFrom(v: Vowel) {
		const next = comesAfter(v, [...sungSet, v]);
		if (next === null && ending && notice === null) leaveAfter = true;
		if (next !== null) pendingSelected = next; // with all ten sung, the screen rests where it is
	}

	// ── The chart's view: it rests on the focused vowel and glides on every change of focus (N.203 Step 4) ────────
	/**
	 * The view that moves in on a vowel's zone, widened to hold the reading it has (a re-take) or is about to have. A vowel with no zone (item 1a: no area is drawn on the union bands) has nothing to move in on, so the view rests on the full view, which holds every reading.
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
			// Silent, unlike `cancel()`: by now another voice may be active, and a CANCELLED take must not land in its record.
			ritual.destroy();
			onVisitHooks?.(null, hooks);
		};
	});

	// The selection moves when the landing is over.
	$effect(() => {
		if (ritual.phase === 'idle' && pendingSelected !== null) {
			selected = pendingSelected;
			pendingSelected = null;
			wide = false;
		}
		if (ritual.phase === 'idle' && leaveAfter) onReturn();
	});

	// ── Derived presentation ───────────────────────────────────────────────
	const active = $derived(ritual.phase !== 'idle' && ritual.phase !== 'landing');
	const running = $derived(ritual.phase !== 'idle');
	const finished = $derived(sungSet.size === VOWELS.length);
	const hiding = $derived(hideWhileSinging && active);
	const personalNow = $derived(isPersonal(profile));
	// During intake the chart draws no hollow dot, yet every vowel she has not recorded still reads "not yet recorded" where the
	// chart has zones; once personal, a vowel with a hollow dot reads "synthetic value".
	const states = $derived(buttonStates(sungSet, !personalNow && model.zones.length > 0 ? undefined : new Set(model.placeholders.map((p) => p.vowel))));
	const hint = $derived(hintText(hintsFor({ active, confirmingClear, selected, sung: sungSet, uncertain: profile[selected]?.uncertain, voiceType, zoned: new Set(model.zones.map((z) => z.vowel)) }), language));
	const main = $derived(mainButton(running, sungSet, selected, language));
	/** The explanation of a take, at rest until the first vowel is recorded: a take that ends with no reading brings it back, because that singer needs it most. */
	const showExplain = $derived(ritual.phase === 'idle' && sungSet.size === 0);
	/** The vowel the chart and the readout are about: the take's, while one is running or landing; else the selection. */
	const subject = $derived(ritual.vowel ?? selected);
	/** The readout: at rest and in the landing, and not while a notice is being read, when the cue has the whole row. */
	const reading = $derived(active || (ritual.phase === 'idle' && notice) ? undefined : profile[subject]);
	const hz = $derived(t('calib.common.hz', language));
	/** One fry for a vowel whose two are waiting on a third, else two. While a take runs, its own count. */
	const fryCount = $derived<FryCount>(ritual.phase !== 'idle' ? ritual.frys : pairOf(selected) ? 1 : 2);
	const takeParts = $derived(takePartIds(fryCount).map((id) => ({ id, label: tv(takePartKey(id), language), weight: TAKE_WEIGHTS[id] })));
	/** The circle-back's ask, about the vowel in the selection. */
	const asking = $derived(ritual.phase === 'idle' && !stuck && !leaving && settling && toSettle.includes(selected) ? askAgain(selected, language) : null);
	/** While Ilya asks for a third fry, "[a] is captured." would contradict it: only a notice about the last take takes the place of the question. */
	const cue = $derived(cueText(cueShown(ritual, notice, selected, sungSet), language));

	// ── Gestures ───────────────────────────────────────────────────────────
	/** What the singer could see from the tap to the reading: the toggle as it stood at the tap. */
	let takeVisible: TakeVisibility = 'zone';
	const takeContext = (vowel: Vowel) => ({ vowel, voiceType, visible: takeVisible });
	/** One record for each fry: 1 and 2 for a take's pair, 3 for the circle-back's. */
	const recordFrys = (vowel: Vowel, frys: readonly CalibratedFormant[], refused = false) =>
		frys.forEach((f, i) => onTake?.(readingTake({ ...takeContext(vowel), fry: ritual.frys === 1 ? 3 : i + 1 }, f, refused)));
	function startTake(v: Vowel) {
		takeVisible = hideWhileSinging ? 'hidden' : 'zone';
		if (hideWhileSinging) listOpen = false; // the list follows the chart and the readout: out of sight from the tap to the landing
		notice = null;
		noFry = false;
		confirmingClear = false;
		wide = false;
		visit.resume(); // the Start tap is a gesture: a context the system suspended between takes resumes here
		ritual.begin(v, pairOf(v) ? 1 : 2);
	}
	/** A tap on the chart, clear of every dot: the focus stays, and the view goes wide. */
	function tapClear() {
		if (clearTapEffect(ritual.phase) === 'widen') wide = true;
	}
	/** A tap focuses a vowel and never records (Dann 2026-11-15 19:23). During a take it does nothing; during the dwell on a new dot it ends the dwell at once (DESK DEFAULT). */
	function tapVowel(v: Vowel) {
		const effect = tapEffect(ritual.phase);
		if (effect === 'ignore') return;
		wide = false; // a dot or a chip, including the vowel already selected, brings the view back in
		if (effect === 'endDwellAndFocus') {
			ritual.endDwell();
			pendingSelected = null; // the vowel Ilya's order would have moved to goes with the dwell
			leaveAfter = false;
		}
		selected = v;
		picked = true;
		notice = null;
		noFry = false;
		putOff = putOff.filter((x) => x !== v); // a tap on a vowel put off comes back to it
		if (!toSettle.includes(v)) ending = false; // the singer is recording again, so nothing sends them to the summary
		if (!isSung(profile[v])) settling = false;
	}
	const circleMode = $derived<CircleMode>(asking ? 'again' : sungSet.size === 0 ? 'first' : personalNow && !picked && !stuck ? 'plenty' : 'ready');
	/** The circle's press: it starts a take, stops one, or, after a take that wasn't kept, starts the next at once. */
	function pressCircle() {
		if (active) return void ritual.cancel();
		ritual.endDwell();
		startTake(selected);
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
	// ── The stuck panel and the leave banner ─────────────────────
	/** Which words the stuck panel says: before seven a core vowel skips (A4a) or, already skipped, ends the sitting (A4d); after seven the synthetic or kept value stays (A4b). */
	const stuckKind = $derived.by(() => {
		if (stuck === null) return null;
		if (!isPersonal(profile)) return skipped.includes(stuck) || skippedReturned ? 'last' : 'core';
		return isSung(profile[stuck]) ? 'kept' : 'synthetic';
	});
	function skipStuck() {
		const v = stuck;
		if (v === null) return;
		if (!isSung(profile[v])) skipped = [...skipped.filter((x) => x !== v), v]; // a vowel already recorded keeps its reading, and need not come back
		misses = { ...misses, [v]: 0 };
		stuck = null;
		notice = null;
		const next = nextVowel(new Set<Vowel>([...sungSet, ...skipped]), v);
		if (next !== null) selected = next;
	}
	/** "Come back to it later", in the circle-back: the average stays, marked as uncertain, and the screen carries on. */
	function putOffThird() {
		putOff = [...putOff, selected];
		notice = null;
		const next = comesAfter(selected, sungSet);
		if (next !== null) selected = next;
		else if (ending) onReturn();
	}
	/** "Let Ilya synthesize the others" ends the recording, so the circle-back comes first. A second tap leaves, and what is unsettled stays marked. */
	function finishEarly() {
		if (ending || toSettle.length === 0) return onReturn();
		ending = true;
		settling = true;
		notice = null;
		confirmingClear = false;
		selected = toSettle[0];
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

	/** The quiet control at the foot, from the seventh core vowel (`isPersonal`, `engine/sung.ts`) to the ninth recorded, at rest: what it offers and what it says (`finish-early.ts`). */
	const finishWords = $derived.by(() => {
		const state = ritual.phase === 'idle' && isPersonal(profile) && !finished ? finishEarlyState(profile, voiceType) : null;
		return state ? finishEarlyText(state, language) : null;
	});
	const seeSpaceShown = $derived(ritual.phase === 'idle' && finished);
	const stopDisabled = $derived(!active && (running || sungSet.size === 0));
</script>

<svelte:window onkeydown={onKeydown} />

{#snippet panels()}
	{#if stuckKind}
		<div class="stuck" role="group">
			<p><Italics text={ilyaItalic(tv(`capture.stuck.${stuckKind}`, language, { v: bracket(stuck!) }))} /></p>
			{#if stuckKind === 'core'}
				<button type="button" onclick={skipStuck}>{tv('capture.stuck.skip', language)}</button>
			{:else}
				<button type="button" onclick={tryStuckAgain}>{tv('capture.stuck.tryAgain', language)}</button>
				<button type="button" onclick={anotherDay}>{tv('capture.stuck.anotherDay', language)}</button>
			{/if}
		</div>
	{:else if asking}
		<div class="stuck" role="group">
			{#if !notice && !circle}<p aria-hidden="true"><Italics text={ilyaItalic(asking.eye)} /></p>{/if}
			<button type="button" onclick={putOffThird}>{tv('capture.stuck.skip', language)}</button>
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
{/snippet}
<div class="capture" bind:this={root}>
	{#if circle}
		<CircleStage {language} {ritual} mode={circleMode} {selected} next={pendingSelected} {profile} {notice} {noFry} {cues} {reducedMotion} {told}
			label={(v) => buttonLabel(v, states[v], v === selected, language, personalNow, profile[v]?.uncertain)} onPress={pressCircle} onPick={tapVowel} onSeeSpace={onReturn}>
			<MicBefore {session} {language} place="capture" refresh={ritual.phase} bind:permission={micState} />
			{#if !running}{@render panels()}{/if}
		</CircleStage>
	{:else}
	<!-- The cue, spoken: the vowel by its name, never the bare glyph (§4.6). The eye reads the bracketed symbol below. -->
	<p class="sr-only" role="status" aria-live="polite">{asking && !notice ? asking.ear : cue.ear}</p>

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
			{#if reading}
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
	/>
	<!-- One line at a time: what became of the last take, or else the question. -->
	{#if !asking || notice}<p class="cue" aria-hidden="true"><Italics text={ilyaItalic(cue.eye)} /></p>{/if}
	{@render panels()}
	{#if showExplain}
		<p class="explain-first"><Italics text={ilyaItalic(firstTimeExplanation(selected, language))} /></p>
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
				aria-label={buttonLabel(v, states[v], isSelected, language, personalNow, profile[v]?.uncertain)}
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
	<!-- Before a visit's first request, what Start will bring (the browser's own prompt). Beside the Start row, so the row stays in view. -->
	<MicBefore {session} {language} place="capture" refresh={ritual.phase} bind:permission={micState} />
	{#if seeSpaceShown}
		<button type="button" class="see-space" onclick={() => onReturn()}>{tv('capture.seeSpace', language)}</button>
	{/if}

	<!-- The vowel space chart, below the buttons (Dann 2026-11-16 00:32). -->
	<div class="chart-box">
		{#if hiding}
			<p class="hidden-note">{tv('capture.hidden', language)}</p>
		{:else}
			<VowelChart {model} {view} {language} active={running ? subject : null} onFocus={tapVowel} onClear={tapClear} />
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
							<span class="sr-only">{buttonLabel(r.vowel, r.kind, false, language, personalNow, profile[r.vowel]?.uncertain)}</span>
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
		<button type="button" class="return" onclick={finishEarly}>{finishWords.link}</button>
		{#if finishWords.caption}<p class="finish-caption">{finishWords.caption}</p>{/if}
	{/if}
	{/if}
</div>
<style>
	/* The stuck panel and the leave banner, in the cue's quiet register. */
	.stuck {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
		align-items: center;
	}
	.stuck p {
		flex-basis: 100%;
		margin: 0;
	}
	.stuck button {
		min-height: 44px;
		border-radius: 999px;
		padding: 0 var(--space-16);
		border: 1.5px solid var(--rose-jewel);
		background: transparent;
		color: var(--rose-ink);
		font: inherit;
		font-size: var(--text-3);
		font-weight: 600;
		cursor: pointer;
	}
	.stuck button:focus-visible {
		outline: 2px solid var(--rose-jewel);
		outline-offset: 2px;
	}
	.stuck-note {
		margin: 0;
	}
	.capture {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		width: 100%;
		/* A largest width: the chart's own frame, 484 px (`chart/model.ts` `CHART_W`). In the desk Drawer the content is 484 px already (520 less 32 less
		   36), so the phone and the desk are unchanged; in the Drawer as a sheet (`max-width: 1023px`) the chart no longer fills the sheet and pushes the
		   ten buttons below the fold. Its parent centres it (`CalibrationWizard.svelte` `.wizard-phase`); the auto margins keep it centred where it does not. */
		max-width: 484px;
		margin-inline: auto;
		box-sizing: border-box;
		text-align: left;
		color: var(--ink-primary);
		font-family: var(--font-sans);
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		border-bottom: 2px solid var(--rose-jewel);
		padding-bottom: var(--space-8);
	}
	.head h2 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: var(--text-5);
		font-weight: 600;
	}
	.count {
		margin: 0;
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}
	.glyph-row {
		container-type: inline-size;
		display: flex;
		gap: var(--space-12);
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
		font-family: var(--font-ipa-label);
		font-size: min(3.25rem, 11cqw); /* type: the vowel fills its circle, and the circle is sized by its container */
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
		margin: 0 0 var(--space-4);
		font-size: var(--text-3);
		line-height: 1.35;
	}
	.credit {
		margin: 0;
		font-size: var(--text-2);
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
		border-radius: 24%; /* shape: a squircle in proportion, because the drawing is sized by its container */
		background: var(--control-surface);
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
		background: var(--paper-light);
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
		padding: var(--space-24);
		font-size: var(--text-3);
		color: var(--ink-secondary);
	}
	/* The cue sits alone in its row, two lines tall at the most: a longer notice (a rolled-back take, an error) grows the row by a line. */
	.cue {
		margin: 0;
		min-height: 2.5em;
		font-family: var(--font-serif);
		font-size: var(--text-4);
		line-height: 1.25;
	}
	.readout {
		margin-top: var(--space-4);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		font-size: var(--text-3);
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
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.buttons {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--space-8);
	}
	.vowel-btn {
		min-height: 44px;
		height: 44px;
		padding: 0;
		border-radius: 999px;
		box-sizing: border-box;
		font-family: var(--font-ipa-label);
		font-size: var(--text-4);
		cursor: pointer;
		background: transparent;
		color: var(--ink-primary);
		border: 1.5px solid var(--rose-jewel);
	}
	/* MID ROSE, DARK TEXT (Dann 2026-12-10 01:44 UTC, chose it over deep rose with white): --rose with --ink-primary is 5.63:1. */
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
		outline: 2px solid var(--rose-jewel);
		outline-offset: 2px;
	}
	.btn-glyph {
		display: inline-block;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
	}
	.main,
	.stop,
	.see-space,
	.return {
		min-height: 44px;
		border-radius: 999px;
		font: inherit;
		font-size: var(--text-3);
		font-weight: 600;
		cursor: pointer;
	}
	/* One line in both languages (Step 8c.2): the label never wraps, and the row wraps as a whole where the two do not fit (320 px). The padding keeps
	   the longest French label off the button's edge. */
	.main {
		flex: 2;
		white-space: nowrap;
		padding: 0 var(--space-16);
		border: none;
		background: var(--rose);
		color: var(--ink-primary);
	}
	/* Disabled: a pale wash with quiet text, so it never reads as the mid-rose fill beside it (was a lavender-grey literal). */
	.main:disabled {
		background: var(--rose-wash);
		color: var(--ink-tertiary);
		cursor: default;
	}
	.stop {
		flex: 1 0 auto;
		padding: 0 var(--space-16);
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
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.explain {
		margin: 0;
		font-size: var(--text-2);
		line-height: 1.35;
		color: var(--ink-tertiary);
	}
	.readings summary {
		display: flex;
		align-items: center;
		gap: var(--space-8);
		min-height: 44px;
		font-size: var(--text-3);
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
		margin: 0 var(--space-4) 0 var(--space-8);
		border-right: 2px solid var(--rose-ink);
		border-bottom: 2px solid var(--rose-ink);
		transform: rotate(-45deg);
		transition: transform 0.12s ease;
	}
	.readings[open] summary::before {
		transform: rotate(45deg);
	}
	.readings summary:focus-visible {
		outline: 2px solid var(--rose-jewel);
		outline-offset: 2px;
	}
	/* Hidden mode: the closed line keeps its place and is not seen or reached; the toggle below it does not move. */
	.readings.away {
		visibility: hidden;
	}
	.readings table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-2);
		font-variant-numeric: tabular-nums;
		margin-bottom: var(--space-8);
	}
	.readings th,
	.readings td {
		text-align: left;
		padding: var(--space-2) var(--space-8) var(--space-2) 0;
		border-bottom: 1px solid var(--stone-300);
		font-weight: 400;
		white-space: nowrap;
	}
	.readings thead th {
		font-weight: 600;
		border-bottom: 1.5px solid var(--rose-jewel);
	}
	.col-unit {
		font-weight: 400;
		font-size: var(--text-1);
		color: var(--ink-tertiary);
	}
	.c-vowel {
		width: 1%;
	}
	.mark {
		display: inline-block;
		vertical-align: middle;
		margin-right: var(--space-4);
	}
	.mark-sung {
		fill: var(--rose-jewel);
	}
	.mark-placed {
		fill: var(--paper-light);
		stroke: var(--rose-jewel);
		stroke-width: 1.5;
		stroke-dasharray: 2.5 2;
	}
	.row-sym {
		display: inline-block;
		min-width: 1.1em;
		font-family: var(--font-ipa-label);
		font-size: var(--text-3);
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
		gap: var(--space-8);
		min-height: 44px;
		font-size: var(--text-3);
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
		font-size: var(--text-2);
		line-height: 1.4;
		color: var(--ink-secondary);
	}
	.see-space {
		padding: 0 var(--space-16);
		border: 1.5px solid var(--rose-jewel);
		background: transparent;
		color: var(--rose-ink);
	}
	.return {
		align-self: flex-start;
		padding: 0 var(--space-16);
		border: none;
		background: transparent;
		color: var(--rose-ink);
		text-decoration: underline;
		font-weight: 400;
	}
	</style>
