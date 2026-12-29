/**
 * THE CAPTURE RITUAL. One vowel's take, from the Start tap to the reading: Breathe (2 s), Sing (4 s), Shape (2 s), Fry (the session's wait for steady fry, up to 10 s,
 * then the 3.0 s sweep), a breath (5 s), and Fry again; then a dwell on the new dot. The circle-back's take ends at its first Fry. It is written
 * against `CaptureSession` (`engine/session.ts`) and `count-in.ts`.
 *
 * WHAT IT HOLDS: the phase, the vowel, the take line's part and how far through it (`take`), the sweep's progress, and the cue. It holds no formant
 * map and emits no profile; the screen draws from the wizard's `profile`. It never calls `t`: the cue is a key and a vowel, and the screen words it.
 *
 * WHAT IS RULED HERE:
 *   - TIMING is `count-in.ts`'s. The line holds at the first quarter of Fry while the session waits for steady fry
 *     (the quarter fills over 1.0 s, the gate's window) and the cue stays; the sweep fills the other three quarters. Under reduced motion the line
 *     still advances, in coarser steps.
 *   - TWO FRYS A TAKE (Dann 2026-12-26 07:24 UTC). The singer sings the vowel once and frys it twice. Each fry is a session run of its own.
 *   - WHAT IS STORED: a take whose every fry is clear and inside an adult voice's resonances, which replaces any earlier one. Anything else is not stored.
 *   - CANCEL: Stop, Escape, and the visit's close call `cancel()`, which works in every phase up to the moment the reading is DELIVERED
 *     (`onCaptured` or `onRolledBack`). After that the take cannot be cancelled, so "Nothing is saved from it" stays true through the dwell.
 *   - A TAP ON A VOWEL is the screen's: it focuses and never records, so `begin()` is called only by Start, and during a take it returns false.
 *   - THE DWELL (DESK DEFAULT 2026-11-16, Dann's to strike): after a capture the screen rests 1.4 s on the new dot (`DWELL_MS`, held under reduced
 *     motion too: only the glide goes), or less if the singer taps a vowel (`endDwell()`).
 *   - EACH TAKE HAS AN ID. A callback from an earlier take, a late `CANCELLED` above all, is dropped.
 *   - THE TICKS (Dann 2026-12-02 20:35): one a second in every part but the fry, from the ritual's own context, made inside the Start tap.
 *
 * ONE CHOICE BEYOND THE BRIEF, from N.199: a cancelled take is reported through `onFailed` with the `CaptureError` code `CANCELLED`, once, whether
 * the singer cancelled or the session did, so the take record can note cancels without a fourth event. A real failure is any other code.
 */
import { GATE_WINDOW_MS, SWEEP_MS } from './engine/clock';
import { runCountIn, runRest, BREATHE_MS, REST_MS, SING_MS, SHAPE_MS, type CountInStep } from './count-in';
import type { FryCount, TakePartId } from './take-line';
import type { CaptureSession } from './engine/session';
import type { CaptureError } from './engine/errors';
import type { CalibratedFormant, Vowel } from './engine/types';
import { checkPlausibility } from './engine/plausibility';
import { createSoftTicks, TAKE_TICK_PEAK } from './soft-tick';

/**
 * OUTSIDE ANY ADULT VOICE (lane 162, A3). A core vowel Bozeman charts whose fR1 falls outside the union of every voice type's band, margins applied
 * (`checkPlausibility` with no type). The bands are as they stand (`plausibility.ts`). [a] and the hard vowels have no band of their own, so they are
 * never set aside here: the flag on a singer's own centre is deferred until counted (Dann 05:05 UTC).
 */
function outsideAdultVoice(vowel: Vowel, f1: number): boolean {
	const r = checkPlausibility(f1, vowel, undefined);
	return r.anchorSource === 'bozeman' && r.plausibility === 'implausible';
}

