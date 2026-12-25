/**
 * THE CAPTURE RITUAL, WRITTEN FRESH (N.199 Step 3), RESHAPED BY N.203 lane 59 Step 3. One vowel's take, from the Start tap to the reading, in
 * four named parts: Breathe (2 s), Sing (4 s), Shape (2 s), each with a tick a second, then Fry (no tick; the session's wait for steady fry, up to 10 s,
 * then the 3.0 s sweep), then two more fry samples, each after 2 s of silence in the same shape, then the reading and a dwell on the new dot. It is written against `CaptureSession` (`engine/session.ts`) and `count-in.ts`.
 *
 * WHAT IT HOLDS: the phase, the vowel, the take line's part and how far through it (`take`), the sweep's progress, and the cue. It holds no formant
 * map and emits no profile; the screen draws from the wizard's `profile`. It never calls `t`: the cue is a key and a vowel, and the screen words it.
 *
 * WHAT IS RULED HERE:
 *   - TIMING is `count-in.ts`'s: 2 s, 4 s, 2 s, then the fry. The line holds at the first quarter of Fry while the session waits for steady fry
 *     (the quarter fills over 1.0 s, the gate's window) and the cue stays; the sweep fills the other three quarters. Under reduced motion the line
 *     still advances, in coarser steps.
 *   - THREE FRY SAMPLES A TAKE (Dann 2026-12-16 05:07, 2026-12-25 04:37 UTC). She sings the vowel once; the fry follows three times. Each sample is a
 *     session run of its own. What is stored is the middle value of the clear ones (`engine/combine.ts`), and two clear samples are enough.
 *     ONE sample may be missed: the take goes on. At the second miss it ends at once, since two clear samples are out of reach. Where
 *     no fry is heard at the FIRST sample, the take ends with its own message, as before: she has not begun, and a second wait would only delay the news. A
 *     microphone failure ends it at any sample.
 *   - WHAT IS STORED (lane 162): a clear reading inside an adult voice's resonances, which replaces any earlier one, so a re-take is a whole new set of
 *     samples and never mixes with the old. Anything else is not stored.
 *   - CANCEL: Stop, Escape, and the visit's close call `cancel()`, which works in every phase up to the moment the reading is DELIVERED
 *     (`onCaptured` or `onRolledBack`). After that the take cannot be cancelled, so "Nothing is saved from it" stays true through the dwell.
 *   - A TAP ON A VOWEL is the screen's: it focuses and never records, so `begin()` is called only by Start, and during a take it returns false.
 *   - THE DWELL (DESK DEFAULT 2026-11-16, Dann's to strike): after a capture the screen rests 1.4 s on the new dot (`DWELL_MS`, held under reduced
 *     motion too: only the glide goes), or less if the singer taps a vowel (`endDwell()`).
 *   - EACH TAKE HAS AN ID. A callback from an earlier take, a late `CANCELLED` above all, is dropped.
 *   - THE TICKS (Dann 2026-12-02 20:35): one a second through Breathe, Sing, and Shape, eight in all, and none in the fry, from the ritual's own context, made inside the Start tap.
 *
 * ONE CHOICE BEYOND THE BRIEF, from N.199: a cancelled take is reported through `onFailed` with the `CaptureError` code `CANCELLED`, once, whether
 * the singer cancelled or the session did, so the take record can note cancels without a fourth event. A real failure is any other code.
 */
import { runCountIn, runRest, BREATHE_MS, SING_MS, SHAPE_MS, type CountInStep } from './count-in';
import { FRY_PARTS, REST_PARTS, type TakePartId } from './take-line';
import { combineSamples, CLEAR_SAMPLES_NEEDED, SAMPLES_PER_TAKE } from './engine/combine';
import type { CaptureSession } from './engine/session';
import { MIC_FAILURES, type CaptureError } from './engine/errors';
import type { CalibratedFormant, Vowel } from './engine/types';
import { checkPlausibility } from './engine/plausibility';
import { createSoftTicks, TAKE_TICK_PEAK } from './soft-tick';

/**
 * OUTSIDE ANY ADULT VOICE (lane 162, A3). A core vowel Bozeman charts whose fR1 falls outside the union of every voice type's band, margins applied
 * (`checkPlausibility` with no type). The bands are as they stand (`plausibility.ts`). [a] and the hard vowels have no band of their own, so they are
 * never set aside here: the flag on a singer's own centre is deferred until counted (Dann 05:05 UTC).
 */
export function outsideAdultVoice(vowel: Vowel, f1: number): boolean {
	const r = checkPlausibility(f1, vowel, undefined);
	return r.anchorSource === 'bozeman' && r.plausibility === 'implausible';
}

