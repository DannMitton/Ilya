/**
 * The slur's curve and law (A8, brief r3 done-when 8: "A new unit test pins the curve function").
 */
import { describe, expect, it } from 'vitest';
import { slurControls, slurCurve, slurInsets, slurLawSp, slurShapeAt, SLUR_RISE_CAP_SP, SLUR_RISE_PER_H, SLUR_SKEWS, type SlurArc } from './slur-curve';
import { slurArcOutline } from './arc-outline';
import { slurInkOf } from './slur-path.test-support';

const arc: SlurArc = { x1: 10, y1: 80, x2: 130, y2: 70, h: -12 };

describe('the curve', () => {
	it('stands 0.75h from its chord at the middle, and meets its ends', () => {
		const c = slurCurve(arc);
		expect(c.offsetAt(70)).toBeCloseTo(SLUR_RISE_PER_H * arc.h, 9);
		expect(c.yAt(10)).toBeCloseTo(80, 9);
		expect(c.yAt(130)).toBeCloseTo(70, 9);
		expect(slurShapeAt(0.5)).toBeCloseTo(0.75, 9);
	});

	it('meets a given constraint exactly when h is the constraint’s gap over its shape value', () => {
		const x = 112;
		const t = (x - arc.x1) / (arc.x2 - arc.x1);
		const chord = arc.y1 + (arc.y2 - arc.y1) * t;
		const lvl = chord - 9; // nine px above the chord
		const h = (lvl - chord) / slurShapeAt(t);
		expect(slurCurve({ ...arc, h }).yAt(x)).toBeCloseTo(lvl, 6);
	});

	it('at f = 1/3 is the quadratic it replaced', () => {
		const third = 1 / 3;
		// The quadratic with its control `D` above the chord's midpoint rises D/2; the cubic at f = 1/3 with h = 2D/3 is the same curve.
		const D = (3 * arc.h) / 2;
		for (let i = 0; i <= 20; i++) {
			const t = i / 20;
			const x = arc.x1 + (arc.x2 - arc.x1) * t; // the quadratic's x is linear in t
			const quad = (1 - t) * arc.y1 + t * arc.y2 + 2 * t * (1 - t) * D;
			expect(slurCurve(arc, third).yAt(x)).toBeCloseTo(quad, 6);
		}
	});

	it('reports its outermost point, ends included', () => {
		const c = slurCurve(arc);
		let lowest = Infinity;
		for (let x = arc.x1; x <= arc.x2; x += 0.01) lowest = Math.min(lowest, c.yAt(x));
		expect(c.apex).toBeCloseTo(lowest, 2);
	});

	it('draws midThick of ink at the middle and endThick at each end, thickest at the middle', () => {
		const ink = slurInkOf(slurArcOutline(arc.x1, arc.y1, arc.x2, arc.y2, arc.h, 1.4, 0.3));
		expect(ink.mid).toBeCloseTo(1.4, 2);
		expect(ink.end).toBeCloseTo(0.3, 2);
		expect(ink.peak).toBeCloseTo(ink.mid, 2);
	});
});

describe('the skew (the peak follows the line)', () => {
	it.each(SLUR_SKEWS)('skew %s puts the peak at 0.5 + 0.75 skew of the span, 0.75h from the chord', (skew) => {
		const [f1, f2] = slurInsets(skew);
		let best = 0;
		let at = 0;
		for (let i = 0; i <= 4000; i++) {
			const v = slurShapeAt(i / 4000, f1, f2);
			if (v > best) { best = v; at = i / 4000; }
		}
		expect(best).toBeCloseTo(0.75, 6);
		expect(at).toBeCloseTo(0.5 + 0.75 * skew, 3);
	});

	it('keeps both controls h from the chord, so the curve bows one way', () => {
		for (const skew of SLUR_SKEWS) {
			const [ax, ay, bx, by] = slurControls({ ...arc, skew });
			const chordAt = (x: number): number => arc.y1 + ((arc.y2 - arc.y1) * (x - arc.x1)) / (arc.x2 - arc.x1);
			expect(ay - chordAt(ax)).toBeCloseTo(arc.h, 9);
			expect(by - chordAt(bx)).toBeCloseTo(arc.h, 9);
		}
	});

	it('steepens the end the peak moves toward', () => {
		const [, , bx, by] = slurControls({ ...arc, skew: 0.06 });
		const [, , bx0, by0] = slurControls(arc);
		const right = (y: number, x: number): number => (y - arc.y2) / (arc.x2 - x);
		expect(Math.abs(right(by, bx))).toBeGreaterThan(Math.abs(right(by0, bx0)));
	});

	it('draws midThick of ink at the peak with a skew', () => {
		const ink = slurInkOf(slurArcOutline(arc.x1, arc.y1, arc.x2, arc.y2, arc.h, 1.4, 0.3, 0.06));
		expect(ink.end).toBeCloseTo(0.3, 2);
		expect(ink.peak).toBeCloseTo(1.4, 2);
	});
});

describe('the law', () => {
	it('is concave, never above the cap, and draws the brief’s ranges', () => {
		for (let s = 0.5; s < 60; s += 0.5) {
			expect(slurLawSp(s)).toBeLessThanOrEqual(SLUR_RISE_CAP_SP);
			expect(slurLawSp(s - 0.5) + slurLawSp(s + 0.5)).toBeLessThanOrEqual(2 * slurLawSp(s) + 1e-12);
		}
		for (const s of [2.6, 2.65, 2.7]) {
			expect(slurLawSp(s)).toBeGreaterThanOrEqual(0.7);
			expect(slurLawSp(s)).toBeLessThanOrEqual(0.85);
		}
		for (let s = 2; s < 3.6; s += 0.1) {
			expect(slurLawSp(s)).toBeGreaterThanOrEqual(0.65);
			expect(slurLawSp(s)).toBeLessThanOrEqual(1.0);
		}
		expect(slurLawSp(9.5)).toBeGreaterThanOrEqual(1.15);
		expect(slurLawSp(9.5)).toBeLessThanOrEqual(1.5);
	});
});
