/**
 * THE RECORDING CIRCLE BECOMES THE CHART (Dann 2026-12-29 18:39 UTC: "I love the morph to the vowel space contour", and it must end on "our lovely ovoids and the Vennard-inspired
 * graph"). One motion, drawn by the chart itself, so it ends as the chart and nothing is swapped at the end: the disc opens into the ground the recorded vowels enclose, each
 * vowel travels from its small circle to its own place, the outline draws between them, and the ovals and the two axes fade in behind.
 *
 * Pure: the times and the shapes. `VowelSpaceSheet.svelte` runs the clock, and `ChartLayers.svelte` draws.
 */
import type { Vowel } from '../engine/types';

/** Where things stood on the recording screen as the singer pressed, in the window's pixels. */
export interface Arrival {
	circle: { x: number; y: number; r: number };
	vowels: Partial<Record<Vowel, { x: number; y: number; r: number }>>;
}
/** The same, in the chart's own units, with the seconds since it began. */
export interface Arriving extends Arrival {
	seconds: number;
}

export const ARRIVAL_S = 3;
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const between = (t: number, from: number, to: number): number => {
	const p = clamp((t - from) / (to - from));
	return p * p * (3 - 2 * p);
};

/** How far each part has come, 0 to 1. */
export const progress = (t: number) => ({
	/** The disc's opening. */
	disc: between(t, 0, 1.4),
	/** The `i`th vowel's way to its place. */
	vowel: (i: number) => between(t, 0.12 * i, 0.12 * i + 1.1),
	outline: between(t, 1.4, 1.9),
	/** The ovals, the grid, and the axes. */
	ground: between(t, 1.5, 2.4),
	/** The page round the chart. */
	page: between(t, 2.2, ARRIVAL_S)
});

/** The shape between the circle (`p` 0) and the outline through `pts` (`p` 1). The points go round a convex outline (`hull`). */
export function discPath(circle: Arrival['circle'], pts: ReadonlyArray<readonly [number, number]>, p: number): string {
	const n = pts.length;
	const cx = pts.reduce((s, q) => s + q[0], 0) / n;
	const cy = pts.reduce((s, q) => s + q[1], 0) / n;
	let d = '';
	for (let i = 0; i < 180; i++) {
		const a = (i * Math.PI) / 90;
		const c = Math.cos(a);
		const s = Math.sin(a);
		let far = 0;
		if (n > 2) {
			pts.forEach((q, j) => {
				const w = pts[(j + 1) % n];
				const dx = w[0] - q[0];
				const dy = w[1] - q[1];
				const det = c * dy - s * dx;
				if (Math.abs(det) < 1e-9) return;
				const u = ((q[0] - cx) * dy - (q[1] - cy) * dx) / det;
				const k = ((q[0] - cx) * s - (q[1] - cy) * c) / det;
				if (u > 0 && k >= -1e-6 && k <= 1 + 1e-6) far = Math.max(far, u);
			});
		}
		const r = circle.r + (far - circle.r) * p;
		d += `${i ? 'L' : 'M'}${(circle.x + (cx - circle.x) * p + r * c).toFixed(1)} ${(circle.y + (cy - circle.y) * p + r * s).toFixed(1)}`;
	}
	return `${d}Z`;
}
