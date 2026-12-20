/**
 * Lane 170 (Dann 2026-12-19 19:03 UTC): the test fry's count-in. The numbers are quoted here, not imported, so a silent change fails a test:
 * Breathe 3.0 s, three clicks at 0, 1, and 2 s, none at or after 3.0 s (the engine's measured window opens there), three dots that light with them.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { READINESS_PREP_MS, READINESS_CAPTURE_MS } from './engine/readiness';
import { READINESS_CLICKS, READINESS_CLICK_TIMES, readinessDotsLit } from './count-in';
import { createSoftTicks } from './soft-tick';

describe('the test fry count-in', () => {
	it('Breathe is 3.0 s and the fry window stays 3.0 s', () => {
		expect(READINESS_PREP_MS).toBe(3000);
		expect(READINESS_CAPTURE_MS).toBe(3000);
	});
	it('three clicks, at 0, 1, and 2 s, and none at or after the fry', () => {
		expect(READINESS_CLICKS).toBe(3);
		expect([...READINESS_CLICK_TIMES]).toEqual([0, 1000, 2000]);
		for (const at of READINESS_CLICK_TIMES) expect(at).toBeLessThan(READINESS_PREP_MS);
	});
	it('the dots light with the clicks', () => {
		expect(readinessDotsLit(-1)).toBe(0);
		expect(readinessDotsLit(0)).toBe(1);
		expect(readinessDotsLit(999)).toBe(1);
		expect(readinessDotsLit(1000)).toBe(2);
		expect(readinessDotsLit(2000)).toBe(3);
		expect(readinessDotsLit(3000)).toBe(3);
		expect(readinessDotsLit(Number.NaN)).toBe(0);
	});
});

/** A stand-in AudioContext that records what is scheduled and whether it was closed. */
class FakeCtx {
	static made: FakeCtx[] = [];
	state: 'running' | 'suspended' | 'closed' = 'suspended';
	currentTime = 10;
	destination = {};
	starts: number[] = [];
	constructor() {
		FakeCtx.made.push(this);
	}
	resume() {
		this.state = 'running';
		return Promise.resolve();
	}
	close() {
		this.state = 'closed';
		return Promise.resolve();
	}
	createGain() {
		return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (x: unknown) => x };
	}
	createOscillator() {
		const starts = this.starts;
		return { type: '', frequency: { value: 0 }, connect: (g: { connect: (d: unknown) => unknown }) => g, start: (t: number) => starts.push(t), stop() {} };
	}
}

describe('the soft tick', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		FakeCtx.made = [];
	});
	it('schedules on the audio clock, in the context made by prepare()', () => {
		vi.stubGlobal('AudioContext', FakeCtx);
		const t = createSoftTicks();
		t.prepare();
		for (const at of READINESS_CLICK_TIMES) t.tick(at / 1000);
		expect(FakeCtx.made).toHaveLength(1);
		expect(FakeCtx.made[0].state).toBe('running');
		expect(FakeCtx.made[0].starts).toEqual([10, 11, 12]);
	});
	it('close() silences what is scheduled (the context closes)', () => {
		vi.stubGlobal('AudioContext', FakeCtx);
		const t = createSoftTicks();
		t.prepare();
		t.tick(2);
		t.close();
		expect(FakeCtx.made[0].state).toBe('closed');
	});
	it('makes no sound when disabled, and never throws without audio', () => {
		vi.stubGlobal('AudioContext', FakeCtx);
		createSoftTicks(() => false).tick();
		expect(FakeCtx.made).toHaveLength(0);
		vi.stubGlobal('AudioContext', undefined);
		expect(() => createSoftTicks().tick()).not.toThrow();
	});
});
