/**
 * The live CaptureSession (`session.ts`): when to listen, what to keep, and when
 * to measure. The microphone and its graph are `mic-graph.ts`; the samples are
 * `take-buffer.ts`; the measuring is `analyze.ts` and `readiness.ts`.
 *
 * A TAKE (engine spec v1 §2)
 *   1. Acquire the microphone, or go on with the one the visit holds open.
 *   2. Listen: the detector reads the last 1.0 s every 250 ms. Only the last
 *      2.0 s is kept, so a slow start cannot reach the 5 s recording ceiling.
 *   3. A stable fry: onStableFry(), and the screen's 3.0 s bar begins. The 0.5 s
 *      before it is kept, so about 3.5 s is recorded.
 *   4. The sweep ends: outside a visit the microphone is released; 0.5 s is
 *      trimmed from each end; the 2.5 s left goes to runCapture().
 *
 * A READINESS RUN (wizard spec v1 §2 Phase 1)
 *   1. Acquire the microphone, as above.
 *   2. Let it settle, then bank one quiet second as the noise floor. onQuiet().
 *      A second that holds a fry, or nothing at all, is measured once more. If
 *      that one gives no room either, the floor is the quietest lull up to the cue.
 *   3. Wait READINESS_PREP_MS while the singer is counted in, and discard it.
 *   4. Listen for exactly READINESS_CAPTURE_MS and keep the best window
 *      (`fryCandidateRank`). It never ends early, because the wizard draws this
 *      time as a bar.
 *   5. Measure through readiness.ts. The rate check guides and never blocks
 *      (spec §2, "flag, do not block"): a fry at 15 Hz gets a verdict. Only a
 *      window in which nothing was heard is a failure.
 *
 * A take gives up after 10 s without a stable fry, counted from the microphone
 * being live so that a permission prompt costs the singer nothing. That, and a
 * recording runCapture() judges not to be fry, are both EXTRACTION_FAILED: the
 * list of codes is fixed (`errors.ts`), and `cause` says which it was.
 *
 * runCapture() runs on the main thread, in one blocking call after the bar has
 * finished. How long it blocks on a phone has not been measured.
 */

import type { Vowel } from './types';
import type { CaptureError } from './errors';
import type { CaptureSession, CaptureHandlers, PrimeHandlers, ReadinessHandlers } from './session';
import { detect } from './detector';
import {
	assessReadiness,
	bandPower,
	classifyFryPresence,
	fryCandidateRank,
	quietestLull,
	readQuiet,
	READINESS_CAPTURE_MS,
	READINESS_PREP_MS,
	roomSnrDb
} from './readiness';
import { runCapture, type CaptureOutcome, type Picker } from './analyze';
import { captureFileEnabled, holdCapture } from './capture-file';
import { GATE_WINDOW_MS, MIC_FAILURES, SWEEP_MS } from './clock';
import type { ExtractTrace } from './extraction';
import { dbg, fmt } from './live-debug';
import { MicGraph } from './mic-graph';
import { TakeBuffer } from './take-buffer';

const GATE_WINDOW_S = GATE_WINDOW_MS / 1000;
/** Live-gate evaluation cadence. */
const GATE_HOP_MS = 250;
/** Audio kept from before the stable-fry confirm (the gate-settling window, spec §2). */
const PREROLL_S = 0.5;
/** Fixed trim from each end of the recorded buffer at analysis time (spec §2). */
const TRIM_S = 0.5;
/** Rolling retention while listening; keeps the 5 s ceiling unreachable. */
const LISTEN_RETAIN_S = 2.0;
/** Listening timeout, counted from mic-live. */
const LISTEN_TIMEOUT_MS = 10_000;

/** The ambient window (wizard spec v1 §2 Phase 1, "measured over one second"). */
const QUIET_S = 1.0;
/**
 * Discarded ahead of the quiet window. A track that has just gone live can
 * carry a switch-on transient, and the settling costs nothing: the retention
 * cap below is 2.0 s and this plus QUIET_S is 1.25 s.
 */
