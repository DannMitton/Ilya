/**
 * N.204 lane 125, step 5b (entry 17, defect D7): a dead input found at analysis time releases the microphone inside a
 * visit. The contract (`session.ts`): inside a visit only `closeVisit()` and a microphone failure (`MIC_FAILURES`)
 * release the stream and the context. `finish` reported `runCapture`'s `NO_AUDIO_INPUT` without the forced release,
 * so the microphone stayed live. The analysis is mocked, so each take ends the way the test asks. `live.test.ts` is
 * untouched; the fakes below are its own, copied.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveCaptureSession } from './live';
import { synthFry, SYNTH_SR } from './fry-synth';
import type { CaptureHandlers } from './session';
import type { CaptureError } from './errors';
import type { CaptureOutcome } from './analyze';

const analysis = vi.hoisted(() => ({ next: null as null | (() => CaptureOutcome) }));
vi.mock('./analyze', async (original) => {
	const real = await original<typeof import('./analyze')>();
	return { ...real, runCapture: (...args: Parameters<typeof real.runCapture>) => (analysis.next ? analysis.next() : real.runCapture(...args)) };
});

interface FakeTrack {
	readyState: 'live' | 'ended';
	label: string;
	stop(): void;
	getSettings(): object;
}
class FakeCtx {
	static all: FakeCtx[] = [];
	/** A test sets this to start the next contexts suspended, and `holdResume` to keep their `resume()` pending until `releaseResume()`. */
	static startSuspended = false;
	static holdResume = false;
	static releaseResume: (() => void) | null = null;
	sampleRate = SYNTH_SR;
	state: 'running' | 'suspended' | 'closed' = FakeCtx.startSuspended ? 'suspended' : 'running';
	destination = {};
	resumes = 0;
	node: { onaudioprocess: ((ev: unknown) => void) | null; connect(): void; disconnect(): void } | null = null;
	constructor() {
		FakeCtx.all.push(this);
	}
	resume() {
		this.resumes++;
		if (FakeCtx.holdResume) {
			return new Promise<void>((done) => {
				FakeCtx.releaseResume = () => {
					this.state = 'running';
					done();
				};
			});
		}
		this.state = 'running';
		return Promise.resolve();
	}
	close() {
		this.state = 'closed';
		return Promise.resolve();
	}
	createMediaStreamSource() {
		return { connect() {}, disconnect() {} };
	}
	createGain() {
		return { gain: { value: 1 }, connect() {}, disconnect() {} };
	}
	createScriptProcessor() {
		this.node = { onaudioprocess: null, connect() {}, disconnect() {} };
		return this.node;
	}
}

let tracks: FakeTrack[];
let getUserMedia: ReturnType<typeof vi.fn>;

