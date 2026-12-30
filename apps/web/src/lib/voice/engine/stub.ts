/**
 * A CaptureSession with no microphone: timers and made-up numbers, so that the
 * capture screens can be driven in a browser test (`capture-session.ts` puts it
 * in, never in a singer's build). It scripts each outcome a screen must show.
 *
 * Each vowel reads as Mitton (2020), Table 5.3 (`REFERENCE`), so a picture taken
 * on the stub shows a vowel space a voice could have, its dots inside a bass's
 * ovals. Nothing is measured here, and nothing in this file is evidence of anything about the engine; the
 * measurements are tested in `readiness.test.ts` and `analyze.test.ts`.
 */

import { SWEEP_MS } from './clock';
import { REFERENCE } from './synthesis';
import type { CaptureSession, CaptureHandlers, PrimeHandlers, ReadinessHandlers } from './session';
import type { Vowel, CalibratedFormant } from './types';
import {
	classifyFryPresence,
	classifyFryRate,
	READINESS_CAPTURE_MS,
	READINESS_PREP_MS,
	ROOM_SNR_TOAST_DB,
	type ReadinessResult
} from './readiness';

/** Force a specific outcome regardless of vowel, for testing the UI paths. `no-fry`: the engine's own time-out, three seconds in. `f1Times`: a clear fry whose fR1 is that many times the reference's, for two that stand apart; `f2Times` the same for fR2, for a stray sound taken for it. */
export type StubOutcome = 'captured' | 'provisional-low' | 'provisional-divergent' | 'error-no-audio' | 'no-fry' | { f1Times?: number; f2Times?: number };

/** Force a specific readiness outcome, for exercising the wizard's three paths. */
export type StubReadinessOutcome = 'clear' | 'marginal-fry' | 'marginal-snr' | 'no-microphone' | 'no-fry';

function stubFormant(vowel: Vowel, outcome: Exclude<StubOutcome, 'error-no-audio' | 'no-fry'>): CalibratedFormant {
	const { f1, f2 } = REFERENCE[vowel];
	const base: CalibratedFormant = {
		f1,
		f2,
		confidence: 'high',
		f2Quality: 'clear',
		reading: 'captured',
		source: 'measured-user'
	};
	if (typeof outcome === 'object') return { ...base, f1: f1 * (outcome.f1Times ?? 1), f2: f2 * (outcome.f2Times ?? 1) };
	if (outcome === 'provisional-low') {
		return { ...base, confidence: 'low', reading: 'provisional' };
	}
	if (outcome === 'provisional-divergent') {
		// Scripted: the engine does not produce this state. It gives the screens
		// that show a Provisional reading at high confidence one to show.
		return { ...base, reading: 'provisional' };
	}
	return base;
}

/**
 * A canned ReadinessResult. Illustrative numbers only. The verdicts are run
 * through the real classifiers rather than hardcoded, so a threshold change in
 * `readiness.ts` cannot leave the stub asserting the old rule.
 */
function stubReadiness(outcome: Exclude<StubReadinessOutcome, 'no-microphone'>): ReadinessResult {
	const snrDb = outcome === 'marginal-snr' ? ROOM_SNR_TOAST_DB - 7 : ROOM_SNR_TOAST_DB + 9;
	// `no-fry` (N.203 lane 60 Step 4): the room was heard and the detector refused what followed, so a browser test and the pictures can show the refusal.
	const fryRateHz = outcome === 'no-fry' ? null : outcome === 'marginal-fry' ? 22 : 48;
	// Any positive floor works; the pair is kept internally consistent with
	// snrDb so nothing downstream can read a contradictory triple.
	const noiseFloor = 1e-8;
	return {
		room: {
			noiseFloor,
			signal: noiseFloor * Math.pow(10, snrDb / 10),
			snrDb,
			lively: snrDb < ROOM_SNR_TOAST_DB
		},
		// Through the real classifier, per this function's own rule above: both
		// stub outcomes sit well clear of the presence floor, and if that floor
		// ever moves past them the stub follows rather than asserting the old
		// answer.
		fryHeard: classifyFryPresence(snrDb),
		fryRateHz,
		fryRange: classifyFryRate(fryRateHz),
		fryAccepted: outcome !== 'no-fry',
		fryFailed: outcome === 'no-fry' ? ['c7_flat'] : [],
		fryUndecided: []
	};
}

/** The default per-vowel script: most capture cleanly; two exercise the sigla. */
function defaultOutcome(vowel: Vowel): StubOutcome {
	if (vowel === 'ɨ') return 'provisional-divergent';
	if (vowel === 'ʌ') return 'provisional-low';
	return 'captured';
}

