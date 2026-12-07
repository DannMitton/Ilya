/**
 * A TAP ON THE CHART FOCUSES A VOWEL (N.203 lane 59 Step 5; Dann 2026-11-16 00:32: "the vowel space map was supposed to be touch-sensitive").
 * Pure geometry, no DOM. THE DOTS ARE THE TARGETS (N.204 item 6; Dann 2026-11-26 00:06): a tap focuses the vowel whose dot (sung, else placeholder) is nearest
 * the tap, if that dot lies within the tap radius; a tap clear of every dot answers null, and the screen reads that as "show all ten". The tap is read against
 * the view as it stands at that instant, so a tap mid-glide hits what is drawn.
 *
 * `zoneEllipse` is the same ellipse `ChartLayers.svelte` draws for a zone (the centre at the middle of its fR1 window on a log axis, `rx` from its fR2
 * half-span in semitones, `ry` from its fR1 window), so the tap and the drawing cannot disagree.
 */
import type { Vowel } from '../engine/types';
import { VOWELS } from '../engine/types';
import { project, type View } from './geometry';
import type { PlaceholderDot, SungDot, Zone } from './zones';

const SEMITONE = Math.log(2) / 12;

/**
 * The reach of a tap around a dot, in CSS pixels (N.204 item 6). DESK DEFAULT, Dann's to strike. It derives from the 44 px touch floor (the same floor as
 * `score/loupe-render.ts` `TAP_FLOOR_PX`, kept as its own constant here so `voice` imports nothing from `score`): half of it is 22, which reaches a dot's
 * symbol centre (17 chart units from the dot) but not its far corner (28), so the radius is 30 to cover the symbol the singer is reading.
 */
export const TAP_RADIUS_PX = 30;

export interface Ellipse {
	cx: number;
	cy: number;
	rx: number;
	ry: number;
}

/** A zone's ellipse in a `w` by `h` frame for `view`. */
export function zoneEllipse(zone: Zone, view: View, w: number, h: number): Ellipse {
	const c = project(view, w, h, Math.sqrt(zone.f1Low * zone.f1High), zone.f2Centre);
	return {
		cx: c.x,
		cy: c.y,
		rx: (w * zone.f2HalfSpanSemitones * SEMITONE) / (view.u0 - view.u1),
		ry: (h * (Math.log(zone.f1High) - Math.log(zone.f1Low))) / 2 / (view.v1 - view.v0)
	};
}

/**
 * A sung reading with no fR2 has no place across the chart, so it is drawn as a bar at its fR1 (lane 106, item 1a). With a zone, the bar runs
 * across the zone (`ChartLayers.svelte`); with no zone, it is a short bar of `NO_ZONE_BAR_UNITS` in the chart's own units, centred across the
 * frame, never at fR2 = 1 Hz. JUDGEMENT, the lane's: short enough to read as a mark, not an area, and centred because nothing places it.
 */
export const NO_ZONE_BAR_UNITS = 24;

/** The bar for a reading with no fR2: its ends and its midpoint across the frame `w` wide, from its zone's ellipse or, with none, the frame's centre. */
export function barAcross(e: Ellipse | null | undefined, w: number): { x1: number; x2: number; mid: number } {
	if (e) return { x1: e.cx - e.rx, x2: e.cx + e.rx, mid: e.cx };
	return { x1: w / 2 - NO_ZONE_BAR_UNITS / 2, x2: w / 2 + NO_ZONE_BAR_UNITS / 2, mid: w / 2 };
}

/**
 * The vowel a tap at (`x`, `y`) focuses, or null. Every vowel's dot is a candidate, zone or no zone (lane 106: a vowel may have none): where a vowel
 * has a sung reading its dot is that reading (a reading with no fR2 is drawn as a bar at its fR1, and its target is the bar's midpoint, `barAcross`);
 * otherwise its dot is its placeholder, if it has one. The nearest dot wins, and is answered only if it lies within `radius` (chart units; `tapped` in
 * `VowelChart.svelte` derives it from `TAP_RADIUS_PX` and `chartScale`). An exact tie goes to the earlier vowel in Grayson's order (`VOWELS`).
 */
export function vowelForTap(
	x: number,
	y: number,
	view: View,
	w: number,
	h: number,
	zones: readonly Zone[],
	sung: readonly SungDot[],
	placeholders: readonly PlaceholderDot[],
	radius: number
): Vowel | null {
	let best: { vowel: Vowel; d: number } | null = null;
	for (const vowel of VOWELS) {
		const z = zones.find((q) => q.vowel === vowel);
		const s = sung.find((d) => d.vowel === vowel);
		const p = placeholders.find((d) => d.vowel === vowel);
		let dot: { x: number; y: number } | null = null;
		if (s) {
			const hasF2 = typeof s.f2 === 'number' && s.f2 > 0;
			const q = project(view, w, h, s.f1, hasF2 ? s.f2! : 1);
			dot = { x: hasF2 ? q.x : barAcross(z ? zoneEllipse(z, view, w, h) : null, w).mid, y: q.y };
		} else if (p) dot = project(view, w, h, p.f1, p.f2);
		if (!dot) continue;
		const d = Math.hypot(dot.x - x, dot.y - y);
		if (best === null || d < best.d) best = { vowel, d };
	}
	return best !== null && best.d <= radius ? best.vowel : null;
}

/** The scale from the chart's own units to CSS pixels in a rendered box: the frame is drawn `meet`, so it is the smaller of the two ratios. */
export const chartScale = (box: { width: number; height: number }, w: number, h: number): number => Math.min(box.width / w, box.height / h);

/**
 * Where a client point falls in the chart's own units. The SVG is drawn with `preserveAspectRatio="xMidYMid meet"`, so a box of another shape letterboxes
 * the frame: the scale is the smaller of the two, and the frame is centred. A point in the letterbox is outside the frame (`null`).
 */
export function chartPoint(clientX: number, clientY: number, box: { left: number; top: number; width: number; height: number }, w: number, h: number): { x: number; y: number } | null {
	const scale = chartScale(box, w, h);
	if (!(scale > 0)) return null;
	const x = (clientX - box.left - (box.width - w * scale) / 2) / scale;
	const y = (clientY - box.top - (box.height - h * scale) / 2) / scale;
	return x < 0 || y < 0 || x > w || y > h ? null : { x, y };
}