const QUIET_SETTLE_S = 0.25;
/** Added to the settling when the room is measured again: the singer needs a moment to see that Silence isn't over. */
const QUIET_AGAIN_S = 0.5;

export class LiveCaptureSession implements CaptureSession {
	/** Which picker reads the take: `path` unless the address says `?measure=shipped` or `?measure=open` (`measure-switch.ts`). */
	constructor(private readonly picker: Picker = 'path') {}
	/** Generation counter: every async continuation checks it, so a cancel or a
	 * superseding start silences the callbacks of the run before. */
	private gen = 0;
	private active = false;
	/** A visit is open (`openVisit()`): the stream and the context outlive a run. */
	private visit = false;
	get micRequested(): boolean {
		return this.mic.asked;
	}
	private recording = false;
	private handlers: CaptureHandlers | null = null;
	/** Set for a readiness run instead of `handlers`; never both at once. */
	private readinessHandlers: ReadinessHandlers | null = null;
	/** The block handler reads the generation when it is called: a graph kept across runs belongs to whichever run is current, and `onChunk` drops what arrives between runs. */
	private readonly mic = new MicGraph((data) => this.onChunk(this.gen, data));
	private readonly take = new TakeBuffer();
	private loggedFirstChunk = false;
	private gateTimer: ReturnType<typeof setInterval> | null = null;
	private stopTimer: ReturnType<typeof setTimeout> | null = null;
	private listenTimer: ReturnType<typeof setTimeout> | null = null;
	private quietTimer: ReturnType<typeof setInterval> | null = null;
	/** The throwaway fry's countdown, during which no audio is collected. */
	private prepTimer: ReturnType<typeof setTimeout> | null = null;
	private lastFailed: string[] = [];
	/** The banked ambient second of a readiness run. */
	private quietBuf: Float64Array | null = null;
	/**
	 * The banked ambient second's band power, held so the readiness tick can ask
	 * "is anything actually happening?" every hop without recomputing a Welch
	 * PSD over a buffer that never changes. `null` = not measurable, which the
	 * tick treats as "cannot tell", never as "nothing there".
	 */
	private quietPower: number | null = null;
	/** The best readiness window seen inside the capture clock. */
	private fryBuf: Float64Array | null = null;
	/** That window's `fryCandidateRank`; 0 while nothing usable has been seen. */
	private fryRank: 0 | 1 | 2 = 0;

	start(vowel: Vowel, handlers: CaptureHandlers): void {
		// A new start supersedes any prior capture silently, matching the
		// stub; CANCELLED is reserved for the explicit cancel() gesture.
		this.reset();
		this.active = true;
		this.handlers = handlers;
		void this.run(this.gen, vowel);
	}

	/**
	 * The readiness gate (item 1.4a). Supersedes any run in flight on the same
	 * terms as start(), and shares the whole microphone lifecycle below.
	 */
	startReadiness(handlers: ReadinessHandlers): void {
		this.reset();
		this.active = true;
		this.readinessHandlers = handlers;
		void this.runReadiness(this.gen);
	}

	/**
	 * The microphone step (lane 117): acquire now, inside the tap, with no run. A failure reaches `handlers.onError` through `fail()`, which
	 * releases the stream for a microphone failure as a run's would; a `cancel()` reaches it as `CANCELLED`. On success the run ends
	 * quietly: inside a visit the graph is kept for the take that follows, outside one it is released.
	 */
	prime(handlers: PrimeHandlers): void {
		this.reset();
		this.active = true;
		this.handlers = { onStableFry: () => undefined, onComplete: () => undefined, onError: (e) => handlers.onError(e) };
		const gen = this.gen;
		void this.acquire(gen).then((ok) => {
			if (!ok || gen !== this.gen) return;
			this.active = false;
			this.handlers = null;
			this.releaseAudio();
			handlers.onReady();
		});
	}

	openVisit(): void {
		this.visit = true;
		// Inside the Start tap (a user gesture): a context the system suspended between takes is resumed here, because start() itself runs later, from a timer.
		this.mic.wake();
	}