/** The fixed sweep, which the line paces. */
export { SWEEP_MS };
/** How long the screen rests on the new dot before it is idle again and the focus moves on (DESK DEFAULT 2026-11-16, Dann's to strike). Held under reduced motion. */
const DWELL_MS = 1400;
/** How long the glide to the next vowel takes (about 800 ms; Dann 2026-11-15 19:16: "the chart's zoom toward the vowel ... for the switch to every vowel"). */
export const GLIDE_MS = 800;
/** The first quarter of Fry is the wait for steady fry; it fills over the gate's window (`engine/clock.ts`). */
const WAIT_QUARTER = 0.25;
export const WAIT_FILL_MS = GATE_WINDOW_MS;
/** The line's update step, and its coarser step under reduced motion (it still advances). */
const PROGRESS_STEP_MS = 50;
const PROGRESS_STEP_REDUCED_MS = 250;

/** `settling`: only in a paced take (`TakePace`). The last fry has ended, nothing is asked of the singer, and the reading waits.
 * `asking` (lane 117): the take's first Start of a visit, at a permission that is not `granted`, waits here on the browser's prompt before the count-in. */
export type RitualPhase = 'idle' | 'asking' | 'breathe' | 'sing' | 'shape' | 'listening' | 'sweep' | 'rest' | 'settling' | 'landing';

/** What the take line shows: the part the take is in, how far through it (0 to 1), and whether it is holding for steady fry. */
export interface TakeProgress {
	part: TakePartId;
	within: number;
	holding: boolean;
}

/**
 * What the screen should say: a key and the vowel it is about. Keys are the tree's (`capture.cue.breathe`, `pacifier.singFirst`, `pacifier.pause`,
 * `pacifier.beginPhonating`, `pacifier.nowSustain`, `pacifier.captured`, `pacifier.cancelled`, `pacifier.error.*`) and
 * `capture.unclear` and `capture.outsideAdult` (lane 162: a take that is not stored, "Try once more").
 */
export interface RitualCue {
	key: string;
	vowel: Vowel | null;
}

/** Another pace for the take's quiet parts (the breathing circle, `circle/circle-on.ts`). Absent: the breath is `REST_MS`, and the reading lands as the last fry ends. */
export interface TakePace {
	restMs: number;
	settleMs: number;
	dwellMs: number;
}

export interface CaptureRitualDeps {
	pace?: TakePace;
	session: CaptureSession;
	reducedMotion: () => boolean;
	/** The audio tick on each second before the fry (default true). */
	ticks?: boolean;
	/**
	 * THE MICROPHONE STEP (lane 117, brief r2 step 1): asked at each Start. True: the session's `prime()` asks for the microphone inside the
	 * tap, and the count-in begins only once the stream is open; a refusal ends the take with the session's error. False or absent: the
	 * take runs as it always has, and the session asks at the fry. The screen answers true when the permission is not `granted` and this
	 * visit has not asked yet.
	 */
	primeFirst?: () => boolean;
	/** The take's clear frys, in order. What reading they make is the screen's (`engine/combine.ts`). */
	onCaptured?: (vowel: Vowel, frys: readonly CalibratedFormant[]) => void;
	/** Lane 162: a take that is not stored (unclear, or outside any adult voice). Its frys, the refused one last, go to the take record only. */
	onRolledBack?: (vowel: Vowel, frys: readonly CalibratedFormant[]) => void;
	/** A take that ended without a reading: a real failure, or `{ code: 'CANCELLED' }`. */
	onFailed?: (vowel: Vowel, error: CaptureError) => void;
}

