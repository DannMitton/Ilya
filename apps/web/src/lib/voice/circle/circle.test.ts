/** The breathing circle's decisions: its motion, its pace, its words, and the take it runs (ratified by Dann 2026-12-29). */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCaptureRitual } from '../capture-ritual.svelte';
import type { CaptureHandlers, CaptureSession } from '../engine/session';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { ARRIVAL_S, discPath, progress } from '../chart/arrival';
import { CIRCLE_PACE, circleOn } from './circle-on';
import { BAND, FULL, ROSE, hueAt, poseAt, roundSeconds, travelled, wordFade, type Moment } from './motion';
import { say } from './words';

const m = (o: Partial<Moment>): Moment => ({ phase: 'idle', take: null, frys: 2, landed: null, since: 0, reduced: false, ...o });
const at = (phase: Moment['phase'], part: NonNullable<Moment['take']>['part'], within: number, o: Partial<Moment> = {}) => m({ phase, take: { part, within, holding: false }, ...o });

describe('the circle', () => {
	it('is the recording screen, and the earlier one stays behind its address', () => {
		expect(circleOn('')).toBe(true);
		expect(circleOn('?recording=earlier')).toBe(false);
	});

	it('goes round in 18 seconds with two frys, and in 12 with one: 2, 4, 2, 4, 2, 4', () => {
		expect(roundSeconds(2)).toBe(18);
		expect(roundSeconds(1)).toBe(12);
		expect(travelled({ part: 'sing', within: 0.5, holding: false }, 2)).toBeCloseTo(4 / 18);
		expect(travelled({ part: 'fry2', within: 1, holding: false }, 2)).toBe(1);
	});

	it('draws yellow for a breath, green for sound, red for silence', () => {
		const [breath, sing, silence, fry] = [1, 4, 7, 10].map((s) => hueAt(s / 18, 2));
		expect(breath[0]).toBeGreaterThan(breath[2]);
		expect(breath[1]).toBeGreaterThan(150);
		expect(sing[1]).toBeGreaterThan(sing[0]);
		expect(silence[0]).toBeGreaterThan(2 * silence[1]);
		expect(fry).toEqual(sing);
	});

	it('swells with the breath, stays full through the sung vowel, and empties for the silence', () => {
		expect(poseAt(at('breathe', 'breathe', 0)).r).toBeLessThan(40);
		expect(poseAt(at('breathe', 'breathe', 1)).r).toBe(FULL);
		for (const w of [0, 0.5, 1]) expect(poseAt(at('sing', 'sing', w)).r).toBe(FULL);
		expect(poseAt(at('shape', 'shape', 0.5)).r).toBeLessThan(25);
	});

	it('pulses only while a steady fry is heard, and never under reduced motion', () => {
		expect(poseAt(at('listening', 'fry', 0.2)).pulse).toBe(0);
		expect(poseAt(at('sweep', 'fry', 0.6)).pulse).toBe(1);
		expect(poseAt(at('sweep', 'fry', 0.6, { reduced: true })).pulse).toBe(0);
	});

	it('locks in only for a vowel that was kept with no doubt', () => {
		expect(poseAt(m({ phase: 'landing', landed: 'lock', since: 0.5 })).r).toBeGreaterThan(FULL);
		for (const landed of ['apart', 'miss'] as const) expect(poseAt(m({ phase: 'landing', landed, since: 0.5 })).r).toBe(FULL);
		expect(poseAt(m({ phase: 'landing', landed: 'lock', since: 0.45 })).band).toBeGreaterThan(BAND);
	});

	it('fades a stage’s word as the stage ends', () => {
		expect(wordFade(at('sing', 'sing', 0.5))).toBe(1);
		expect(wordFade(at('sing', 'sing', 1))).toBe(0);
		expect(wordFade(at('sing', 'sing', 1, { reduced: true }))).toBe(1);
	});

	it('ends as the chart’s own outline, from the circle as it stood, and the ovals and the axes come last', () => {
		const circle = { x: 100, y: 100, r: 79 };
		const square = [[10, 10], [210, 10], [210, 110], [10, 110]] as const;
		const nums = (d: string) => d.match(/-?[\d.]+/g)!.map(Number);
		expect(nums(discPath(circle, square, 0)).slice(0, 2)).toEqual([179, 100]);
		const end = nums(discPath(circle, square, 1));
		expect([Math.min(...end), Math.max(...end)]).toEqual([10, 210]);
		expect(progress(1.4)).toMatchObject({ disc: 1, outline: 0, ground: 0, page: 0 });
		expect(progress(ARRIVAL_S)).toMatchObject({ disc: 1, outline: 1, ground: 1, page: 1 });
		expect(progress(ARRIVAL_S).vowel(9)).toBe(1);
	});

	it('uses the app’s own roses', () => {
		const css = readFileSync('src/app.css', 'utf8');
		for (const [name, value] of Object.entries(ROSE)) expect(css.toLowerCase()).toMatch(new RegExp(`--rose${name === 'rose' ? '' : `-${name}`}:\\s*${value.toLowerCase()}`));
	});

	it('says the number of vowels left, in both languages, with no blank unfilled', () => {
		expect(say('plenty2', 'en', { rest: '[ɪ] and [ʌ]' })).toContain('remaining two');
		expect(say('plenty1', 'fr', { rest: '[ʌ]' })).toContain('la voyelle restante');
		for (const l of ['en', 'fr'] as const) expect(say('record', l, { v: 'x' })).not.toContain('{');
	});
});