	closeVisit(): void {
		this.visit = false;
		this.mic.asked = false;
		this.gen++;
		this.endRun(true);
	}

	/** Common pre-run teardown: supersede silently and clear every buffer. */
	private reset(): void {
		this.gen++;
		this.lastFailed = [];
		this.loggedFirstChunk = false;
		this.endRun();
	}

	/**
	 * Fire-and-forget teardown (session contract; Kimi §2.5): stop the
	 * tracks, release the context, abort in-flight buffering and timers, and
	 * confirm with CANCELLED only from a non-terminal state.
	 */
	cancel(): void {
		this.gen++;
		const wasActive = this.active;
		const handlers = this.handlers;
		const readinessHandlers = this.readinessHandlers;
		this.endRun();
		if (wasActive) {
			const cancelled: CaptureError = { code: 'CANCELLED', message: 'Capture cancelled.' };
			handlers?.onError(cancelled);
			readinessHandlers?.onError(cancelled);
		}
	}

	/**
	 * Terminal failure: stop the run, then report once. A microphone failure, and a graph that could not be built (`force`), release the
	 * stream and the context even inside a visit; every other failure (the gate's timeout above all) keeps them, so a missed fry does not
	 * bring the microphone's banner back.
	 */
	private fail(gen: number, error: CaptureError, force = false): void {
		if (gen !== this.gen) return;
		dbg('fail:', error.code, '—', error.message, 'cause' in error ? JSON.stringify(error.cause) : '');
		const handlers = this.handlers;
		const readinessHandlers = this.readinessHandlers;
		this.endRun(force || MIC_FAILURES.includes(error.code));
		handlers?.onError(error);
		readinessHandlers?.onError(error);
	}

	/**
	 * Acquire the microphone for this run. Shared by both drivers: one owner of getUserMedia, which is the whole reason Option A was
	 * ruled. Returns false when the run has failed or been superseded, in which case the caller must do nothing further.
	 */
	private async acquire(gen: number): Promise<boolean> {
		const got = await this.mic.acquire(() => gen === this.gen);
		if (got === 'ready') return gen === this.gen;
		if (got !== 'superseded') this.fail(gen, got.error, got.force);
		return false;
	}

	private async run(gen: number, vowel: Vowel): Promise<void> {
		if (!(await this.acquire(gen))) return;
		this.gateTimer = setInterval(() => this.gateTick(gen, vowel), GATE_HOP_MS);
		this.listenTimer = setTimeout(() => {
			if (gen !== this.gen || !this.active || this.recording) return;
			this.fail(gen, {
				code: 'EXTRACTION_FAILED',
				message: 'Stable vocal fry was not detected.',
				cause: { reason: 'gate-timeout', failed: this.lastFailed }
			});
		}, LISTEN_TIMEOUT_MS);
	}

