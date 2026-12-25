/**
 * Burg's method (N.200 path picker, Step 1, as amended by the desk's r2 of 2026-11-17). Three tests.
 *  1. Identity: `burg.ts` is the recursion of `tools/i-extractor-check/burg.py`'s `burg()`.
 *  2. Known poles: that recursion recovers the poles of a known filter from noise through it.
 *  3. Against `burg.py`: the same frames, and then the whole pipeline.
 * None is checked against Burg's pages (NOT ESTABLISHED, see `burg.ts`). `burg.py`'s answers are kept in `tools/n200-score/burg-reference.json`,
 * so all three run everywhere; where Python has numpy and scipy, a fourth asks it again.
 */
import { describe, it, expect } from 'vitest';
import { burgCoefficients, burgFrames, gaussianWindow, PREEMPH_HZ } from './burg';
import { KNOWN_POLES, KNOWN_SR, askBurg, burgReference, fryFrame, havePython, noiseRecord, rounded10k, thirteenTakes, quartiles, writeBurgReference } from '../../../../../../tools/n200-score/burg-fixtures';
import { SYNTH_SR } from './fry-synth';
import { median, polesOf } from './dsp';

const SLOW = 180_000;
const frame = () => fryFrame(PREEMPH_HZ, gaussianWindow);
if (process.env.BURG_WRITE) writeBurgReference(askBurg(frame()));
const REF = burgReference();

describe('Test 1: burg.ts is the recursion of burg.py', () => {
	const check = (x: Float64Array, sr: number, py: { a: number[]; freqs: number[] }) => {
		const mine = burgCoefficients(x, 10);
		expect(mine).toHaveLength(py.a.length);
		mine.forEach((v, i) => expect(Math.abs(v - py.a[i])).toBeLessThan(1e-9));
		const f = polesOf(mine, sr).map((p) => p.f);
		expect(f).toHaveLength(py.freqs.length);
		f.forEach((v, i) => expect(Math.abs(v - py.freqs[i])).toBeLessThan(0.01));
	};
	it('coefficients to 1e-9 and roots to 0.01 Hz on the Test 2 record of seed 1', () => check(noiseRecord(1), KNOWN_SR, REF.noise), SLOW);
	it('and on one windowed frame of a fry-synth take', () => check(frame(), 10000, REF.fry), SLOW);
});

describe('Test 2: known poles from noise through a known filter', () => {
	/* DESK DEFAULT bar, 1 percent of each pole's frequency on every one of 20 records (seeds 1 to 20 of `noiseRecord`: `rng(seed)` uniform noise,
	   mapped to [-1, 1), through the filter, 1,000 samples dropped, 80,000 kept). The desk measured at most 0.48 percent over 400 records. The
	   recursion and the roots only: no resampling, no pre-emphasis, no window. */
	it('every pole within 1 percent of its true frequency on all 20 records', () => {
		for (let seed = 1; seed <= 20; seed++) {
			const got = polesOf(burgCoefficients(noiseRecord(seed), 10), KNOWN_SR);
			expect(got, `seed ${seed}`).toHaveLength(5);
			got.forEach((p, i) => expect(Math.abs(p.f - KNOWN_POLES[i].f) / KNOWN_POLES[i].f, `seed ${seed}, pole ${KNOWN_POLES[i].f} Hz`).toBeLessThan(0.01));
		}
	}, SLOW);
});

describe('Test 3: against burg.py, on 13 takes', () => {
	const takes = () => thirteenTakes().map((t, n) => ({ ...t, ref: REF.takes[n] }));

	it('the kept answers are for these takes', () => expect(REF.takes.map((t) => t.seed)).toEqual(thirteenTakes().map((t) => t.seed)));

	it('item 1, the same input: equal frame counts, and the quartiles of F1 and F2 within 0.1 Hz, on every take', () => {
		const misses: string[] = [];
		for (const { seed, y, ref } of takes()) {
			const frames = burgFrames(rounded10k(y).x, 10000, 5000);
			const f1 = quartiles(frames.filter((fr) => fr.poles.length >= 1).map((fr) => fr.poles[0].f));
			const f2 = quartiles(frames.filter((fr) => fr.poles.length >= 2).map((fr) => fr.poles[1].f));
			if (frames.length !== ref.frames) misses.push(`seed ${seed}: frames ${frames.length} vs ${ref.frames}`);
			for (let i = 0; i < 3; i++) {
				if (Math.abs(f1[i] - ref.f1[i]) > 0.1) misses.push(`seed ${seed}: F1 q${i} ${f1[i]} vs ${ref.f1[i]}`);
				if (Math.abs(f2[i] - ref.f2[i]) > 0.1) misses.push(`seed ${seed}: F2 q${i} ${f2[i]} vs ${ref.f2[i]}`);
			}
		}
		expect(misses).toEqual([]);
	}, SLOW);

	it('item 2, the whole pipeline at 5000 Hz (burg.py fixed ceiling, :28): fR1 medians within 3 percent on every take', () => {
		const misses: string[] = [];
		for (const { seed, y, ref } of takes()) {
			const m = median(burgFrames(y, SYNTH_SR, 5000).filter((fr) => fr.poles.length >= 1).map((fr) => fr.poles[0].f));
			if (Math.abs(m - ref.wholeF1) / ref.wholeF1 >= 0.03) misses.push(`seed ${seed}: fR1 ${m.toFixed(1)} vs ${ref.wholeF1.toFixed(1)}`);
		}
		expect(misses).toEqual([]);
	}, SLOW);
});

describe('the kept answers', () => {
	it.skipIf(!havePython)('are what burg.py gives today (needs python3 with numpy and scipy)', () => {
		const flat = (r: typeof REF) => [...r.noise.a, ...r.noise.freqs, ...r.fry.a, ...r.fry.freqs, ...r.takes.flatMap((t) => [t.frames, ...t.f1, ...t.f2, t.wholeF1])];
		const now = flat(askBurg(frame())), kept = flat(REF);
		expect(now).toHaveLength(kept.length);
		now.forEach((v, i) => expect(Math.abs(v - kept[i]), `figure ${i}`).toBeLessThan(1e-6));
	}, SLOW);
});