describe('the circle’s take', () => {
	beforeEach(() => void vi.useFakeTimers());
	afterEach(() => void vi.useRealTimers());
	const reading = { f1: 300, f2: 1700, confidence: 'high', reading: 'captured', source: 'measured-user' } as CalibratedFormant;

	function take() {
		let handlers: CaptureHandlers | null = null;
		const session = { start: (_: Vowel, h: CaptureHandlers) => void (handlers = h), cancel: vi.fn(), prime: vi.fn() } as unknown as CaptureSession;
		const onCaptured = vi.fn();
		const ritual = createCaptureRitual({ session, reducedMotion: () => false, ticks: false, pace: CIRCLE_PACE, onCaptured });
		ritual.begin('i', 2);
		const fry = () => {
			vi.advanceTimersByTime(1000);
			handlers!.onStableFry?.();
			vi.advanceTimersByTime(3000);
			handlers!.onComplete(reading);
		};
		return { ritual, onCaptured, fry };
	}

	it('breathes 2 s between the frys, rests 2 s, and only then says what became of the take: 20 s in all', () => {
		const { ritual, onCaptured, fry } = take();
		const t0 = Date.now();
		vi.advanceTimersByTime(8000);
		expect(ritual.phase).toBe('listening');
		fry();
		expect(ritual.phase).toBe('rest');
		vi.advanceTimersByTime(2000);
		expect(ritual.phase).toBe('listening');
		fry();
		expect(ritual.phase).toBe('settling');
		expect(onCaptured).not.toHaveBeenCalled();
		vi.advanceTimersByTime(2000);
		expect(ritual.phase).toBe('landing');
		expect(onCaptured).toHaveBeenCalledOnce();
		expect(Date.now() - t0).toBe(20_000);
		vi.advanceTimersByTime(CIRCLE_PACE.dwellMs);
		expect(ritual.phase).toBe('idle');
	});

	it('keeps nothing from a take stopped while it rests', () => {
		const { ritual, onCaptured, fry } = take();
		vi.advanceTimersByTime(8000);
		fry();
		vi.advanceTimersByTime(2000);
		fry();
		expect(ritual.cancel()).toBe(true);
		vi.advanceTimersByTime(10_000);
		expect(onCaptured).not.toHaveBeenCalled();
	});
});