	/** The readiness driver: bank the quiet second, then listen for the fry. */
	private async runReadiness(gen: number): Promise<void> {
		if (!(await this.acquire(gen))) return;
		let need = Math.floor((QUIET_SETTLE_S + QUIET_S) * this.mic.sampleRate);
		let again = false;
		const want = Math.floor(QUIET_S * this.mic.sampleRate);
		this.quietTimer = setInterval(() => {
			if (gen !== this.gen || !this.active) return;
			if (this.take.samples < need) {
				dbg('readiness quiet: buffering', this.take.samples, '/', need, 'samples');
				return;
			}
			const quiet = this.take.tail(want);
			const read = readQuiet(quiet, this.mic.sampleRate);
			if (read !== 'room' && !again) {
				dbg('readiness: the quiet second held', read, '; measuring it again');
				again = true;
				this.take.clear();
				if (read === 'fry') {
					need += Math.floor(QUIET_AGAIN_S * this.mic.sampleRate);
					this.readinessHandlers?.onQuietAgain?.();
				}
				return;
			}
			if (this.quietTimer) {
				clearInterval(this.quietTimer);
				this.quietTimer = null;
			}
			this.quietBuf = quiet;
			// The reference for every presence test in the ticks. Measured once
			// here rather than per hop, because this buffer never changes again.
			this.quietPower = bandPower(this.quietBuf, this.mic.sampleRate);
			// Start the fry side from an empty buffer, so no ambient audio can
			// leak into the sample that supplies the signal side of the ratio.
			this.take.clear();
			dbg(
				'readiness: quiet second banked,', want, 'samples at', this.mic.sampleRate, 'Hz',
				'| quiet band power', this.quietPower === null ? 'n/a' : this.quietPower.toExponential(3)
			);
			this.readinessHandlers?.onQuiet();
			if (gen !== this.gen || !this.active) return;
			// The countdown. Nothing is collected during it: the singer is being
			// given time to draw breath, and audio captured while they read a
			// prompt is audio of them reading a prompt. The wizard runs its own
			// clock of the same length off the same constant.
			this.prepTimer = setTimeout(() => {
				if (gen !== this.gen || !this.active) return;
				if (read !== 'room') {
					// After a Silence of zeros the breath decides: a microphone that has woken by now gives the room's floor, and one that still sends nothing gives zero.
					const breath = this.take.tail(this.take.samples);
					this.quietBuf = quietestLull(read === 'fry' ? [quiet, breath] : [breath], this.mic.sampleRate) ?? quiet;
					this.quietPower = bandPower(this.quietBuf, this.mic.sampleRate);
				}
				// Discard the countdown's audio so the capture window starts clean.
				this.take.clear();
				dbg('readiness: countdown over; fry capture window open for', READINESS_CAPTURE_MS, 'ms');
				this.gateTimer = setInterval(() => this.readinessTick(gen), GATE_HOP_MS);
				this.listenTimer = setTimeout(() => {
					if (gen !== this.gen || !this.active) return;
					dbg('readiness: capture window closed; reporting best evidence');
					this.finishReadiness(gen);
				}, READINESS_CAPTURE_MS);
			}, READINESS_PREP_MS);
		}, GATE_HOP_MS);
	}

	private onChunk(gen: number, data: Float32Array): void {
		if (gen !== this.gen || !this.active) return;
		if (!this.loggedFirstChunk) {
			this.loggedFirstChunk = true;
			dbg('first audio chunk received:', data.length, 'samples');
		}
		this.take.push(data);
		if (!this.recording) this.take.trimToTail(Math.floor(LISTEN_RETAIN_S * this.mic.sampleRate));
	}

	/** The live stable-fry gate: engine spec §3 on the trailing window. */
	private gateTick(gen: number, vowel: Vowel): void {
		if (gen !== this.gen || !this.active || this.recording) return;
		const win = Math.floor(GATE_WINDOW_S * this.mic.sampleRate);
		if (this.take.samples < win) {
			dbg('gate: buffering', this.take.samples, '/', win, 'samples');
			return;
		}
		const y = this.take.tail(win);
		let sumSq = 0;
		for (let i = 0; i < y.length; i++) sumSq += y[i] * y[i];
		const rms = Math.sqrt(sumSq / y.length);
		const det = detect(y, this.mic.sampleRate);
		this.lastFailed = det.failed;
		dbg(
			'gate: rms', rms.toFixed(4),
			'| pulses', det.nPulses,
			'| rate', fmt(det.rateHz, 1), 'Hz',
			'| median', fmt(det.medianIpi === null ? null : det.medianIpi * 1000, 1), 'ms',
			'| dispersion', fmt(det.dispersion),
			'| decay', fmt(det.decay),
			'| flatness', det.flatness.toFixed(3),
			// fmt() rather than toFixed(): snrDb is nullable and
			// a null here means the device's sample rate collapsed the noise band.
			'| snr', fmt(det.snrDb, 1), 'dB',
			'|', det.accept ? 'ACCEPT' : 'refused: ' + det.failed.join(', '),
			det.undecided.length ? '| undecided: ' + det.undecided.join(', ') : ''
		);
		if (!det.accept) return;
		// Stable fry confirmed: the second beat. Keep the settling pre-roll,
		// record the 3.0 s sweep, then analyse.
		this.recording = true;
		if (this.gateTimer) {
			clearInterval(this.gateTimer);
			this.gateTimer = null;
		}
		if (this.listenTimer) {
			clearTimeout(this.listenTimer);
			this.listenTimer = null;
		}
		this.take.trimToTail(Math.floor(PREROLL_S * this.mic.sampleRate));
		dbg('stable fry confirmed; sweep started');
		this.handlers?.onStableFry();
		this.stopTimer = setTimeout(() => this.finish(gen, vowel), SWEEP_MS);
	}

