/**
 * THE BREATHING CIRCLE'S MOTION, pure: where each part of the circle wants to be at a moment of the take. The component eases toward it, so nothing jumps.
 *
 * The band round the outside is the shape the singer maintains, and it stays. The disc is the breath: it swells toward the band, sounds, and leaves. One line travels round the
 * band and leaves its colour behind: yellow for a breath, green for sound, red for silence (Dann 2026-12-29 18:01 UTC), each melting into the next. Red is the darkest and
 * yellow the lightest, so an edge can be seen without its hue. While no steady fry is heard, the line waits.
 */
import { BREATHE_MS, SHAPE_MS, SING_MS, TAKE_SECONDS } from '../count-in';
import type { FryCount, TakePartId } from '../take-line';
import type { RitualPhase, TakeProgress } from '../capture-ritual.svelte';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { CORE_VOWELS } from '../engine/sung';
import { CIRCLE_PACE } from './circle-on';

type Rgb = readonly [number, number, number];
export const hex = (c: string): Rgb => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as Rgb;
export const css = (c: Rgb): string => `rgb(${c.map((x) => Math.round(x)).join(' ')})`;
export const mix = (a: Rgb, b: Rgb, p: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * p) as unknown as Rgb;
export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const ease = (x: number): number => x * x * (3 - 2 * x);

/** The rose family, as `app.css` holds it (`motion.test.ts` holds the two together). */
export const ROSE = { rose: '#BF7C8C', head: '#E4C4CB', jewel: '#8D4257', ink: '#84324B', wash: '#F6ECEE' } as const;
/** The line's colours: a softened traffic yellow, green, and red. Used nowhere else. */
export const HUE = { breath: '#DDAA2C', sound: '#4F925E', silence: '#A6382F' } as const;
const KIND: Record<TakePartId, keyof typeof HUE> = { breathe: 'breath', sing: 'sound', shape: 'silence', fry: 'sound', breathe2: 'breath', fry2: 'sound' };

/** The seconds of each part, on the circle's own pace. */
const SECONDS: Record<TakePartId, number> = { ...TAKE_SECONDS, breathe2: CIRCLE_PACE.restMs / 1000 };
const partsOf = (frys: FryCount): readonly TakePartId[] => (frys === 1 ? ['breathe', 'sing', 'shape', 'fry'] : ['breathe', 'sing', 'shape', 'fry', 'breathe2', 'fry2']);
/** The seconds the line takes to go round. */
export const roundSeconds = (frys: FryCount): number => partsOf(frys).reduce((n, id) => n + SECONDS[id], 0);

/** How far round the line has travelled, 0 to 1. */
export function travelled(take: TakeProgress | null, frys: FryCount): number {
	if (!take) return 0;
	const parts = partsOf(frys);
	const at = parts.indexOf(take.part);
	return clamp((parts.slice(0, at).reduce((n, id) => n + SECONDS[id], 0) + take.within * SECONDS[take.part]) / roundSeconds(frys));
}

/** The line's colour at a point of the round (0 to 1): one colour melts into the next over 0.8 s, and the last into the first. */
export function hueAt(p: number, frys: FryCount): Rgb {
	const t = p * roundSeconds(frys);
	const parts = partsOf(frys);
	let at = 0;
	let c = hex(HUE[KIND[parts[0]]]);
	for (const id of [...parts, parts[0]]) {
		if (at > 0) c = mix(c, hex(HUE[KIND[id]]), ease(clamp((t - at + 0.4) / 0.8)));
		at += SECONDS[id];
	}
	return c;
}

/** The numbers the circle is drawn from, in a box of 200. */
export interface Pose {
	/** The disc's radius. Under 25 it is out of sight, and the vowel stands on the paper. */
	r: number;
	/** The band's radius and colour. */
	band: number;
	line: Rgb;
	/** The travelling line: how far round, and whether it shows. */
	p: number;
	on: number;
	/** The fry's pulse. */
	pulse: number;
}
export const FULL = 79;
export const BAND = 92;
const GONE = 24;

/** What became of the take that is landing: kept, kept while its two frys stand apart, or not stored. */
export type Landed = 'lock' | 'apart' | 'miss' | null;

export interface Moment {
	phase: RitualPhase;
	take: TakeProgress | null;
	frys: FryCount;
	landed: Landed;
	/** Seconds since this phase began. */
	since: number;
	reduced: boolean;
}

