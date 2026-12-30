/**
 * N.199 Step 3, reshaped by N.203 lane 59 Step 3: the capture ritual's transition table. A fake session, fake timers; nothing mounts. The
 * intervals are quoted here, not imported (2 s Breathe, 4 s Sing, 2 s Shape, 3 s sweep, 1.4 s dwell), so a silent change to the module or to
 * `count-in.ts` fails a test.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCaptureRitual, errorCueKey, type CaptureRitual } from './capture-ritual.svelte';
import { takeDots } from './take-line';
import type { CaptureSession, CaptureHandlers, PrimeHandlers, ReadinessHandlers } from './engine/session';
import type { CaptureError } from './engine/errors';
import type { CalibratedFormant, Vowel } from './engine/types';

const BREATHE = 2000, SING = 4000, SHAPE = 2000, SWEEP = 3000, LANDING = 1400;
const FRY_AT = BREATHE + SING + SHAPE; // 8000: the session starts here

const formant = (reading: CalibratedFormant['reading'] = 'captured', f1 = 296): CalibratedFormant =>
	({ f1, f2: 1705, confidence: reading === 'provisional' ? 'low' : 'high', f2Quality: 'clear', reading, source: 'measured-user' }) as CalibratedFormant;

class FakeSession implements CaptureSession {
	starts: Array<{ vowel: Vowel; handlers: CaptureHandlers }> = [];
	cancels = 0;
	start(vowel: Vowel, handlers: CaptureHandlers) {
		this.starts.push({ vowel, handlers });
	}
	startReadiness(_h: ReadinessHandlers) {}
	openVisit() {}
	closeVisit() {}
	/** Lane 117: each `prime()` call, held so a test can answer it. */
	primes: PrimeHandlers[] = [];
	micRequested = false;
	prime(handlers: PrimeHandlers) {
		this.primes.push(handlers);
	}
	cancel() {
		this.cancels++;
	}
	get last() {
		return this.starts[this.starts.length - 1].handlers;
	}
}