	/**
	 * The readiness gate's listening tick. Deliberately NOT the capture gate:
	 * it keeps every window that yielded an inter-pulse rate, so a fry outside
	 * the 20-80 Hz band still produces a range verdict rather than a failure.
	 */
	private readinessTick(gen: number): void {
		if (gen !== this.gen || !this.active) return;
		const win = Math.floor(GATE_WINDOW_S * this.mic.sampleRate);
		if (this.take.samples < win) {
			dbg('readiness gate: buffering', this.take.samples, '/', win, 'samples');
			return;
		}
		const y = this.take.tail(win);
		const det = detect(y, this.mic.sampleRate);
		this.lastFailed = det.failed;
		// The detector answers "at what rate", never "is there a voice"; the room
		// ratio answers that.
		const snr = roomSnrDb(this.quietPower, bandPower(y, this.mic.sampleRate));
		const heard = classifyFryPresence(snr);
		dbg(
			'readiness gate: pulses', det.nPulses,
			'| rate', fmt(det.rateHz, 1), 'Hz',
			'| room', fmt(snr, 1), 'dB',
			'| heard', heard === null ? 'n/a' : heard,
			'|', det.accept ? 'ACCEPT' : 'refused: ' + det.failed.join(', ')
		);
		// Keep the best window and let the clock run out: the wizard draws it as a
		// bar. A tie goes to the later window, hence >=.
		const rank = fryCandidateRank(heard, det.rateHz, det.accept);
		if (rank > 0 && rank >= this.fryRank) {
			this.fryRank = rank;
			this.fryBuf = y;
		}
	}

	/** The listening is over: end the run, then measure. */
	private finishReadiness(gen: number): void {
		if (gen !== this.gen || !this.active) return;
		const handlers = this.readinessHandlers;
		const quiet = this.quietBuf;
		const fry = this.fryBuf;
		const sr = this.mic.sampleRate;
		const failed = this.lastFailed;
		// Terminal before any callback, so a cancel() issued from inside a
		// callback is a no-op rather than a spurious CANCELLED.
		this.endRun();

		if (!quiet || !fry) {
			// No inter-pulse rate was ever recovered. There is nothing to give
			// range guidance about, so this is an honest failure rather than a
			// verdict of "out of range".
			handlers?.onError({
				code: 'EXTRACTION_FAILED',
				message: 'No vocal fry was heard during the readiness check.',
				cause: { reason: 'readiness-timeout', failed }
			});
			return;
		}
		const result = assessReadiness(quiet, fry, sr);
		dbg('readiness outcome:', JSON.stringify(result));
		handlers?.onComplete(result);
	}