export function poseAt(m: Moment): Pose {
	const rest: Pose = { r: FULL, band: BAND, line: hex(ROSE.head), p: 0, on: 0, pulse: 0 };
	const { phase, take, since } = m;
	if (phase === 'idle' || phase === 'asking') return rest;
	if (phase === 'landing') {
		// The lock-in: the disc closes the gap to its band, once. Only a vowel Ilya kept with no doubt has it.
		if (m.landed !== 'lock' || since > 1.5) return rest;
		return { ...rest, r: 88, line: hex(ROSE.ink), band: m.reduced ? BAND : BAND + 4 * Math.sin(Math.PI * clamp((since - 0.12) / 0.7)) };
	}
	// One slow drawing-in, while Ilya weighs the frys. The line's colours soften to rose.
	if (phase === 'settling') return { ...rest, line: hex(ROSE.rose), r: m.reduced ? 38 : 56 - 18 * ease(clamp(since / 1.9)) };
	const run: Pose = { ...rest, p: travelled(take, m.frys), on: 1 };
	const s = (ms: number) => ((take?.within ?? 0) * ms) / 1000;
	if (phase === 'breathe') {
		const e = s(BREATHE_MS);
		return { ...run, r: e < 0.3 ? 34 : 34 + 45 * ease(clamp((e - 0.3) / (BREATHE_MS / 1000 - 0.3))) };
	}
	if (phase === 'rest') return { ...run, r: 26 + 53 * ease(clamp(take?.within ?? 0)) };
	if (phase === 'sing') return run; // full to the end: a disc that shrank here could invite a diminuendo
	if (phase === 'shape') return { ...run, r: GONE };
	return phase === 'sweep' ? { ...run, r: 56, pulse: m.reduced ? 0 : 1 } : { ...run, r: 40 }; // the fry pulses only once Ilya hears it
}

/** How visible the stage's word is: it fades as its stage ends, so the change is felt coming. A breath's word stays: the disc says it. */
export function wordFade(m: Moment): number {
	if (m.reduced || !m.take) return 1;
	const total = m.phase === 'sing' ? SING_MS : m.phase === 'shape' ? SHAPE_MS : m.phase === 'sweep' ? SECONDS.fry * 1000 : 0;
	return total ? 1 - ease(clamp((m.take.within * total - (total - 700)) / 600)) : 1;
}

/** The disc's edge as a path. The fry's pulse is small, irregular, and round. */
export function disc(r: number, pulse: number, t: number): string {
	const k = Math.max(0, r + pulse * (1.5 * Math.max(0, Math.sin(t * 34 + 2.6 * Math.sin(t * 3.1))) - 0.5));
	return `M${100 - k} 100a${k} ${k} 0 1 0 ${2 * k} 0a${k} ${k} 0 1 0 ${-2 * k} 0Z`;
}

// ── The vowel space the circle opens into ──────────────────────────────────
/** Each recorded vowel's own place: fR2 falls from left to right and fR1 rises downward, on log scales fitted to the singer's own readings. */
export function places(profile: Partial<Record<Vowel, CalibratedFormant>>, vowels: readonly Vowel[]): Map<Vowel, [number, number]> {
	const have = vowels.filter((v) => (profile[v]?.f1 ?? 0) > 0 && (profile[v]?.f2 ?? 0) > 0);
	const xs = have.map((v) => -Math.log(profile[v]!.f2!));
	const ys = have.map((v) => Math.log(profile[v]!.f1));
	const fit = (n: number, all: number[], from: number, to: number) => {
		const lo = Math.min(...all);
		const hi = Math.max(...all);
		return hi - lo < 1e-6 ? (from + to) / 2 : from + ((n - lo) / (hi - lo)) * (to - from);
	};
	return new Map(have.map((v, i) => [v, [fit(xs[i], xs, 2, 198), fit(ys[i], ys, 42, 158)]]));
}

/** The outline between the circle (`p` 0) and the ground the core vowels enclose (`p` 1). */
export function opening(at: ReadonlyMap<Vowel, readonly [number, number]>, p: number): string {
	const pts = CORE_VOWELS.filter((v) => at.has(v)).map((v) => at.get(v)!);
	if (pts.length < 3) return disc(FULL, 0, 0);
	const cx = pts.reduce((n, q) => n + q[0], 0) / pts.length;
	const cy = pts.reduce((n, q) => n + q[1], 0) / pts.length;
	let d = '';
	for (let i = 0; i < 180; i++) {
		const a = (i * Math.PI) / 90;
		const c = Math.cos(a);
		const z = Math.sin(a);
		let far = 0;
		pts.forEach((q, j) => {
			const w = pts[(j + 1) % pts.length];
			const dx = w[0] - q[0];
			const dy = w[1] - q[1];
			const det = c * dy - z * dx;
			if (Math.abs(det) < 1e-9) return;
			const u = ((q[0] - cx) * dy - (q[1] - cy) * dx) / det;
			const k = ((q[0] - cx) * z - (q[1] - cy) * c) / det;
			if (u > 0 && k >= -1e-6 && k <= 1 + 1e-6) far = Math.max(far, u);
		});
		const r = FULL * (1 - p) + far * p;
		d += `${i ? 'L' : 'M'}${(100 + (cx - 100) * p + r * c).toFixed(2)} ${(100 + (cy - 100) * p + r * z).toFixed(2)}`;
	}
	return `${d}Z`;
}