interface Rig {
	ritual: CaptureRitual;
	session: FakeSession;
	captured: Array<[Vowel, CalibratedFormant]>;
	rolledBack: Array<[Vowel, CalibratedFormant]>;
	failed: Array<[Vowel, CaptureError]>;
	reduced: { on: boolean };
}
function rig(opts: { ticks?: boolean; primeFirst?: () => boolean } = {}): Rig {
	const session = new FakeSession();
	const captured: Rig['captured'] = [];
	const rolledBack: Rig['rolledBack'] = [];
	const failed: Rig['failed'] = [];
	const reduced = { on: false };
	const ritual = createCaptureRitual({
		session,
		reducedMotion: () => reduced.on,
		ticks: opts.ticks ?? false,
		primeFirst: opts.primeFirst,
		onCaptured: (v, f) => captured.push([v, f[f.length - 1]]),
		onRolledBack: (v, f) => rolledBack.push([v, f[f.length - 1]]),
		onFailed: (v, e) => failed.push([v, e])
	});
	return { ritual: oneFry(ritual), session, captured, rolledBack, failed, reduced };
}
/** One fry a take, for every transition that both frys share. The pair has its own tests, at the end of this file. */
const oneFry = (ritual: CaptureRitual): CaptureRitual => new Proxy(ritual, { get: (r, k: keyof CaptureRitual) => (k === 'begin' ? (v: Vowel, n: 1 | 2 = 1) => r.begin(v, n) : r[k]) });
/** Runs a take to the sweep: begin, count in, fry, stable fry. */
function toSweep(r: Rig, v: Vowel = 'i') {
	r.ritual.begin(v);
	vi.advanceTimersByTime(FRY_AT);
	r.session.last.onStableFry();
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe('the count-in and the fry', () => {
	it('starts idle, with nothing to cancel', () => {
		const r = rig();
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.progress, r.ritual.cancellable]).toEqual(['idle', null, 0, false]);
		expect(r.ritual.cancel()).toBe(false);
	});

	it('answers the tap at once with Breathe, and walks Sing, Shape, and the fry at the stated intervals', () => {
		const r = rig();
		expect(r.ritual.begin('e')).toBe(true);
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.cue]).toEqual(['breathe', 'e', { key: 'capture.cue.breathe', vowel: 'e' }]);
		expect(r.ritual.take).toEqual({ part: 'breathe', within: 0, holding: false });
		vi.advanceTimersByTime(BREATHE - 1);
		expect(r.ritual.phase).toBe('breathe');
		vi.advanceTimersByTime(1);
		expect([r.ritual.phase, r.ritual.cue]).toEqual(['sing', { key: 'pacifier.singFirst', vowel: 'e' }]);
		vi.advanceTimersByTime(SING - 1);
		expect(r.ritual.phase).toBe('sing');
		vi.advanceTimersByTime(1);
		expect([r.ritual.phase, r.ritual.cue]).toEqual(['shape', { key: 'pacifier.pause', vowel: 'e' }]);
		vi.advanceTimersByTime(SHAPE - 1);
		expect(r.session.starts).toHaveLength(0); // nothing is captured before the fry step
		vi.advanceTimersByTime(1);
		expect([r.ritual.phase, r.ritual.cue]).toEqual(['listening', { key: 'pacifier.beginPhonating', vowel: 'e' }]);
		expect(r.session.starts).toHaveLength(1);
		expect(r.session.starts[0].vowel).toBe('e');
	});

	it('moves the take line through its parts, a fraction at a time', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(1000);
		expect(r.ritual.take!.part).toBe('breathe');
		expect(r.ritual.take!.within).toBeCloseTo(0.5, 1);
		vi.advanceTimersByTime(BREATHE); // 3 s in: one second into Sing
		expect(r.ritual.take!.part).toBe('sing');
		expect(r.ritual.take!.within).toBeCloseTo(0.25, 1);
		vi.advanceTimersByTime(SING); // 7 s: one second into Shape
		expect(r.ritual.take!.part).toBe('shape');
		expect(r.ritual.take!.within).toBeCloseTo(0.5, 1);
	});

	it('holds the line at the first quarter of Fry while it waits for steady fry, and flags the hold', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT + 500);
		expect(r.ritual.take!.part).toBe('fry');
		expect(r.ritual.take!.within).toBeCloseTo(0.125, 1);
		expect(r.ritual.take!.holding).toBe(false);
		vi.advanceTimersByTime(600);
		expect(r.ritual.take!.within).toBe(0.25);
		expect(r.ritual.take!.holding).toBe(true);
		vi.advanceTimersByTime(8000); // a long wait: the line stays put, the cue stays
		expect(r.ritual.take).toEqual({ part: 'fry', within: 0.25, holding: true });
		expect(r.ritual.cue.key).toBe('pacifier.beginPhonating');
		r.session.last.onStableFry();
		vi.advanceTimersByTime(1500);
		expect(r.ritual.take!.holding).toBe(false);
		expect(r.ritual.take!.within).toBeCloseTo(0.625, 1);
		vi.advanceTimersByTime(1500);
		expect(r.ritual.take!.within).toBe(1);
	});

	it('finishes a take whose session completes without saying the fry was stable (N.204 unit j, D7)', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		r.session.last.onComplete(formant());
		vi.advanceTimersByTime(3000);
		expect(r.captured).toHaveLength(1);
		vi.advanceTimersByTime(5000);
		expect(r.ritual.phase).toBe('idle');
	});

	it('does not rewrite the take line while it holds: the same object stands through the whole wait for steady fry (follow-up fix 8)', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT + 1200); // the quarter has filled; the line is holding
		const held = r.ritual.take;
		expect(held).toEqual({ part: 'fry', within: 0.25, holding: true });
		vi.advanceTimersByTime(6000);
		expect(r.ritual.take).toBe(held);
	});

	it('is idle with no take line when nothing runs', () => {
		expect(rig().ritual.take).toBeNull();
	});

	it('ignores a tap on any vowel, the same or another, while a take is in progress', () => {
		const r = rig();
		r.ritual.begin('i');
		expect(r.ritual.begin('e')).toBe(false);
		expect(r.ritual.begin('i')).toBe(false);
		expect(r.ritual.vowel).toBe('i');
		vi.advanceTimersByTime(FRY_AT);
		expect(r.ritual.begin('u')).toBe(false);
		r.session.last.onStableFry();
		expect(r.ritual.begin('u')).toBe(false);
		expect(r.session.starts).toHaveLength(1);
	});
});