/** The fixed sweep, which the line paces (`engine/live.ts` `SWEEP_S`, 3.0 s). */
export const SWEEP_MS = 3000;
/** How long the screen rests on the new dot before it is idle again and the focus moves on (DESK DEFAULT 2026-11-16, Dann's to strike). Held under reduced motion. */
export const DWELL_MS = 1400;
/** How long the glide to the next vowel takes (about 800 ms; Dann 2026-11-15 19:16: "the chart's zoom toward the vowel ... for the switch to every vowel"). */
export const GLIDE_MS = 800;
/** The first quarter of Fry is the wait for steady fry; it fills over the gate's window (`engine/live.ts` `GATE_WINDOW_S`, 1.0 s). */
export const WAIT_QUARTER = 0.25;
export const WAIT_FILL_MS = 1000;
/** The line's update step, and its coarser step under reduced motion (it still advances). */
export const PROGRESS_STEP_MS = 50;
export const PROGRESS_STEP_REDUCED_MS = 250;

/** `asking` (lane 117): the take's first Start of a visit, at a permission that is not `granted`, waits here on the browser's prompt before the count-in. */
export type RitualPhase = 'idle' | 'asking' | 'breathe' | 'sing' | 'shape' | 'listening' | 'sweep' | 'rest' | 'landing';

/** One fry sample of a take, as it ended. `used`: a stored reading rests on it. */
export type TakeSample = { at: Date; formant: CalibratedFormant; used: boolean } | { at: Date; error: CaptureError };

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

export interface CaptureRitualDeps {
	session: CaptureSession;
	/** The declared voice type, read when the take starts. */
	voiceType: () => string | undefined;
	/** The wizard's GUARDED stored reading for a vowel. Unused since lane 162 (a clear take always replaces); kept for the screen's call. */
	previous: (vowel: Vowel) => CalibratedFormant | undefined;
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
	/** The take's one reading, the middle of its clear samples, and the samples themselves for the take record. */
	onCaptured?: (vowel: Vowel, formant: CalibratedFormant, samples: readonly TakeSample[]) => void;
	/** Lane 162: a take that is not stored (fewer than two clear samples). Its samples go to the take record only. */
	onRolledBack?: (vowel: Vowel, samples: readonly TakeSample[]) => void;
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
	/** Starts a take. False, and nothing happens, when a take is already in progress. */
	begin(vowel: Vowel): boolean;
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
	/** The take's samples so far, and which one is running (0 to 2). */
	let samples: TakeSample[] = [];
	let sample = 0;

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
	const prepareTicks = () => ticks.prepare();
	const closeTicks = () => ticks.close();
	const tick = () => ticks.tick();

