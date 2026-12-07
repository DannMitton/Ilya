/**
 * Lane 107, item 1: `outsideOwnZone`, the zone test (brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`). A dot outside its own zone as the chart draws
 * it: the normalised distance over 1; exactly 1 is inside; a dot with no fR2 is a bar, judged on fR1 alone.
 */
import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { EDGE_TOLERANCE, computeZones, outsideOwnZone, sungDots, zoneDistanceSquared, type SungDot, type Zone } from './zones';
import { zoneEllipse } from './tap';
import { fullView, project } from './geometry';
import { MEMO } from './memo-readings.fixture';

const r = (f1: number, f2: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
	({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user', ...extra }) as CalibratedFormant;

const zoneOf = (zs: Zone[], v: Vowel) => zs.find((z) => z.vowel === v)!;

describe('outsideOwnZone: the memo\'s readings under bass', () => {
	const { zones } = computeZones(MEMO, 'bass');
	it('all eight sung readings are inside their own zones', () => {
		const dots = sungDots(MEMO);
		expect(dots).toHaveLength(8);
		for (const d of dots) expect(outsideOwnZone(d, zoneOf(zones, d.vowel)), d.vowel).toBe(false);
	});
	it('[u] at (289, 702), the memo\'s closest call (0.992 of the way to the edge), is inside', () => {
		const u = zoneOf(zones, 'u');
		expect(outsideOwnZone({ vowel: 'u', f1: 289, f2: 702 }, u)).toBe(false);
		expect(Math.sqrt(zoneDistanceSquared({ vowel: 'u', f1: 289, f2: 702 }, u))).toBeCloseTo(0.992, 3);
	});
});

describe('outsideOwnZone: the shape the chart draws', () => {
	const zone: Zone = { vowel: 'e', f1Low: 329.6, f1High: 554.4, f2Centre: 1532, f2HalfSpanSemitones: 2.5, basis: 'guard', voiceTypeBucket: 'bass' };
	const mid = (Math.log(zone.f1Low) + Math.log(zone.f1High)) / 2;
	const half = (Math.log(zone.f1High) - Math.log(zone.f1Low)) / 2;
	const span = (zone.f2HalfSpanSemitones * Math.LN2) / 12;
	const at = (x: number, y: number): SungDot => ({ vowel: 'e', f1: Math.exp(mid + y * half), f2: Math.exp(Math.log(zone.f2Centre) - x * span) });

	// THE EDGE, MEASURED (lane 107 report). A point constructed on the ellipse does not compute to exactly 1 in floating point: (0.6, 0.8) gives
	// 1.0000000000000022; at fR2's centre the fR1 ceiling gives 0.9999999999999967 and the floor 1.0000000000000036. DESK DEFAULT (2026-12-07): the
	// edge counts as inside, as the brief said, so the test allows `EDGE_TOLERANCE` (1e-9), float error only, not a tolerance band (Dann's "no tolerance
	// band" stands): all three are inside, as the bar test calls its own edges.
	it('a point exactly on the ellipse is inside: the edge is read with a tolerance of 1e-9', () => {
		expect(EDGE_TOLERANCE).toBe(1e-9);
		const d2 = zoneDistanceSquared(at(0.6, 0.8), zone);
		expect(Math.abs(d2 - 1)).toBeLessThan(1e-14);
		expect(outsideOwnZone(at(0.6, 0.8), zone)).toBe(false);
		expect(outsideOwnZone(at(0, 1), zone)).toBe(false);
		expect(outsideOwnZone(at(0, -1), zone)).toBe(false);
		expect(outsideOwnZone(at(1, 0), zone)).toBe(false);
		expect(outsideOwnZone(at(-1, 0), zone)).toBe(false);
		expect(outsideOwnZone({ vowel: 'e', f1: zone.f1High, f2: zone.f2Centre }, zone)).toBe(false);
		expect(outsideOwnZone({ vowel: 'e', f1: zone.f1Low, f2: zone.f2Centre }, zone)).toBe(false);
		// Just past the edge is outside: a millionth of a half-width is well beyond the tolerance.
		expect(outsideOwnZone(at(0.6 * 1.000001, 0.8 * 1.000001), zone)).toBe(true);
		// The bar compares hertz, so its edges are exact: both are inside.
		expect(outsideOwnZone({ vowel: 'e', f1: zone.f1High }, zone)).toBe(false);
		expect(outsideOwnZone({ vowel: 'e', f1: zone.f1Low }, zone)).toBe(false);
	});

	it('inside the box but past the ellipse, in a corner, is outside', () => {
		expect(outsideOwnZone(at(0.9, 0.9), zone)).toBe(true);
		expect(outsideOwnZone(at(0.7, 0.7), zone)).toBe(false);
	});

	it('agrees with the drawn ellipse in pixels, whatever the view', () => {
		const view = fullView([zone]);
		const e = zoneEllipse(zone, view, 400, 300);
		for (const [x, y] of [[0.6, 0.8], [0.9, 0.9], [1.2, 0], [0, 1.05], [0.3, 0.3]]) {
			const d = at(x, y);
			const p = project(view, 400, 300, d.f1, d.f2!);
			const fromScreen = ((p.x - e.cx) / e.rx) ** 2 + ((p.y - e.cy) / e.ry) ** 2;
			expect(zoneDistanceSquared(d, zone)).toBeCloseTo(fromScreen, 9);
		}
	});

	it('a dot with no fR2 is a bar: outside only when its fR1 leaves the window', () => {
		expect(outsideOwnZone({ vowel: 'e', f1: 400 }, zone)).toBe(false);
		expect(outsideOwnZone({ vowel: 'e', f1: 560 }, zone)).toBe(true);
		expect(outsideOwnZone({ vowel: 'e', f1: 320 }, zone)).toBe(true);
	});

	it('a reading with fR2 above zero and `f2Quality: \'absent\'` is the dot it is drawn as: its fR2 counts', () => {
		const [dot] = sungDots({ e: r(Math.exp(mid), 1532 * 2 ** (3 / 12), { f2Quality: 'absent' }) });
		expect(dot.f2).toBeCloseTo(1532 * 2 ** (3 / 12), 6);
		expect(outsideOwnZone(dot, zone)).toBe(true);
	});
});