describe('the sweep and the reading', () => {
	it('starts the sweep at stable fry, not before, and fills the line over 3.0 s', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT + 4000); // a long wait for stable fry
		expect(r.ritual.progress).toBe(0);
		expect(r.ritual.phase).toBe('listening');
		r.session.last.onStableFry();
		expect([r.ritual.phase, r.ritual.cue.key, r.ritual.progress]).toEqual(['sweep', 'pacifier.nowSustain', 0]);
		vi.advanceTimersByTime(1500);
		expect(r.ritual.progress).toBeCloseTo(0.5, 1);
		vi.advanceTimersByTime(1500);
		expect(r.ritual.progress).toBe(1);
	});

	it('delivers the reading when the clock and the result are both in, result first', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(1000);
		r.session.last.onComplete(formant());
		expect(r.captured).toHaveLength(0); // the clock has not run out
		expect(r.ritual.phase).toBe('sweep');
		vi.advanceTimersByTime(SWEEP - 1000);
		expect(r.captured).toEqual([['i', formant()]]);
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.cue]).toEqual(['landing', 'i', { key: 'pacifier.captured', vowel: 'i' }]);
	});

	it('delivers when the clock is out and the result arrives late, the bar holding full', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP + 2000);
		expect([r.ritual.phase, r.ritual.progress, r.captured.length]).toEqual(['sweep', 1, 0]);
		r.session.last.onComplete(formant());
		expect([r.ritual.phase, r.captured.length]).toEqual(['landing', 1]);
	});

	it('lands for 1.4 s, then is idle and ready for the next take', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant());
		vi.advanceTimersByTime(LANDING - 1);
		expect(r.ritual.phase).toBe('landing');
		expect(r.ritual.begin('e')).toBe(false); // the landing is not a time to start another
		vi.advanceTimersByTime(1);
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.progress]).toEqual(['idle', null, 0]);
		expect(r.ritual.begin('e')).toBe(true);
	});

	it('under reduced motion the line still advances, in coarser steps, and the dwell still holds', () => {
		const r = rig();
		r.reduced.on = true;
		toSweep(r);
		const seen = new Set<number>();
		for (let k = 0; k < 24; k++) {
			vi.advanceTimersByTime(50);
			seen.add(r.ritual.progress);
		}
		// 1200 ms in: it has moved, and in no more than six distinct values (250 ms steps), where 50 ms steps give about 24.
		expect(r.ritual.progress).toBeGreaterThan(0.3);
		expect(seen.size).toBeLessThanOrEqual(7);
		expect(seen.size).toBeGreaterThan(2);
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant());
		expect([r.ritual.phase, r.captured.length]).toEqual(['landing', 1]);
		vi.advanceTimersByTime(LANDING - 1);
		expect(r.ritual.phase).toBe('landing');
		vi.advanceTimersByTime(1);
		expect(r.ritual.phase).toBe('idle');
	});
});

describe('which takes are stored', () => {
	it('reports an unclear take and stores nothing (lane 162: "Try once more")', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		const worse = formant('provisional', 310);
		r.session.last.onComplete(worse);
		expect(r.rolledBack).toEqual([['i', worse]]);
		expect(r.captured).toHaveLength(0);
		expect(r.ritual.cue).toEqual({ key: 'capture.unclear', vowel: 'i' });
	});

	it('never stores a take outside any adult voice, and says so (lane 162)', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		const take = formant('captured', 1400);
		r.session.last.onComplete(take);
		expect(r.captured).toHaveLength(0);
		expect(r.rolledBack).toEqual([['i', take]]);
		expect(r.ritual.cue).toEqual({ key: 'capture.outsideAdult', vowel: 'i' });
	});

	it("never stores Dann's false [i] of 30 December 2026: fR1 right, fR2 at 985 Hz, and called clear", () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		const take = { ...formant('captured', 321), f2: 984.6 };
		r.session.last.onComplete(take);
		expect(r.captured).toHaveLength(0);
		expect(r.rolledBack).toEqual([['i', take]]);
		expect(r.ritual.cue).toEqual({ key: 'capture.outsideAdult', vowel: 'i' });
	});

	it('stores a clear take', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant('captured', 300));
		expect(r.captured).toHaveLength(1);
		expect(r.rolledBack).toHaveLength(0);
	});
});

