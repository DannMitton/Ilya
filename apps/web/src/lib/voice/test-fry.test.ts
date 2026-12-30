/** The Getting ready screen's run: the steps it shows, what it records, and what is left when the singer walks away. */
import { describe, expect, it } from 'vitest';
import type { ReadinessHandlers } from './engine/session';
import type { ReadinessResult } from './engine/readiness';
import type { ReadinessRecord } from './profileStore';
import type { ReadinessLine } from './readiness-line.svelte';
import { createTestFry } from './test-fry.svelte';
import { say } from './circle/words';
import { t } from '$lib/i18n';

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

describe('the cue after a miss', () => {
	const LINES = { door: 'like an old door', pops: 'separate pops', bubbles: 'pop by pop' };
	const missed = (r: ReturnType<typeof rig>) => {
		r.fry.start();
		r.h().onComplete(RESULT({ fryHeard: false }));
		return r.fry.cues.now;
	};
	it('starts with the door, gives the next cue at each miss, and comes back to the door', () => {
		const r = rig();
		r.fry.cues.start(false);
		expect([missed(r), missed(r), missed(r), missed(r)]).toEqual(['door', 'pops', 'bubbles', 'door']);
		for (const [cue, words] of Object.entries(LINES)) expect(say(cue as 'door', 'en')).toContain(words);
	});
	it('starts with the second cue for a singer who met the door in the opening', () => {
		const r = rig();
		r.fry.cues.start(true);
		expect(r.fry.cues.now).toBe('door');
		expect([missed(r), missed(r), missed(r)]).toEqual(['pops', 'bubbles', 'door']);
	});
	it('starts with the second cue when the door already stood under a fry that was slow to come', () => {
		const r = rig();
		r.fry.cues.start(false);
		r.fry.cues.meet();
		expect(missed(r)).toBe('pops');
	});
	it('keeps the cue when there was no microphone, and after an accepted fry', () => {
		const r = rig();
		r.fry.cues.start(true);
		missed(r);
		r.fry.start();
		r.h().onError({ code: 'MIC_PERMISSION_DENIED', message: '' });
		r.fry.start();
		r.h().onComplete(RESULT());
		expect(r.fry.cues.now).toBe('pops');
	});
	it('says the opening’s line and the first cue in the same words', () => {
		for (const lang of ['en', 'fr'] as const) expect(say('door', lang)).toBe(t('opening.turnHow', lang));
	});
});
