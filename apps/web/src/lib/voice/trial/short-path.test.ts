import { describe, expect, it, vi } from 'vitest';
import { StubCaptureSession } from '../engine/stub';
import type { ReadinessResult } from '../engine/readiness';
import { playExample } from './example-sound';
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
	it('the example reports its end once, whether it ends, is stopped, or cannot play', async () => {
		let audio: { onended?: () => void; paused: number } = { paused: 0 };
		let play = () => Promise.resolve();
		vi.stubGlobal('Audio', class { paused = 0; play = () => play(); pause() { this.paused++; } constructor(readonly src: string) { audio = this; } });
		const ended = vi.fn();
		const stop = playExample(ended);
		await Promise.resolve();
		expect(ended).not.toHaveBeenCalled();
		stop();
		audio.onended?.();
		expect([ended.mock.calls.length, audio.paused]).toEqual([1, 1]);
		play = () => Promise.reject(new Error('refused'));
		const refused = vi.fn();
		playExample(refused);
		await vi.waitFor(() => expect(refused).toHaveBeenCalledTimes(1));
		vi.unstubAllGlobals();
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