describe('cancel', () => {
	const CANCEL_AT: Array<[string, number, boolean]> = [
		// [where, ms from the tap, whether the session has started]
		['Breathe', 500, false],
		['Sing', 4500, false],
		['Shape', 7000, false],
		['the wait for stable fry', FRY_AT + 1500, true]
	];
	it.each(CANCEL_AT)('ends the take in %s, once, and nothing it set going fires afterwards', (_where, ms, started) => {
		const r = rig();
		r.ritual.begin('o');
		vi.advanceTimersByTime(ms);
		expect(r.ritual.cancellable).toBe(true);
		expect(r.ritual.cancel()).toBe(true);
		expect(r.failed).toEqual([['o', { code: 'CANCELLED', message: expect.any(String) }]]);
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.progress, r.ritual.take, r.ritual.cue]).toEqual(['idle', null, 0, null, { key: 'pacifier.cancelled', vowel: 'o' }]);
		expect(r.session.cancels).toBe(started ? 1 : 0);
		const startsThen = r.session.starts.length;
		vi.advanceTimersByTime(30_000);
		expect(r.session.starts).toHaveLength(startsThen);
		expect(r.captured).toHaveLength(0);
		expect(r.failed).toHaveLength(1);
		expect(r.ritual.cancel()).toBe(false);
	});

	it('ends the take in the sweep, and a result that arrives afterwards is dropped', () => {
		const r = rig();
		toSweep(r, 'u');
		vi.advanceTimersByTime(1000);
		expect(r.ritual.cancel()).toBe(true);
		expect(r.session.cancels).toBe(1);
		r.session.last.onComplete(formant()); // the session had already delivered
		vi.advanceTimersByTime(SWEEP);
		expect(r.captured).toHaveLength(0);
		expect(r.failed).toHaveLength(1);
		expect(r.ritual.phase).toBe('idle');
	});

	it('ends the take in the sweep after the clock is out and before the result', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP + 500);
		expect(r.ritual.cancel()).toBe(true);
		expect(r.captured).toHaveLength(0);
	});

	it('cannot end a take once its reading is delivered: nothing is saved from a cancelled take, and this one is saved', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant());
		expect(r.ritual.cancellable).toBe(false);
		expect(r.ritual.cancel()).toBe(false);
		expect(r.captured).toHaveLength(1);
		expect(r.failed).toHaveLength(0);
		expect(r.session.cancels).toBe(0);
	});

	it('drops the session’s own CANCELLED after a cancel, so it is reported once', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		const handlers = r.session.last;
		r.ritual.cancel();
		handlers.onError({ code: 'CANCELLED', message: 'late' });
		expect(r.failed).toHaveLength(1);
	});
});

describe('each take has an id: a late callback from an earlier take is dropped', () => {
	it('a late CANCELLED, a late result, and a late stable fry from take 1 do nothing to take 2', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		const first = r.session.last;
		r.ritual.cancel();
		r.ritual.begin('e');
		vi.advanceTimersByTime(FRY_AT);
		expect(r.session.starts).toHaveLength(2);
		first.onError({ code: 'CANCELLED', message: 'late' });
		first.onStableFry();
		first.onComplete(formant());
		expect(r.ritual.phase).toBe('listening'); // take 2 is undisturbed
		expect(r.ritual.vowel).toBe('e');
		expect(r.captured).toHaveLength(0);
		expect(r.failed).toHaveLength(1); // only take 1's own cancel
		r.session.last.onStableFry();
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant('captured', 381));
		expect(r.captured).toEqual([['e', formant('captured', 381)]]);
	});
});

describe('errors', () => {
	const CODES: Array<[CaptureError, string]> = [
		[{ code: 'MIC_PERMISSION_DENIED', message: 'm' }, 'pacifier.error.micPermission'],
		[{ code: 'MIC_NOT_FOUND', message: 'm' }, 'pacifier.error.micNotFound'],
		[{ code: 'NO_AUDIO_INPUT', message: 'm' }, 'pacifier.error.noAudio'],
		[{ code: 'SAMPLE_TOO_SHORT', message: 'm', actualMs: 900, minimumMs: 2000 }, 'pacifier.error.tooShort'],
		[{ code: 'EXTRACTION_FAILED', message: 'm' }, 'pacifier.error.default'],
		[{ code: 'CANCELLED', message: 'by the session' }, 'pacifier.cancelled']
	];
	it.each(CODES)('%j in the wait for stable fry: the take ends, the cue is the code’s own, onFailed fires once', (error, key) => {
		const r = rig();
		r.ritual.begin('a');
		vi.advanceTimersByTime(FRY_AT);
		r.session.last.onError(error);
		expect([r.ritual.phase, r.ritual.vowel, r.ritual.cue]).toEqual(['idle', null, { key, vowel: 'a' }]);
		expect(r.failed).toEqual([['a', error]]);
		expect(r.captured).toHaveLength(0);
		vi.advanceTimersByTime(30_000);
		expect(r.failed).toHaveLength(1);
		expect(r.ritual.begin('a')).toBe(true); // a way back in
	});
	it.each(CODES)('%j in the sweep ends it too, and the clock does not deliver afterwards', (error) => {
		const r = rig();
		toSweep(r, 'a');
		vi.advanceTimersByTime(1000);
		r.session.last.onError(error);
		expect(r.ritual.phase).toBe('idle');
		vi.advanceTimersByTime(SWEEP * 2);
		expect(r.captured).toHaveLength(0);
		expect(r.failed).toHaveLength(1);
	});
	it('names a key for any code', () => {
		expect(errorCueKey('SOMETHING_NEW')).toBe('pacifier.error.default');
	});
});