export interface CaptureRitual {
	readonly phase: RitualPhase;
	/** The vowel of the take in progress or landing; null when idle. */
	readonly vowel: Vowel | null;
	/** The sweep's progress, 0 to 1; 0 outside the sweep and the landing. */
	readonly progress: number;
	/** The take line's state; null when idle. */
	readonly take: TakeProgress | null;
	readonly cue: RitualCue;
	/** Whether a take is in progress and can still be cancelled (every phase before the reading is delivered). */
	readonly cancellable: boolean;
	/** How many frys the take in progress holds. */
	readonly frys: FryCount;
	/** Starts a take of two frys, or of one for the circle-back. False, and nothing happens, when a take is already in progress. */
	begin(vowel: Vowel, frys?: FryCount): boolean;
	/** Ends the take in progress. False, and nothing happens, when there is none or its reading is already delivered. */
	cancel(): boolean;
	/** Ends the landing (the dwell on the new dot) at once. False, and nothing happens, in any other phase. The reading is already delivered and kept. */
	endDwell(): boolean;
	/** Closes the tick's audio context without tearing the ritual down (the visit helper's close, Step 1). A later `begin()` makes a new one. */
	closeTicks(): void;
	/** Tears down: timers, the session, the audio context. Fires no event. */
	destroy(): void;
}

const ERROR_KEY: Record<string, string> = {
	MIC_PERMISSION_DENIED: 'pacifier.error.micPermission',
	MIC_NOT_FOUND: 'pacifier.error.micNotFound',
	NO_AUDIO_INPUT: 'pacifier.error.noAudio',
	SAMPLE_TOO_SHORT: 'pacifier.error.tooShort'
};
/** The cue for a failed take (the wheel's `errorCaption`): the code's own words, or the default. */
export const errorCueKey = (code: string): string => ERROR_KEY[code] ?? 'pacifier.error.default';

const PART_MS: Record<'breathe' | 'sing' | 'shape', number> = { breathe: BREATHE_MS, sing: SING_MS, shape: SHAPE_MS };

