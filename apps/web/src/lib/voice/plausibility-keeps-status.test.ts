/**
 * The guard's verdict describes and never demotes (Dann 2026-11-13, `docs/memory/PRODUCT.md`: the status is the measurement's own, and a neighbourhood
 * never demotes).
 */
import { afterEach, describe, it, expect, vi } from 'vitest';
import type { CalibratedFormant } from './engine/types';
import { withPlausibility } from './voices.svelte';

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

function build(voiceType: string, log = true) {
	vi.stubGlobal('location', { search: log ? '?voicelog=1' : '' });
	const info = vi.spyOn(console, 'info').mockImplementation(() => {});
	info.mockClear();
	return { fn: (v: 'i', f: CalibratedFormant) => withPlausibility(v, f, voiceType, {}, 'session'), info };
}
const reading = (f1: number, over: Partial<CalibratedFormant> = {}): CalibratedFormant => ({ f1, f2: 1700, confidence: 'high', reading: 'captured', source: 'measured-user', ...over });

describe('withPlausibility describes and never demotes', () => {
	it('an implausible reading stays Captured and carries plausibility "implausible"', () => {
		const { fn, info } = build('bass');
		const out = fn('i', reading(90));
		expect(out.plausibility).toBe('implausible');
		expect(out.reading).toBe('captured');
		expect(out.confidence).toBe('high');
		expect(info).toHaveBeenCalledTimes(1);
	});
	it('says the same with the log off, and prints nothing (audit i-F10)', () => {
		const { fn, info } = build('bass', false);
		const quiet = fn('i', reading(90));
		expect(info).not.toHaveBeenCalled();
		expect(quiet).toEqual(build('bass').fn('i', reading(90)));
	});
	it('a plausible reading is Captured with plausibility "plausible", and a Provisional one is left Provisional', () => {
		const { fn } = build('bass');
		expect(fn('i', reading(296))).toMatchObject({ plausibility: 'plausible', reading: 'captured' });
		expect(fn('i', reading(90, { reading: 'provisional', confidence: 'low' }))).toMatchObject({ plausibility: 'implausible', reading: 'provisional' });
	});
	it('a stand-in reading is returned as it came', () => {
		const { fn, info } = build('bass');
		const stand = reading(90, { source: 'bozeman-table' });
		expect(fn('i', stand)).toBe(stand);
		expect(info).not.toHaveBeenCalled();
	});
});