describe('the audio tick', () => {
	function fakeAudio() {
		const log = { oscillators: 0, closed: 0, constructed: 0 };
		class FakeAudioContext {
			currentTime = 0;
			destination = {};
			constructor() {
				log.constructed++;
			}
			createOscillator() {
				log.oscillators++;
				const node = { type: '', frequency: { value: 0 }, connect: (n: unknown) => n, start() {}, stop() {} };
				return node;
			}
			createGain() {
				return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n: unknown) => n };
			}
			close() {
				log.closed++;
				return Promise.resolve();
			}
		}
		vi.stubGlobal('AudioContext', FakeAudioContext);
		return log;
	}
	it('ticks eight times (the seconds of Breathe, Sing, and Shape), not in the fry, and closes the context on destroy', () => {
		const log = fakeAudio();
		const r = rig({ ticks: true });
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		expect(log.oscillators).toBe(8);
		expect(log.constructed).toBe(1);
		r.ritual.destroy();
		expect(log.closed).toBe(1);
	});
	it('makes no sound with ticks off', () => {
		const log = fakeAudio();
		const r = rig({ ticks: false });
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		expect(log.oscillators).toBe(0);
	});
	it('a context that throws never blocks the count', () => {
		vi.stubGlobal('AudioContext', class { constructor() { throw new Error('no audio'); } });
		const r = rig({ ticks: true });
		r.ritual.begin('i');
		vi.advanceTimersByTime(FRY_AT);
		expect(r.ritual.phase).toBe('listening');
	});
});

describe('destroy', () => {
	it('stops a take in the count without telling the session or anyone, and refuses a new take', () => {
		const r = rig();
		r.ritual.begin('i');
		vi.advanceTimersByTime(1500);
		r.ritual.destroy();
		vi.advanceTimersByTime(30_000);
		expect(r.session.starts).toHaveLength(0);
		expect(r.session.cancels).toBe(0);
		expect(r.failed).toHaveLength(0);
		expect(r.ritual.begin('i')).toBe(false);
	});
	it('tears down the session of a take in the sweep, fires no event, and is safe twice', () => {
		const r = rig();
		toSweep(r);
		r.ritual.destroy();
		r.ritual.destroy();
		expect(r.session.cancels).toBe(1);
		vi.advanceTimersByTime(SWEEP * 2);
		r.session.last.onComplete(formant());
		expect([r.captured.length, r.rolledBack.length, r.failed.length]).toEqual([0, 0, 0]);
	});
});

describe('the ticks (Dann 2026-12-02 20:35): on every second before the fry, and never in it', () => {
	it('sound at 0 to 7 s after Start, and at no other time', () => {
		const oscillators: number[] = [];
		let now = 0;
		class Ctx {
			state = 'running';
			currentTime = 0;
			destination = {};
			resume() { return Promise.resolve(); }
			close() { return Promise.resolve(); }
			createOscillator() { return { type: '', frequency: { value: 0 }, connect: () => ({ connect() {} }), start() { oscillators.push(now); }, stop() {} }; }
			createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
		}
		vi.stubGlobal('AudioContext', Ctx);
		const r = rig({ ticks: true });
		r.ritual.begin('i'); // the first sounds inside the tap
		for (let t = 0; t < 12; t++) {
			now = (t + 1) * 1000;
			vi.advanceTimersByTime(1000);
		}
		expect(oscillators).toEqual([0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]);
		r.ritual.destroy();
	});
	it('are the 660 Hz sine of the test fry, 90 ms long, at a level that carries over a singing voice (0.45, not the soft 0.12)', () => {
		const env: Array<[number, number]> = [];
		const osc = { type: '', frequency: { value: 0 }, connect: (n: unknown) => n, start() {}, stop: vi.fn() };
		vi.stubGlobal('AudioContext', class {
			state = 'running';
			currentTime = 10;
			destination = {};
			createOscillator() { return osc; }
			createGain() { return { gain: { setValueAtTime: (v: number, t: number) => env.push([v, t]), exponentialRampToValueAtTime: (v: number, t: number) => env.push([v, t]) }, connect: (n: unknown) => n }; }
			close() { return Promise.resolve(); }
		});
		const r = rig({ ticks: true });
		r.ritual.begin('i');
		expect([osc.type, osc.frequency.value]).toEqual(['sine', 660]);
		expect(env).toEqual([[0.0001, 10], [0.45, 10.01], [0.0001, 10.09]]);
		expect(osc.stop).toHaveBeenCalledWith(10.1);
		r.ritual.destroy();
	});
	it('light their dot at the same moment, under reduced motion too', () => {
		const r = rig();
		r.reduced.on = true;
		r.ritual.begin('i');
		for (let s = 0; s < 8; s++) {
			const lit = Object.values(takeDots(r.ritual.take)).reduce((n, d) => n + d.lit, 0);
			expect(lit, `at ${s} s`).toBe(s + 1);
			vi.advanceTimersByTime(1000);
		}
	});
});