export class StubCaptureSession implements CaptureSession {
	private timers: ReturnType<typeof setTimeout>[] = [];
	private active = false;
	private readonly forced?: StubOutcome;
	/** Public and mutable for a browser test that changes the room between two runs (the stub switch reads `__ilyaStubReadiness` once, at construction). */
	readiness: StubReadinessOutcome;
	/** How many runs (`start`, `startReadiness`) this session has begun, for a browser test that asserts none began behind the singer. */
	starts = 0;

	/**
	 * Pass a StubOutcome to force every capture down one path, and a
	 * StubReadinessOutcome to force the readiness gate's verdict.
	 */
	constructor(
		forced?: StubOutcome,
		readiness: StubReadinessOutcome = 'clear',
		/**
		 * N.199 Step 6: a per-take script. Asked at each `start`; an outcome it returns wins over `forced` and the default, so a browser test
		 * can make one take a Provisional re-take or an error without a second session. Absent: nothing changes.
		 */
		private readonly outcomeFor?: (vowel: Vowel) => StubOutcome | undefined
	) {
		this.forced = forced;
		this.readiness = readiness;
	}

	/** Mirrors `live.ts`: set by the first run or `prime()` of a visit, cleared when the visit closes. The stub has no microphone; this is bookkeeping. */
	micRequested = false;
	/** How many times `prime()` was called, for a test. */
	primes = 0;
	/** The microphone step (lane 117): the stub has no microphone, so the stream is "open" at once. */
	prime(handlers: PrimeHandlers): void {
		this.primes += 1;
		this.cancel();
		this.micRequested = true;
		handlers.onReady();
	}

	start(vowel: Vowel, handlers: CaptureHandlers): void {
		this.starts += 1;
		this.micRequested = true;
		this.cancel(); // clear any prior session cleanly
		this.active = true;

		const stableDelay = 500 + Math.random() * 500; // 500 to 1000 ms to stable fry
		const completeDelay = stableDelay + SWEEP_MS; // plus the fixed sweep
		const outcome = this.outcomeFor?.(vowel) ?? this.forced ?? defaultOutcome(vowel);

		if (outcome === 'no-fry') {
			this.timers.push(
				setTimeout(() => {
					if (!this.active) return;
					this.active = false;
					handlers.onError({ code: 'EXTRACTION_FAILED', message: 'No fry came.', cause: { reason: 'gate-timeout', failed: [] } });
				}, 3000)
			);
			return;
		}
		this.timers.push(
			setTimeout(() => {
				if (this.active) handlers.onStableFry();
			}, stableDelay)
		);
		this.timers.push(
			setTimeout(() => {
				if (!this.active) return;
				this.active = false;
				if (outcome === 'error-no-audio') {
					handlers.onError({ code: 'NO_AUDIO_INPUT', message: 'No sound came through.' });
					return;
				}
				handlers.onComplete(stubFormant(vowel, outcome));
			}, completeDelay)
		);
	}

	/**
	 * The readiness gate, timed rather than measured. The two delays mirror the
	 * shape of a real run (a quiet second, then a fry that takes a moment to
	 * settle) so the wizard's prompts read at a human pace without a device.
	 */
	startReadiness(handlers: ReadinessHandlers): void {
		this.starts += 1;
		this.micRequested = true;
		this.cancel();
		this.active = true;
		const outcome = this.readiness;
		this.timers.push(
			setTimeout(() => {
				if (!this.active) return;
				handlers.onQuiet();
				this.timers.push(
					setTimeout(() => {
						if (!this.active) return;
						this.active = false;
						if (outcome === 'no-microphone') {
							handlers.onError({ code: 'MIC_NOT_FOUND', message: 'No microphone was found.' });
							return;
						}
						handlers.onComplete(stubReadiness(outcome));
						// Paced to the live driver so the wizard's countdown and bar
						// read true against the stub as well: the countdown, then the
						// fixed capture window.
					}, READINESS_PREP_MS + READINESS_CAPTURE_MS)
				);
			}, 1000)
		);
	}

	/** The stub has no microphone; a visit only records that one is open, so a test can read it. Mirrors `live.ts`'s API. */
	visitOpen = false;
	openVisit(): void {
		this.visitOpen = true;
	}
	// Must stay silent like the live one: `closeVisit()` ends a run with no callback, no CANCELLED.
	closeVisit(): void {
		this.visitOpen = false;
		this.micRequested = false;
		this.cancel();
	}

	cancel(): void {
		this.active = false;
		// Clear every pending timer, not just the last: the onStableFry and
		// onComplete timers are tracked separately so neither fires after cancel.
		for (const t of this.timers) clearTimeout(t);
		this.timers = [];
		// No onError(CANCELLED) here: the component reverts on the cancel gesture,
		// and the real session's CANCELLED callback is an idempotent confirmation,
		// so both paths behave identically.
	}
}