beforeEach(() => {
	vi.useFakeTimers();
	vi.spyOn(console, 'info').mockImplementation(() => {});
	FakeCtx.all = [];
	FakeCtx.startSuspended = false;
	FakeCtx.holdResume = false;
	FakeCtx.releaseResume = null;
	tracks = [];
	getUserMedia = vi.fn(async () => {
		const t: FakeTrack = { readyState: 'live', label: 'fake', stop() { t.readyState = 'ended'; }, getSettings: () => ({}) };
		tracks.push(t);
		return { getTracks: () => [t], getAudioTracks: () => [t] };
	});
	vi.stubGlobal('AudioContext', FakeCtx);
	Object.defineProperty(globalThis.navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

const FRY = () => synthFry({ formants: [270, 700, 2300, 3000, 3700], bandwidths: [60, 90, 120, 180, 250], rate: 50, jitter: 0.03, seed: 5, durationS: 6 });
const SILENCE = new Float32Array(4096);

/** Feeds the live tap `seconds` of `source` from `at`, in 4096-sample blocks, advancing the clock as the audio would arrive. Returns the new offset. */
async function feed(ctx: FakeCtx, source: Float64Array | null, at: number, seconds: number): Promise<number> {
	const blocks = Math.round((seconds * SYNTH_SR) / 4096);
	let off = at;
	for (let b = 0; b < blocks; b++) {
		const data = source ? Float32Array.from(source.subarray(off % (source.length - 4096), (off % (source.length - 4096)) + 4096)) : SILENCE;
		ctx.node?.onaudioprocess?.({ inputBuffer: { getChannelData: () => data } });
		off += 4096;
		await vi.advanceTimersByTimeAsync((4096 / SYNTH_SR) * 1000);
	}
	return off;
}

interface Run {
	events: string[];
	errors: CaptureError[];
	handlers: CaptureHandlers;
}
function run(): Run {
	const r: Run = {
		events: [],
		errors: [],
		handlers: {
			onStableFry: () => r.events.push('fry'),
			onComplete: () => r.events.push('complete'),
			onError: (e) => {
				r.events.push('error:' + e.code);
				r.errors.push(e);
			}
		}
	};
	return r;
}
const ctxNow = () => FakeCtx.all[FakeCtx.all.length - 1];
const startAndSettle = async (s: LiveCaptureSession, r: Run) => {
	s.start('i', 'bass', r.handlers);
	await vi.advanceTimersByTimeAsync(10);
};
/** One whole take: audio until the gate accepts, then the sweep, then the end. */
async function take(s: LiveCaptureSession, r: Run, source = FRY()) {
	await startAndSettle(s, r);
	let at = await feed(ctxNow(), source, 0, 1.6);
	expect(r.events).toContain('fry');
	at = await feed(ctxNow(), source, at, 3.2);
	expect(r.events.some((e) => e === 'complete' || e.startsWith('error:'))).toBe(true);
}

const GUARD = {} as never;
const ENDINGS: Array<[string, () => CaptureOutcome]> = [
	['NO_AUDIO_INPUT', () => ({ outcome: 'error', error: { code: 'NO_AUDIO_INPUT', message: 'no audio input' } })],
	['SAMPLE_TOO_SHORT', () => ({ outcome: 'error', error: { code: 'SAMPLE_TOO_SHORT', message: 'buffer too short', actualMs: 1, minimumMs: 2 } })],
	['a thrown analysis', () => { throw new Error('boom'); }],
	['a reprompt', () => ({ outcome: 'reprompt', reason: 'not-fry', failed: ['x'], guard: GUARD })],
];

describe('step 5b: an analysis that finds no input', () => {
	afterEach(() => {
		analysis.next = null;
	});

	it('inside a visit, NO_AUDIO_INPUT from the analysis stops every track, closes the context, and reports once', async () => {
		const s = new LiveCaptureSession('shipped');
		s.openVisit();
		analysis.next = ENDINGS[0][1];
		const r = run();
		await take(s, r);
		expect(r.errors.map((e) => e.code)).toEqual(['NO_AUDIO_INPUT']);
		expect(tracks.every((t) => t.readyState === 'ended')).toBe(true);
		expect(ctxNow().state).toBe('closed');
	});

	it.each(ENDINGS.slice(1))('inside a visit, %s keeps the track live, and the next take does not call getUserMedia', async (_label, ending) => {
		const s = new LiveCaptureSession('shipped');
		s.openVisit();
		analysis.next = ending;
		const r = run();
		await take(s, r);
		expect(r.errors).toHaveLength(1);
		expect(tracks[0].readyState).toBe('live');
		analysis.next = null;
		await take(s, run());
		expect(getUserMedia).toHaveBeenCalledTimes(1);
	});

	it.each(ENDINGS)('outside a visit, %s stops every track, as today', async (_label, ending) => {
		const s = new LiveCaptureSession('shipped');
		analysis.next = ending;
		const r = run();
		await take(s, r);
		expect(r.errors).toHaveLength(1);
		expect(tracks.every((t) => t.readyState === 'ended')).toBe(true);
	});
});