describe('the tick context (N.203 lane 59 Step 1)', () => {
	class FakeAudioContext {
		static all: FakeAudioContext[] = [];
		state: 'running' | 'suspended' | 'closed' = 'suspended';
		currentTime = 0;
		destination = {};
		resumes = 0;
		constructor() {
			FakeAudioContext.all.push(this);
		}
		resume() {
			this.resumes++;
			this.state = 'running';
			return Promise.resolve();
		}
		close() {
			this.state = 'closed';
			return Promise.resolve();
		}
		createOscillator() {
			return { type: '', frequency: { value: 0 }, connect: () => ({ connect() {} }), start() {}, stop() {} };
		}
		createGain() {
			return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
		}
	}
	beforeEach(() => {
		FakeAudioContext.all = [];
		vi.stubGlobal('AudioContext', FakeAudioContext);
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it('is made and resumed inside begin(), the Start tap, not when the first tick sounds', () => {
		const { ritual } = rig({ ticks: true });
		ritual.begin('i');
		expect(FakeAudioContext.all).toHaveLength(1);
		expect(FakeAudioContext.all[0].resumes).toBe(1);
		ritual.destroy();
	});

	it('closeTicks closes it without tearing the ritual down, and a later begin makes a working one', () => {
		const { ritual } = rig({ ticks: true });
		ritual.begin('i');
		ritual.cancel();
		ritual.closeTicks();
		expect(FakeAudioContext.all[0].state).toBe('closed');
		expect(ritual.begin('e')).toBe(true);
		expect(FakeAudioContext.all).toHaveLength(2);
		expect(FakeAudioContext.all[1].state).toBe('running');
		ritual.destroy();
	});

	it('makes none when ticks are off', () => {
		const { ritual } = rig({ ticks: false });
		ritual.begin('i');
		expect(FakeAudioContext.all).toHaveLength(0);
		ritual.destroy();
	});
});

describe('endDwell (N.203 lane 59 Step 2, amendment 8)', () => {
	it('ends the landing at once and keeps the reading', () => {
		const r = rig();
		toSweep(r);
		vi.advanceTimersByTime(SWEEP);
		r.session.last.onComplete(formant());
		expect(r.ritual.phase).toBe('landing');
		expect(r.ritual.endDwell()).toBe(true);
		expect([r.ritual.phase, r.ritual.vowel]).toEqual(['idle', null]);
		expect(r.captured).toHaveLength(1);
		expect(r.ritual.begin('e')).toBe(true);
	});

	it('does nothing in any other phase', () => {
		const r = rig();
		expect(r.ritual.endDwell()).toBe(false);
		r.ritual.begin('i');
		expect(r.ritual.endDwell()).toBe(false);
		expect(r.ritual.phase).toBe('breathe');
	});
});

/**
 * THE MICROPHONE STEP (lane 117, brief `brief-code-microphone-step_r2_2026-12-08.md` step 1). When the screen says so (permission not `granted`, and
 * this visit has not asked), the first Start asks the session for the microphone inside the tap, and the count-in begins only once the stream is open.
 */
describe('the microphone step: the first Start of a visit at `prompt`', () => {
	it('calls prime() inside the tap, before the count-in, and starts nothing else', () => {
		const r = rig({ primeFirst: () => true });
		expect(r.ritual.begin('i')).toBe(true);
		expect(r.session.primes).toHaveLength(1);
		expect(r.ritual.phase).toBe('asking');
		expect(r.ritual.take).toBeNull();
		expect(r.ritual.cancellable).toBe(true);
		vi.advanceTimersByTime(30_000); // the prompt can stay up as long as the singer likes: nothing moves
		expect(r.ritual.phase).toBe('asking');
		expect(r.session.starts).toHaveLength(0);
		expect(r.ritual.begin('e')).toBe(false); // a second tap while the prompt is up does nothing
	});

	it('begins the count-in when the stream is open, on the stated intervals from that moment', () => {
		const r = rig({ primeFirst: () => true });
		r.ritual.begin('e');
		vi.advanceTimersByTime(5_000); // the singer reads the prompt
		r.session.primes[0].onReady();
		expect([r.ritual.phase, r.ritual.cue]).toEqual(['breathe', { key: 'capture.cue.breathe', vowel: 'e' }]);
		vi.advanceTimersByTime(FRY_AT - 1);
		expect(r.session.starts).toHaveLength(0);
		vi.advanceTimersByTime(1);
		expect(r.ritual.phase).toBe('listening');
		expect(r.session.starts).toHaveLength(1);
	});

	it('ends the take with the denied cue when the singer refuses, as the fry’s refusal always has', () => {
		const r = rig({ primeFirst: () => true });
		r.ritual.begin('i');
		r.session.primes[0].onError({ code: 'MIC_PERMISSION_DENIED', message: 'denied' });
		expect(r.ritual.phase).toBe('idle');
		expect(r.ritual.cue).toEqual({ key: 'pacifier.error.micPermission', vowel: 'i' });
		expect(r.failed.map(([v, e]) => [v, e.code])).toEqual([['i', 'MIC_PERMISSION_DENIED']]);
		expect(r.session.starts).toHaveLength(0);
	});

	it('a Stop while the prompt is up cancels the request at the session, and a late answer is dropped', () => {
		const r = rig({ primeFirst: () => true });
		r.ritual.begin('i');
		expect(r.ritual.cancel()).toBe(true);
		expect(r.session.cancels).toBe(1);
		expect(r.ritual.cue).toEqual({ key: 'pacifier.cancelled', vowel: 'i' });
		r.session.primes[0].onReady(); // the grant lands after the cancel
		r.session.primes[0].onError({ code: 'CANCELLED', message: 'late' });
		expect(r.ritual.phase).toBe('idle');
		vi.advanceTimersByTime(FRY_AT);
		expect(r.session.starts).toHaveLength(0);
		expect(r.failed.map(([, e]) => e.code)).toEqual(['CANCELLED']);
	});

	it('asks the screen at each Start: once the visit has asked, the next take runs as it always has', () => {
		let first = true;
		const r = rig({ primeFirst: () => first });
		r.ritual.begin('i');
		r.session.primes[0].onReady();
		first = false;
		vi.advanceTimersByTime(FRY_AT);
		r.session.last.onError({ code: 'NO_AUDIO_INPUT', message: 'quiet' });
		expect(r.ritual.begin('e')).toBe(true);
		expect(r.session.primes).toHaveLength(1);
		expect(r.ritual.phase).toBe('breathe');
	});

	it('leaves a granted singer’s take unchanged in timing: no prime(), Breathe at the tap, the fry at 8 s', () => {
		for (const primeFirst of [undefined, () => false]) {
			const r = rig({ primeFirst });
			r.ritual.begin('i');
			expect(r.session.primes).toHaveLength(0);
			expect(r.ritual.phase).toBe('breathe');
			vi.advanceTimersByTime(FRY_AT - 1);
			expect(r.session.starts).toHaveLength(0);
			vi.advanceTimersByTime(1);
			expect(r.session.starts).toHaveLength(1);
		}
	});

	it('destroy() while the prompt is up cancels the request and fires no event', () => {
		const r = rig({ primeFirst: () => true });
		r.ritual.begin('i');
		r.ritual.destroy();
		expect(r.session.cancels).toBe(1);
		r.session.primes[0].onReady();
		expect(r.ritual.phase).toBe('idle');
		expect(r.failed).toHaveLength(0);
	});
});

describe('the pair of frys (Dann 2026-12-26 07:24 UTC)', () => {
	const REST = 5000;
	/** Runs the fry that is waiting to its end. */
	const fry = (r: Rig, f = formant()) => {
		r.session.last.onStableFry();
		r.session.last.onComplete(f);
		vi.advanceTimersByTime(SWEEP);
	};
	const toFirstEnd = (r: Rig, f = formant()) => {
		r.ritual.begin('i', 2);
		vi.advanceTimersByTime(FRY_AT);
		fry(r, f);
	};
	it('asks for a breath of 5 s in the same shape, then for the fry again, and delivers both frys in order', () => {
		const all: CalibratedFormant[][] = [];
		const session = new FakeSession();
		const ritual = createCaptureRitual({ session, reducedMotion: () => false, ticks: false, onCaptured: (_v, f) => all.push([...f]) });
		const r = { ...rig(), ritual, session };
		toFirstEnd(r, formant('captured', 300));
		expect([ritual.phase, ritual.cue, ritual.take]).toEqual(['rest', { key: 'capture.cue.rest', vowel: 'i' }, { part: 'breathe2', within: 0, holding: false }]);
		vi.advanceTimersByTime(REST / 2);
		expect(ritual.take!.within).toBeCloseTo(0.5, 1);
		vi.advanceTimersByTime(REST / 2 - 1);
		expect(session.starts).toHaveLength(1);
		vi.advanceTimersByTime(1);
		expect(session.starts).toHaveLength(2);
		expect([ritual.phase, ritual.cue.key, ritual.take]).toEqual(['listening', 'pacifier.beginPhonating', { part: 'fry2', within: 0, holding: false }]);
		expect(all).toHaveLength(0);
		fry(r, formant('captured', 310));
		expect(all.map((f) => f.map((x) => x.f1))).toEqual([[300, 310]]);
		expect([ritual.phase, ritual.cue.key]).toEqual(['landing', 'pacifier.captured']);
	});
	it('ends at the first fry that is not clear, and stores nothing: the second could not save it', () => {
		const r = rig();
		toFirstEnd(r, formant('provisional'));
		expect([r.ritual.phase, r.ritual.cue.key, r.captured.length, r.rolledBack.length]).toEqual(['landing', 'capture.unclear', 0, 1]);
		vi.advanceTimersByTime(30_000);
		expect(r.session.starts).toHaveLength(1);
	});
	it('stores nothing when the second fry is not clear', () => {
		const r = rig();
		toFirstEnd(r);
		vi.advanceTimersByTime(REST);
		fry(r, formant('provisional'));
		expect([r.ritual.cue.key, r.captured.length, r.rolledBack.length]).toEqual(['capture.unclear', 0, 1]);
	});
	it('drops a late word from the first fry once the second is running', () => {
		const r = rig();
		toFirstEnd(r);
		const first = r.session.last;
		vi.advanceTimersByTime(REST);
		first.onError({ code: 'CANCELLED', message: 'late' });
		first.onComplete(formant('provisional'));
		expect([r.ritual.phase, r.failed.length]).toEqual(['listening', 0]);
	});
	it('can be stopped in the breath: nothing is stored, and the second fry never starts', () => {
		const r = rig();
		toFirstEnd(r);
		vi.advanceTimersByTime(1000);
		expect(r.ritual.cancel()).toBe(true);
		vi.advanceTimersByTime(30_000);
		expect([r.session.starts.length, r.session.cancels, r.captured.length, r.failed.length]).toEqual([1, 0, 0, 1]);
	});
	it('can be stopped in the second fry, at the session too, and an error there stores nothing', () => {
		for (const end of ['cancel', 'error'] as const) {
			const r = rig();
			toFirstEnd(r);
			vi.advanceTimersByTime(REST);
			r.session.last.onStableFry();
			if (end === 'cancel') r.ritual.cancel();
			else r.session.last.onError({ code: 'NO_AUDIO_INPUT', message: 'm' });
			vi.advanceTimersByTime(30_000);
			expect([r.session.cancels, r.captured.length, r.failed.map(([, e]) => e.code)]).toEqual(end === 'cancel' ? [1, 0, ['CANCELLED']] : [0, 0, ['NO_AUDIO_INPUT']]);
		}
	});
	it('ticks through the breath, and never in either fry', () => {
		const at: number[] = [];
		let now = 0;
		vi.stubGlobal('AudioContext', class {
			state = 'running';
			currentTime = 0;
			destination = {};
			close() { return Promise.resolve(); }
			createOscillator() { return { type: '', frequency: { value: 0 }, connect: () => ({ connect() {} }), start() { at.push(now); }, stop() {} }; }
			createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
		});
		const r = rig({ ticks: true });
		toFirstEnd(r);
		at.length = 0;
		for (now = 1000; now <= 8000; now += 1000) vi.advanceTimersByTime(1000);
		expect(at).toEqual([1000, 2000, 3000, 4000]); // the first sounded as the breath began
	});
});
