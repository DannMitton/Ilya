/** The Getting ready screen's run: the steps it shows, what it records, and what is left when the singer walks away. */
import { describe, expect, it } from 'vitest';
import type { ReadinessHandlers } from './engine/session';
import type { ReadinessResult } from './engine/readiness';
import type { ReadinessRecord } from './profileStore';
import type { ReadinessLine } from './readiness-line.svelte';
import { createTestFry } from './test-fry.svelte';

const RESULT = (over: Partial<ReadinessResult> = {}, lively = false): ReadinessResult => ({
	room: { noiseFloor: 1e-8, signal: 1e-5, snrDb: lively ? 18 : 30, lively }, fryHeard: true, fryRateHz: 48, fryRange: 'clear', fryAccepted: true, fryFailed: [], fryUndecided: [], ...over
});

function rig() {
	const calls: string[] = [], records: ReadinessRecord[] = [];
	let handlers!: ReadinessHandlers, onFry!: () => void;
	const session = { startReadiness: (h: ReadinessHandlers) => ((handlers = h), calls.push('listen')), cancel: () => calls.push('cancel') };
	const line: ReadinessLine = { within: 0, beatsLit: 0, waiting: false, quiet: () => calls.push('quiet'), quietAgain: () => calls.push('quiet again'), countIn: (f) => (onFry = f), stop: (at) => calls.push(`stop ${at}`), destroy: () => calls.push('destroy') };
	const fry = createTestFry({ session: session as never, atStart: () => calls.push('visit'), record: (r) => records.push(r), line });
	return { fry, calls, records, h: () => handlers, toFry: () => onFry() };
}

describe('the test fry', () => {
	it('walks Quiet, Breathe, Fry, and a clear fry is done; the visit opens before the session is asked', () => {
		const r = rig();
		expect(r.fry.step).toBe('before');
		r.fry.start();
		expect(r.fry.step).toBe('quiet');
		expect(r.calls).toEqual(['stop 0', 'quiet', 'visit', 'listen']);
		r.h().onQuiet();
		expect(r.fry.step).toBe('breathe');
		r.toFry();
		expect([r.fry.step, r.fry.running]).toEqual(['fry', true]);
		r.h().onComplete(RESULT());
		expect([r.fry.step, r.fry.running, r.fry.marginal, r.fry.roomLively]).toEqual(['done', false, false, false]);
		expect(r.records).toHaveLength(1);
	});
	it('stays on Silence, and starts its line again, when the room is measured twice', () => {
		const r = rig();
		r.fry.start();
		r.h().onQuietAgain?.();
		expect([r.fry.step, r.calls.at(-1)]).toEqual(['quiet', 'quiet again']);
		r.h().onQuiet();
		expect(r.fry.step).toBe('breathe');
	});
	it('says a fry near the edge, and a lively room, of an accepted run only', () => {
		const r = rig();
		r.fry.start();
		r.h().onComplete(RESULT({ fryRange: 'marginal' }, true));
		expect([r.fry.marginal, r.fry.roomLively]).toEqual([true, true]);
		r.fry.start(); // Try again forgets the last run
		expect([r.fry.marginal, r.fry.roomLively]).toEqual([false, false]);
		r.h().onComplete(RESULT({ fryHeard: false }, true));
		expect([r.fry.step, r.fry.roomLively]).toEqual(['refused', false]);
	});
	it('tells no microphone from no fry', () => {
		const r = rig();
		r.fry.start();
		r.h().onError({ code: 'MIC_PERMISSION_DENIED', message: '' });
		expect(r.fry.step).toBe('no-mic');
		r.fry.start();
		r.h().onError({ code: 'EXTRACTION_FAILED', message: '' });
		expect(r.fry.step).toBe('refused');
	});
	it('leaving during a run ends it and records nothing; leaving at rest does nothing', () => {
		const r = rig();
		r.fry.leave();
		expect(r.calls).toEqual([]);
		r.fry.start();
		r.fry.leave();
		r.h().onError({ code: 'CANCELLED', message: '' });
		expect(r.fry.step).toBe('before');
		expect(r.calls.filter((c) => c === 'cancel')).toHaveLength(1);
		expect(r.records).toEqual([]);
	});
});
