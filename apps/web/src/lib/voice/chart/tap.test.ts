/**
 * N.203 lane 59 Step 5, inverted by N.204 item 6: the dots are the targets. A tap focuses the vowel whose dot is nearest, if it lies within the tap radius;
 * where two dots' circles overlap the nearer wins; a tap clear of every dot answers null (the screen widens the view on it); the tap is read against the
 * view as it stands; a client point maps to chart units through the letterbox, and a box gives the scale the radius is converted by. And the screen's rule
 * for a tap on a vowel, from the button or the chart: it focuses at rest, ends the dwell, and does nothing during a take; a tap clear of every dot acts only at rest (`clearTapEffect`, tested in `screen-logic.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import { buildChartModel } from './model';
import { project, zoomTarget } from './geometry';
import { CHART_W, CHART_H } from './model';
import { barAcross, chartPoint, chartScale, NO_ZONE_BAR_UNITS, TAP_RADIUS_PX, vowelForTap, zoneEllipse } from './tap';
import { focusFromDwell, tapEffect } from './screen-logic';
import type { CalibratedFormant, Vowel } from '../engine/types';

const READING = (f1: number, f2: number): CalibratedFormant => ({ f1, f2, confidence: 'high', f2Quality: 'clear', reading: 'captured', source: 'measured-user', plausibility: 'plausible' }) as CalibratedFormant;
const model = buildChartModel({}, 'bass');
const at = (v: Vowel) => {
	const p = model.placeholders.find((d) => d.vowel === v)!;
	return project(model.full, CHART_W, CHART_H, p.f1, p.f2);
};
/** The radius in chart units at the frame's own width (484 CSS px, scale 1). */
const R = TAP_RADIUS_PX;
const tap = (x: number, y: number, m = model, view = m.full, radius = R) => vowelForTap(x, y, view, CHART_W, CHART_H, m.zones, m.sung, m.placeholders, radius);
const dist = (v: Vowel, x: number, y: number) => {
	const p = at(v);
	return Math.hypot(p.x - x, p.y - y);
};