export function createCaptureRitual(deps: CaptureRitualDeps): CaptureRitual {
	let phase = $state<RitualPhase>('idle');
	let vowel = $state<Vowel | null>(null);
	let progress = $state(0);
	let take = $state<TakeProgress | null>(null);
	let cue = $state<RitualCue>({ key: '', vowel: null });

	let takeId = 0;
	let timers: ReturnType<typeof setTimeout>[] = [];
	let stepTimer: ReturnType<typeof setInterval> | null = null;
	let sessionStarted = false;
	let clockDone = false;
	let pending: CalibratedFormant | null = null;
	let partStartedAt = 0;
	let fryStartedAt = 0;
	let sweepStartedAt = 0;
	let destroyed = false;
	/** How many frys this take holds, and the clear ones so far. */
	let wanted = $state<FryCount>(2);
	let frys: CalibratedFormant[] = [];
	const restMs = deps.pace?.restMs ?? REST_MS;
	const fryPart = (): TakePartId => (frys.length === 0 ? 'fry' : 'fry2');

	const after = (ms: number, fn: () => void) => {
		timers.push(setTimeout(fn, ms));
	};
	const stopTicker = () => {
		if (stepTimer !== null) clearInterval(stepTimer);
		stepTimer = null;
	};
	const clearTimers = () => {
		for (const t of timers) clearTimeout(t);
		timers = [];
		stopTicker();
	};
	const say = (key: string, v: Vowel | null) => {
		cue = { key, vowel: v };
	};

	/** The tick (`soft-tick.ts`): its own audio context, made and resumed inside the Start tap; optional, and a failure never blocks the take. */
	const ticks = createSoftTicks(() => deps.ticks !== false, TAKE_TICK_PEAK);

	/** Assigns the take line only when it changed: the hold at the first quarter of Fry, which can last 10 s, would otherwise rewrite an equal value 20 times a second. */
	function setTake(next: TakeProgress) {
		if (take && take.part === next.part && take.within === next.within && take.holding === next.holding) return;
		take = next;
	}
	/** The take line and the sweep's progress, from the clock. One timer runs from the tap to the delivery of the reading. */
	function update(id: number) {
		if (id !== takeId) return;
		const now = Date.now();
		if (phase === 'breathe' || phase === 'sing' || phase === 'shape') {
			setTake({ part: phase, within: Math.min(1, Math.max(0, (now - partStartedAt) / PART_MS[phase])), holding: false });
		} else if (phase === 'listening') {
			const within = Math.min(WAIT_QUARTER, ((now - fryStartedAt) / WAIT_FILL_MS) * WAIT_QUARTER);
			setTake({ part: fryPart(), within, holding: within >= WAIT_QUARTER });
		} else if (phase === 'sweep') {
			progress = Math.min(1, (now - sweepStartedAt) / SWEEP_MS);
			setTake({ part: fryPart(), within: WAIT_QUARTER + (1 - WAIT_QUARTER) * progress, holding: false });
		} else if (phase === 'rest') {
			setTake({ part: 'breathe2', within: Math.min(1, Math.max(0, (now - partStartedAt) / restMs)), holding: false });
		}
	}
	function startTicker(id: number) {
		stopTicker();
		stepTimer = setInterval(() => update(id), deps.reducedMotion() ? PROGRESS_STEP_REDUCED_MS : PROGRESS_STEP_MS);
	}

	function toIdle() {
		clearTimers();
		phase = 'idle';
		vowel = null;
		progress = 0;
		take = null;
		sessionStarted = false;
		clockDone = false;
		pending = null;
	}

	function begin(v: Vowel, count: FryCount = 2): boolean {
		if (destroyed || phase !== 'idle') return false;
		const id = ++takeId;
		ticks.prepare();
		vowel = v;
		wanted = count;
		frys = [];
		progress = 0;
		sessionStarted = false;
		clockDone = false;
		pending = null;
		if (deps.primeFirst?.()) {
			phase = 'asking';
			sessionStarted = true; // a cancel must reach the session's request
			deps.session.prime({
				onReady: () => {
					if (id !== takeId || phase !== 'asking') return;
					sessionStarted = false;
					countIn(id, v);
				},
				onError: (error) => {
					if (id !== takeId || phase !== 'asking') return; // a late CANCELLED from a cancelled request is dropped here
					fail(v, error);
				}
			});
			return true;
		}
		countIn(id, v);
		return true;
	}

	/** Breathe, Sing, Shape, then the fry: `count-in.ts`'s timing, from now. */
	function countIn(id: number, v: Vowel) {
		const enter = (p: 'breathe' | 'sing' | 'shape', key: string) => {
			phase = p;
			partStartedAt = Date.now();
			take = { part: p, within: 0, holding: false };
			say(key, v);
		};
		startTicker(id);
		runCountIn((step: CountInStep) => {
			if (id !== takeId) return;
			if (step === 'fry') return startListening(id, v);
			if (step === 'tick') {
				ticks.tick();
				return update(id); // the dot lights with its tick, under reduced motion too, where the line's own steps are coarser
			}
			if (step === 'breathe') return enter('breathe', 'capture.cue.breathe');
			if (step === 'sing') return enter('sing', 'pacifier.singFirst');
			enter('shape', 'pacifier.pause');
		}, after);
	}

	function startListening(id: number, v: Vowel) {
		const n = frys.length;
		/** This fry is still the one running: a callback from an earlier take or an earlier fry is dropped, a late `CANCELLED` above all. */
		const current = () => id === takeId && n === frys.length && (phase === 'listening' || phase === 'sweep');
		phase = 'listening';
		clockDone = false;
		pending = null;
		progress = 0;
		fryStartedAt = Date.now();
		take = { part: fryPart(), within: 0, holding: false };
		say('pacifier.beginPhonating', v);
		sessionStarted = true;
		deps.session.start(v, {
			onStableFry: () => {
				if (current()) startSweep(id);
			},
			onComplete: (formant) => {
				if (!current()) return;
				pending = formant;
				if (phase === 'listening') startSweep(id); // a session that never said its fry was stable still finishes the take
				maybeDeliver(id, v);
			},
			onError: (error) => {
				if (!current()) return;
				fail(v, error);
			}
		});
	}

	function startSweep(id: number) {
		if (phase !== 'listening') return;
		phase = 'sweep';
		say('pacifier.nowSustain', vowel);
		sweepStartedAt = Date.now();
		progress = 0;
		take = { part: fryPart(), within: WAIT_QUARTER, holding: false };
		// The line is a fixed 3.0 s clock that never stalls, independent of the engine's delivery time; delivery waits on both.
		after(SWEEP_MS, () => {
			if (id !== takeId || phase !== 'sweep') return;
			clockDone = true;
			progress = 1;
			take = { part: fryPart(), within: 1, holding: false };
			stopTicker();
			maybeDeliver(id, vowel!);
		});
	}

	function maybeDeliver(id: number, v: Vowel) {
		if (id !== takeId || !clockDone || pending === null) return;
		const fry = pending;
		pending = null;
		sessionStarted = false; // the session has completed this fry; there is nothing of it left to cancel
		const part = fryPart();
		frys = [...frys, fry];
		// A take is stored only when every fry in it is clear and inside the resonances of an adult voice (Dann 2026-12-16 05:05 UTC). At the first that is not, the take
		// ends and nothing is stored: "Try once more". The second fry is not asked for, since it could not save the take.
		const unstorable = fry.reading === 'provisional' ? 'capture.unclear' : outsideAdultVoice(v, fry.f1) ? 'capture.outsideAdult' : null;
		if (!unstorable && frys.length < wanted) return rest(id, v);
		if (deps.pace) {
			phase = 'settling'; // still cancellable: the reading is not delivered yet
			take = { part, within: 1, holding: false };
			say('', v);
			after(deps.pace.settleMs, () => id === takeId && land(id, v, part, unstorable));
			return;
		}
		land(id, v, part, unstorable);
	}

	/** The verdict, and the reading's delivery. */
	function land(id: number, v: Vowel, part: TakePartId, unstorable: string | null) {
		phase = 'landing';
		progress = 1;
		take = { part, within: 1, holding: false };
		if (unstorable) {
			say(unstorable, v);
			deps.onRolledBack?.(v, frys);
		} else {
			say('pacifier.captured', v);
			deps.onCaptured?.(v, frys);
		}
		// The dwell holds under reduced motion too: only the glide goes (the screen's).
		after(deps.pace?.dwellMs ?? DWELL_MS, () => id === takeId && toIdle());
	}

	/** The breath between the two frys. */
	function rest(id: number, v: Vowel) {
		phase = 'rest';
		progress = 0;
		partStartedAt = Date.now();
		take = { part: 'breathe2', within: 0, holding: false };
		say(deps.pace ? 'capture.cue.breathe' : 'capture.cue.rest', v); // a paced breath is too short to hold the whole sentence
		startTicker(id);
		runRest((step) => {
			if (id !== takeId) return;
			if (step === 'fry') return startListening(id, v);
			ticks.tick();
			update(id);
		}, after, restMs);
	}

	function fail(v: Vowel, error: CaptureError) {
		toIdle();
		if (error.code === 'CANCELLED') say('pacifier.cancelled', v);
		else say(errorCueKey(error.code), v);
		deps.onFailed?.(v, error);
	}

	function cancel(): boolean {
		if (destroyed || phase === 'idle' || phase === 'landing') return false;
		const v = vowel!;
		const hadSession = sessionStarted;
		takeId++; // anything the session says about this take from here on is dropped
		toIdle();
		if (hadSession) deps.session.cancel();
		say('pacifier.cancelled', v);
		deps.onFailed?.(v, { code: 'CANCELLED', message: 'The take was cancelled.' });
		return true;
	}

	function endDwell(): boolean {
		if (destroyed || phase !== 'landing') return false;
		toIdle();
		return true;
	}

	function destroy() {
		if (destroyed) return;
		destroyed = true;
		const hadSession = sessionStarted;
		takeId++;
		toIdle();
		if (hadSession) deps.session.cancel();
		ticks.close();
	}

	return {
		get phase() {
			return phase;
		},
		get vowel() {
			return vowel;
		},
		get progress() {
			return progress;
		},
		get take() {
			return take;
		},
		get frys() {
			return wanted;
		},
		get cue() {
			return cue;
		},
		get cancellable() {
			return phase !== 'idle' && phase !== 'landing';
		},
		begin,
		cancel,
		endDwell,
		closeTicks: () => ticks.close(),
		destroy
	};
}