	/** The sweep is over: end the run (which releases the microphone outside a visit), trim, and measure. */
	private finish(gen: number, vowel: Vowel): void {
		if (gen !== this.gen || !this.active) return;
		const handlers = this.handlers;
		const sr = this.mic.sampleRate;
		const full = this.take.tail(this.take.samples);
		// Terminal before any callback, so a cancel() issued from inside a
		// callback is a no-op rather than a spurious CANCELLED.
		this.endRun();

		dbg('sweep complete; analysing', full.length, 'samples at', sr, 'Hz');
		const trim = Math.floor(TRIM_S * sr);
		if (full.length <= 2 * trim) {
			handlers?.onError({
				code: 'SAMPLE_TOO_SHORT',
				message: 'The recorded sample was too short to analyse.',
				actualMs: (full.length / sr) * 1000,
				minimumMs: 2 * TRIM_S * 1000 + 500
			});
			return;
		}
		const y = full.subarray(trim, full.length - trim);

		let outcome: CaptureOutcome;
		// The recorder (`capture-file.ts`), with ?harness=1 only: hold this take as a WAV and a trace.
		// Each use starts with `__ILYA_RECORDER__`, which `vite.config.ts` makes the literal false in every
		// build but the recorder's own deployment, so the bundler drops these branches and `capture-file.ts` with them.
		const trace: Partial<ExtractTrace> | undefined = __ILYA_RECORDER__ && captureFileEnabled() ? {} : undefined;
		const t0 = performance.now();
		let analysisMs = 0;
		try {
			outcome = runCapture(y, sr, vowel, trace, this.picker);
			analysisMs = Math.round(performance.now() - t0);
		} catch (e) {
			if (__ILYA_RECORDER__ && trace) holdCapture(y, { vowel, sampleRate: sr, trimS: TRIM_S, picker: this.picker, analysisMs: Math.round(performance.now() - t0), outcome: { outcome: 'threw', message: String(e) }, trace: null });
			handlers?.onError({ code: 'EXTRACTION_FAILED', message: 'Analysis failed unexpectedly.', cause: e });
			return;
		}
		dbg('outcome:', JSON.stringify(outcome));
		if (__ILYA_RECORDER__ && trace) holdCapture(y, { vowel, sampleRate: sr, trimS: TRIM_S, picker: this.picker, analysisMs, outcome, trace: trace.chosen ? (trace as ExtractTrace) : null });
		if (outcome.outcome === 'reading') handlers?.onComplete(outcome.formant);
		else if (outcome.outcome === 'reprompt')
			handlers?.onError({
				code: 'EXTRACTION_FAILED',
				message: 'The sample did not read as vocal fry.',
				cause: { reason: outcome.reason, failed: outcome.failed }
			});
		else {
			// D7 (N.204 lane 125, step 5b): a dead input found at analysis time is a microphone failure, so it releases even inside a visit.
			if (MIC_FAILURES.includes(outcome.error.code)) this.releaseAudio(true);
			handlers?.onError(outcome.error as CaptureError);
		}
	}

	/**
	 * The end of a run, at every site that ends one (lane 133, C2): the run is no longer active and holds no handlers, chunks, or
	 * readiness buffers; then the timers stop and the graph is released as `releaseAudio(force)` says. The sweep's `finish` never wrote
	 * the readiness fields (only a readiness run does, and every start resets them), so clearing them there changes nothing.
	 * `gen`, `visit`, `asked`, `lastFailed`, and `loggedFirstChunk` stay at their own sites.
	 */
	private endRun(force = false): void {
		this.active = false;
		this.recording = false;
		this.handlers = null;
		this.readinessHandlers = null;
		this.take.clear();
		this.quietBuf = null;
		this.quietPower = null;
		this.fryBuf = null;
		this.fryRank = 0;
		this.releaseAudio(force);
	}

	/**
	 * Stop the run: every timer. Then, unless a visit is open (and `force` is not set), release the graph, the tracks, and the context.
	 * A visit keeps the graph; its tap goes on posting audio, which `onChunk` drops while no run is active.
	 */
	private releaseAudio(force = false): void {
		this.stopTimers();
		if (force || !this.visit) this.mic.release();
	}

	private stopTimers(): void {
		if (this.gateTimer) {
			clearInterval(this.gateTimer);
			this.gateTimer = null;
		}
		if (this.quietTimer) {
			clearInterval(this.quietTimer);
			this.quietTimer = null;
		}
		if (this.prepTimer) {
			clearTimeout(this.prepTimer);
			this.prepTimer = null;
		}
		if (this.stopTimer) {
			clearTimeout(this.stopTimer);
			this.stopTimer = null;
		}
		if (this.listenTimer) {
			clearTimeout(this.listenTimer);
			this.listenTimer = null;
		}
	}
}