describe('a tap on the chart', () => {
	it('on a placeholder focuses that vowel', () => {
		for (const v of ['i', 'u', 'a'] as Vowel[]) {
			const p = at(v);
			expect(tap(p.x, p.y), v).toBe(v);
		}
	});

	it('where two dots’ circles overlap, the nearer dot wins', () => {
		let found = 0;
		for (let x = 0; x < CHART_W; x += 3) {
			for (let y = 0; y < CHART_H; y += 3) {
				const near = model.zones.map((z) => z.vowel).filter((v) => dist(v, x, y) <= R);
				if (near.length < 2) continue;
				const nearest = [...near].sort((a, b) => dist(a, x, y) - dist(b, x, y))[0];
				expect(tap(x, y), `${x},${y}`).toBe(nearest);
				found++;
			}
		}
		expect(found, 'the chart has overlapping circles to test').toBeGreaterThan(20);
	});

	it('a point inside overlapping zones but outside every dot’s circle answers null (the zone rule is gone)', () => {
		let found = 0;
		for (let x = 0; x < CHART_W; x += 3) {
			for (let y = 0; y < CHART_H; y += 3) {
				const hits = model.zones.filter((z) => {
					const e = zoneEllipse(z, model.full, CHART_W, CHART_H);
					return ((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2 <= 1;
				});
				if (hits.length < 2 || hits.some((z) => dist(z.vowel, x, y) <= R) || model.zones.some((z) => dist(z.vowel, x, y) <= R)) continue;
				expect(tap(x, y), `${x},${y}`).toBeNull();
				found++;
			}
		}
		expect(found, 'the chart has such points to test').toBeGreaterThan(20);
	});

	it('clear of every dot, outside the radius, answers null; just inside the radius it answers the vowel', () => {
		expect(tap(1, 1)).toBeNull();
		expect(tap(CHART_W - 1, CHART_H - 1)).toBeNull();
		const p = at('u');
		const sideways = (d: number) => tap(p.x + (p.x < CHART_W / 2 ? d : -d), p.y);
		expect(sideways(R - 1)).toBe('u');
		expect(sideways(R + 40)).not.toBe('u');
	});

	it('uses a sung dot where a vowel has one, not its placeholder', () => {
		const ph = model.placeholders.find((d) => d.vowel === 'i')!;
		const m = buildChartModel({ i: READING(ph.f1 * 1.02, ph.f2 * 0.97) }, 'bass'); // a reading a little off its placeholder, inside the zone
		const d = m.sung.find((s) => s.vowel === 'i')!;
		const p = project(m.full, CHART_W, CHART_H, d.f1, d.f2!);
		expect(tap(p.x, p.y, m)).toBe('i');
	});

	it('answers a sung dot even where it lies outside its own zone (a constructed reading)', () => {
		const m = buildChartModel({ u: READING(700, 1250) }, 'bass'); // [u]'s reading placed among the open vowels, far outside [u]'s zone
		const d = m.sung.find((s) => s.vowel === 'u')!;
		const z = m.zones.find((q) => q.vowel === 'u')!;
		const e = zoneEllipse(z, m.full, CHART_W, CHART_H);
		const p = project(m.full, CHART_W, CHART_H, d.f1, d.f2!);
		expect(((p.x - e.cx) / e.rx) ** 2 + ((p.y - e.cy) / e.ry) ** 2, 'the dot is outside its zone').toBeGreaterThan(1);
		expect(tap(p.x, p.y, m)).toBe('u');
	});

	it('a reading with no fR2 is a bar, and its target is the bar’s midpoint: the zone’s centre at its fR1', () => {
		const ph = model.placeholders.find((d) => d.vowel === 'e')!;
		const m = buildChartModel({ e: { ...READING(ph.f1, ph.f2), f2: undefined } as unknown as CalibratedFormant }, 'bass');
		const d = m.sung.find((s) => s.vowel === 'e')!;
		expect(d.f2, 'the model carries no fR2 for it').toBeUndefined();
		const e = zoneEllipse(m.zones.find((q) => q.vowel === 'e')!, m.full, CHART_W, CHART_H);
		const y = project(m.full, CHART_W, CHART_H, d.f1, 1).y;
		expect(tap(e.cx, y, m)).toBe('e');
	});

	it('is read against the view as it stands: a zoomed view hits what is drawn', () => {
		const zone = model.zones.find((z) => z.vowel === 'e')!;
		const zoomed = zoomTarget(model.full, zone);
		const p = project(zoomed, CHART_W, CHART_H, model.placeholders.find((d) => d.vowel === 'e')!.f1, model.placeholders.find((d) => d.vowel === 'e')!.f2);
		expect(vowelForTap(p.x, p.y, zoomed, CHART_W, CHART_H, model.zones, model.sung, model.placeholders, R)).toBe('e');
	});
});

describe('a client point in chart units', () => {
	it('maps through a box of the frame’s own shape', () => {
		expect(chartPoint(100 + 242, 50 + 140, { left: 100, top: 50, width: 484, height: 280 }, 484, 280)).toEqual({ x: 242, y: 140 });
		expect(chartPoint(100 + 121, 50 + 70, { left: 100, top: 50, width: 242, height: 140 }, 484, 280)).toEqual({ x: 242, y: 140 });
	});
	it('centres the frame in a taller box and puts the letterbox outside it', () => {
		const box = { left: 0, top: 0, width: 484, height: 580 }; // 150 px of letterbox above and below
		expect(chartPoint(10, 10, box, 484, 280)).toBeNull();
		expect(chartPoint(242, 290, box, 484, 280)).toEqual({ x: 242, y: 140 });
	});
});

describe('the scale a rendered box gives', () => {
	it('is the smaller of the two ratios, so a radius in CSS pixels becomes chart units by dividing by it', () => {
		expect(chartScale({ width: 484, height: 280 }, 484, 280)).toBe(1);
		expect(chartScale({ width: 242, height: 580 }, 484, 280)).toBe(0.5);
		expect(chartScale({ width: 968, height: 280 }, 484, 280)).toBe(1);
		expect(TAP_RADIUS_PX / chartScale({ width: 242, height: 140 }, 484, 280)).toBe(60);
	});
});

describe('what a tap on a vowel does, from the button or the chart', () => {
	it('focuses at rest', () => {
		expect(tapEffect('idle')).toBe('focus');
	});
	it('ends the dwell on the new dot and focuses', () => {
		expect(tapEffect('landing')).toBe('endDwellAndFocus');
	});
	it.each(['breathe', 'sing', 'shape', 'listening', 'sweep'] as const)('does nothing during a take (%s)', (phase) => {
		expect(tapEffect(phase)).toBe('ignore');
	});
});

describe('a tap during the dwell at the end of a re-take pass (follow-up fix 4)', () => {
	it('focuses the vowel and clears both the queued move and the queued return to the summary', () => {
		expect(focusFromDwell('o')).toEqual({ selected: 'o', pendingSelected: null, returnWhenIdle: false });
	});
});

describe('lane 106, item 1a: a vowel with no zone', () => {
	it('a sung dot with no zone is still a target', () => {
		const m = buildChartModel({ i: READING(296, 1705), u: READING(346, 804) }, undefined);
		expect(m.zones).toEqual([]);
		const p = project(m.full, CHART_W, CHART_H, 296, 1705);
		expect(tap(p.x, p.y, m)).toBe('i');
		const q = project(m.full, CHART_W, CHART_H, 346, 804);
		expect(tap(q.x, q.y, m)).toBe('u');
	});

	it('a reading with no fR2 and no zone is a short bar at the frame’s centre, and a tap there focuses it', () => {
		const m = buildChartModel({ e: { ...READING(381, 1532), f2: undefined } as unknown as CalibratedFormant }, undefined);
		expect(m.zones).toEqual([]);
		const y = project(m.full, CHART_W, CHART_H, 381, 1).y;
		expect(y).toBeGreaterThan(0);
		expect(y).toBeLessThan(CHART_H);
		expect(tap(CHART_W / 2, y, m)).toBe('e');
		expect(barAcross(null, CHART_W)).toEqual({ x1: CHART_W / 2 - NO_ZONE_BAR_UNITS / 2, x2: CHART_W / 2 + NO_ZONE_BAR_UNITS / 2, mid: CHART_W / 2 });
	});
});
