/**
 * Reading a slur back out of the SVG, for the tests (A8, brief r3 done-when 8).
 *
 * A slur is drawn by `slurArcOutline` (`arc-outline.ts`): the outer edge
 * `M x1 y1 C ax ay bx by x2 y2`, then the inner edge back. The tests read the
 * outer edge, recover the control displacement `h` and the peak's skew from it, and ask
 * `slurCurve`, the one reader the renderer itself uses, for a height at any x.
 * So no test keeps its own copy of the curve.
 */
import { slurCurve, SLUR_CURVE_F, type SlurArc } from './slur-curve';

const N = '(-?[\\d.]+)';
const OUTER = `M${N} ${N} C ${N} ${N} ${N} ${N} ${N} ${N}`;

export interface SlurPath extends SlurArc {
  d: string;
  id: string;
}

/** The outer edge of one slur path's `d`, with `h` recovered from its first control point. */
export function slurArcOf(d: string): SlurArc {
  const m = d.match(new RegExp(`^${OUTER}`));
  if (!m) throw new Error(`not a slur outline: ${d}`);
  const [x1, y1, ax, ay, , , x2, y2] = m.slice(1, 9).map(Number);
  // The first control's inset gives the skew (rounded to the planner's steps of 0.01), and its height gives `h`.
  const f1 = x2 === x1 ? SLUR_CURVE_F : SLUR_CURVE_F + Math.round(((ax - x1) / (x2 - x1) - SLUR_CURVE_F) * 100) / 100;
  return { x1, y1, x2, y2, h: ay - (y1 + f1 * (y2 - y1)), skew: f1 - SLUR_CURVE_F };
}

/** Every slur of one kind in an SVG, in document order: printed (`data-slur-printed`) by default, or derived (`data-slur`). */
export function slurPaths(svg: string, attr: 'data-slur-printed' | 'data-slur' = 'data-slur-printed'): SlurPath[] {
  return [...svg.matchAll(new RegExp(`<path d="([^"]*)" fill="#1a1612" ${attr}="([^"]*)"`, 'g'))].map((m) => ({ ...slurArcOf(m[1]), d: m[1], id: m[2] }));
}

/** The outer edge's y at x. */
export const slurYAt = (a: SlurArc, x: number): number => slurCurve(a).yAt(x);

/** The outer edge's outermost y (the lowest y for a slur above). */
export const slurApexOf = (a: SlurArc): number => slurCurve(a).apex;

/** Points along the outer edge between two x, inclusive. */
export const slurSamples = (a: SlurArc, from = a.x1, to = a.x2, n = 50): Array<{ x: number; y: number }> =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return { x, y: slurYAt(a, x) };
  });

/**
 * The DRAWN ink of a slur outline: the gap between its two edges at each end, at
 * the middle, and at its thickest. Both edges share their control x, so the
 * outer edge at `u` and the inner edge at `1 - u` stand over one x.
 */
export function slurInkOf(d: string): { end: number; mid: number; peak: number; bowsDown: boolean; x1: number; y1: number } {
  const m = d.match(new RegExp(`^${OUTER}(?: L ${N} ${N})? C ${N} ${N} ${N} ${N} ${N} ${N} Z$`));
  if (!m) throw new Error(`not a slur outline: ${d}`);
  const v = m.slice(1).map((x) => (x === undefined ? NaN : Number(x)));
  const [x1, y1, , ay, , by, , y2] = v;
  const back2 = Number.isNaN(v[9]) ? y2 : v[9];
  const [, iby, , iay, , back1] = v.slice(10);
  const cub = (p0: number, p1: number, p2: number, p3: number, u: number): number =>
    (1 - u) ** 3 * p0 + 3 * u * (1 - u) ** 2 * p1 + 3 * u * u * (1 - u) * p2 + u ** 3 * p3;
  // The inner edge runs x2 to x1, so the point over the outer edge's `u` is its own `1 - u`.
  const gap = (u: number): number => Math.abs(cub(y1, ay, by, y2, u) - cub(back2, iby, iay, back1, 1 - u));
  let peak = 0;
  for (let i = 0; i <= 2000; i++) peak = Math.max(peak, gap(i / 2000));
  return { end: gap(0), mid: gap(0.5), peak, bowsDown: ay > y1, x1, y1 };
}
