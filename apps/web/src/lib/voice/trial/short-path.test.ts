import { describe, expect, it, vi } from 'vitest';
import { StubCaptureSession } from '../engine/stub';
import type { ReadinessResult } from '../engine/readiness';
import { EXAMPLE_SECONDS, exampleSamples } from './example-sound';
import { shortPathOn, TRIAL_LISTEN_MS } from './short-path';
import { say, TRIAL_WORDS, type TrialWord } from './words';

describe('the trial of the shorter path', () => {
	it('is off without its exact word in the address', () => {
		for (const s of ['', '?trial', '?trial=1', '?capture=stub', '?trial=vowel']) expect(shortPathOn(s)).toBe(false);
		expect(shortPathOn('?trial=vowels')).toBe(true);
	});
	it('says everything in both languages, with the vowel in the same lines, no em dash, and no "hold"', () => {
		for (const [key, { en, fr }] of Object.entries(TRIAL_WORDS)) {
			expect(en && fr, key).toBeTruthy();
			expect(en.includes('{v}'), key).toBe(fr.includes('{v}'));
			expect(`${en} ${fr}`, key).not.toMatch(/—|\bhold\b|sing your vowels/i);
		}
		expect(say('start' satisfies TrialWord, 'fr', { v: '[i]' })).toBe('Commencer [i]');
	});
	it('makes a stand-in sound that is finite, silent between its two halves, and never clips', () => {
		const sr = 16000;
		const x = exampleSamples(sr);
		expect(x.length).toBe(Math.floor(EXAMPLE_SECONDS * sr));
		const peak = (from: number, to: number) => x.slice(from * sr, to * sr).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
		expect(x.every(Number.isFinite)).toBe(true);
		expect(peak(0, EXAMPLE_SECONDS)).toBeCloseTo(0.6, 3);
		expect(peak(2.2, 2.6)).toBeLessThan(0.01);
		expect(peak(3, 4)).toBeGreaterThan(0.05);
	});
	it('ends the test at the first fry, and waits the whole time only when none comes', () => {
		vi.useFakeTimers();
		const run = (room: 'clear' | 'no-fry') => {
			const done: ReadinessResult[] = [];
			new StubCaptureSession(undefined, room).startReadiness({ onQuiet: () => {}, onComplete: (r) => done.push(r), onError: () => {} }, { prepMs: 0, captureMs: TRIAL_LISTEN_MS, endAtFry: true });
			vi.advanceTimersByTime(2100);
			const early = done.length;
			vi.advanceTimersByTime(9000);
			return [early, done.length];
		};
		expect(run('clear')).toEqual([1, 1]);
		expect(run('no-fry')).toEqual([0, 1]);
		vi.useRealTimers();
	});
});