	/** The take line and the sweep's progress, from the clock. One timer runs from the tap to the delivery of the reading. */
	/** Assigns the take line only when it changed: the hold at the first quarter of Fry, which can last 10 s, would otherwise rewrite an equal value 20 times a second. */
	function setTake(next: TakeProgress) {
		if (take && take.part === next.part && take.within === next.within && take.holding === next.holding) return;
		take = next;
	}
	function update(id: number) {
		if (id !== takeId) return;
		const now = Date.now();
		if (phase === 'breathe' || phase === 'sing' || phase === 'shape') {
			setTake({ part: phase, within: Math.min(1, Math.max(0, (now - partStartedAt) / PART_MS[phase])), holding: false });
		} else if (phase === 'listening') {
			const within = Math.min(WAIT_QUARTER, ((now - fryStartedAt) / WAIT_FILL_MS) * WAIT_QUARTER);
			setTake({ part: FRY_PARTS[sample], within, holding: within >= WAIT_QUARTER });
		} else if (phase === 'sweep') {
			progress = Math.min(1, (now - sweepStartedAt) / SWEEP_MS);
			setTake({ part: FRY_PARTS[sample], within: WAIT_QUARTER + (1 - WAIT_QUARTER) * progress, holding: false });
		} else if (phase === 'rest') {
			setTake({ part: REST_PARTS[sample], within: Math.min(1, Math.max(0, (now - partStartedAt) / SHAPE_MS)), holding: false });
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
		samples = [];
		sample = 0;
	}

	function begin(v: Vowel): boolean {
		if (destroyed || phase !== 'idle') return false;
		const id = ++takeId;
		prepareTicks();
		vowel = v;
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
				tick();
				return update(id); // the dot lights with its tick, under reduced motion too, where the line's own steps are coarser
			}
			if (step === 'breathe') return enter('breathe', 'capture.cue.breathe');
			if (step === 'sing') return enter('sing', 'pacifier.singFirst');
			enter('shape', 'pacifier.pause');
		}, after);
	}

	function startListening(id: number, v: Vowel) {
		const n = sample;
		/** This sample is still the one running: a callback from an earlier take or an earlier sample is dropped, a late `CANCELLED` above all. */
		const current = () => id === takeId && n === sample && (phase === 'listening' || phase === 'sweep');
		phase = 'listening';
		clockDone = false;
		pending = null;
		progress = 0;
		fryStartedAt = Date.now();
		take = { part: FRY_PARTS[n], within: 0, holding: false };
		say(n === 0 ? 'pacifier.beginPhonating' : 'capture.cue.again', v);
		sessionStarted = true;
		deps.session.start(v, deps.voiceType(), {
			onStableFry: () => {
				if (current()) startSweep(id, v);
			},
			onComplete: (formant) => {
				if (!current()) return;
				pending = formant;
				maybeEndSample(id, v);
			},
			onError: (error) => {
				if (!current()) return;
				if ((n === 0 && phase === 'listening') || error.code === 'CANCELLED' || MIC_FAILURES.includes(error.code)) return fail(v, error);
				endSample(id, v, { at: new Date(), error });
			}
		});
	}

	function startSweep(id: number, v: Vowel) {
		if (phase !== 'listening') return;
		const n = sample;
		phase = 'sweep';
		say('pacifier.nowSustain', v);
		sweepStartedAt = Date.now();
		progress = 0;
		take = { part: FRY_PARTS[n], within: WAIT_QUARTER, holding: false };
		// The line is a fixed 3.0 s clock that never stalls, independent of the engine's delivery time; the sample ends when both are done.
		after(SWEEP_MS, () => {
			if (id !== takeId || n !== sample || phase !== 'sweep') return;
			clockDone = true;
			progress = 1;
			take = { part: FRY_PARTS[n], within: 1, holding: false };
			stopTicker();
			maybeEndSample(id, v);
		});
	}

	function maybeEndSample(id: number, v: Vowel) {
		if (id !== takeId || !clockDone || pending === null) return;
		const formant = pending;
		endSample(id, v, { at: new Date(), formant, used: isClear(v, formant) });
	}

	/**
	 * LANE 162 (Dann 2026-12-16 05:05 UTC), asked of each sample: it is clear, and inside the resonances of an adult voice. Unclear is 'provisional':
	 * no stable window, a rejected detection, or a low signal.
	 */
	const isClear = (v: Vowel, f: CalibratedFormant) => f.reading !== 'provisional' && !outsideAdultVoice(v, f.f1);

	/** A sample is in: on to the next one, or to the end of the take when all three are in or two clear ones are out of reach. */
	function endSample(id: number, v: Vowel, s: TakeSample) {
		pending = null;
		sessionStarted = false; // the session has completed this sample; there is nothing of it left to cancel
		samples = [...samples, s];
		const clear = samples.filter((x) => 'used' in x && x.used).length;
		const left = SAMPLES_PER_TAKE - samples.length;
		if (left === 0 || clear + left < CLEAR_SAMPLES_NEEDED) return deliver(id, v);
		sample += 1;
		phase = 'rest';
		progress = 0;
		partStartedAt = Date.now();
		take = { part: REST_PARTS[sample], within: 0, holding: false };
		say('capture.cue.rest', v);
		startTicker(id);
		runRest((step) => {
			if (id !== takeId) return;
			if (step === 'fry') return startListening(id, v);
			tick();
			update(id);
		}, after);
	}

	function deliver(id: number, v: Vowel) {
		stopTicker();
		phase = 'landing';
		progress = 1;
		const readings = samples.flatMap((x) => ('formant' in x ? [x] : []));
		const reading = combineSamples(readings.filter((x) => x.used).map((x) => x.formant));
		if (reading) {
			say('pacifier.captured', v);
			deps.onCaptured?.(v, reading, samples);
		} else {
			// Not stored: "Try once more". Where every sample read clearly and outside any adult voice, it says so (A3); any other mix is unclear (A2).
			const outside = readings.length === samples.length && readings.every((x) => x.formant.reading !== 'provisional' && outsideAdultVoice(v, x.formant.f1));
			say(outside ? 'capture.outsideAdult' : 'capture.unclear', v);
			deps.onRolledBack?.(v, samples.map((x) => ('used' in x ? { ...x, used: false } : x)));
		}
		// The dwell holds under reduced motion too: only the glide goes (the screen's).
		after(DWELL_MS, () => id === takeId && toIdle());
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
		closeTicks();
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
		get cue() {
			return cue;
		},
		get cancellable() {
			return phase !== 'idle' && phase !== 'landing';
		},
		begin,
		cancel,
		endDwell,
		closeTicks,
		destroy
	};
}
