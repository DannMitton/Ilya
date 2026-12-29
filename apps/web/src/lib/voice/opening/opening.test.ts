import { afterEach, describe, expect, it, vi } from 'vitest';
import { stringKeys, t } from '$lib/i18n';
import { FRY_AT, playExample } from './example-sound';
import { outline, shapeAt } from './outline';

interface Fake { currentTime: number; paused: number; onended?: () => void; ontimeupdate?: () => void }
function fakeAudio(play: () => Promise<void>): () => Fake {
	let made: Fake;
	vi.stubGlobal('Audio', class { currentTime = 0; paused = 0; play = play; pause() { this.paused++; } constructor(readonly src: string) { made = this; } });
	return () => made;
}
afterEach(() => vi.unstubAllGlobals());

describe('VOICE’s opening', () => {
	it('names the fry once as it begins, and ends once', () => {
		const audio = fakeAudio(() => Promise.resolve());
		const [fry, end] = [vi.fn(), vi.fn()];
		playExample(fry, end);
		audio().ontimeupdate?.();
		expect(fry).not.toHaveBeenCalled();
		audio().currentTime = FRY_AT;
		audio().ontimeupdate?.();
		audio().ontimeupdate?.();
		audio().onended?.();
		audio().onended?.();
		expect([fry.mock.calls.length, end.mock.calls.length]).toEqual([1, 1]);
	});
	it('says nothing more once stopped, and passes to the singer’s turn where it cannot play', async () => {
		const audio = fakeAudio(() => Promise.resolve());
		const end = vi.fn();
		playExample(vi.fn(), end)();
		audio().onended?.();
		expect([end.mock.calls.length, audio().paused]).toEqual([0, 1]);
		fakeAudio(() => Promise.reject(new Error('refused')));
		playExample(vi.fn(), end);
		await vi.waitFor(() => expect(end).toHaveBeenCalledTimes(1));
	});
	it('begins on a squircle and ends on a true circle', () => {
		expect(shapeAt(0).n).toBeCloseTo(5);
		expect(shapeAt(1).n).toBeCloseTo(2);
		const far = outline(shapeAt(1).n, shapeAt(1).r).match(/[\d.]+ [\d.]+/g)!.map((p) => p.split(' ').map(Number)).map(([x, y]) => Math.hypot(x - 100, y - 100));
		expect(Math.max(...far) - Math.min(...far)).toBeLessThan(0.02);
	});
	it('says everything in both languages, with no em dash, no "hold", and no "sing your vowels"', () => {
		const keys = stringKeys().filter((k) => k.startsWith('opening.'));
		expect(keys).toHaveLength(11);
		for (const k of keys) {
			expect(t(k, 'fr'), k).not.toBe(t(k, 'en'));
			expect(`${t(k, 'en')} ${t(k, 'fr')}`, k).not.toMatch(/—|\bhold\b|sing your vowels/i);
		}
	});
});
