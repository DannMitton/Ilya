/**
 * A slur's curve and its height law (A8, QUEUE row 145; brief
 * `docs/sessions/brief-code-a8-slur-shape_r3_2026-12-07.md`, steps 1, 2, and 4).
 *
 * THE CURVE IS A CUBIC WITH A FLATTER MIDDLE. Every slur Ilya printed was a
 * quadratic, a true parabola: to clear something near one end it had to raise
 * its whole peak, so it climbed steeply (Dann, 2026-12-07 20:52: "The contour of
 * the arc is the tripwire"). Here each control point stands inset from its end
 * by a fraction `f` of the chord, and displaced `h` from the chord at that x.
 * The outer edge then stands `3u(1 - u)h` from the chord, where `u` is the
 * curve's parameter, so the rise at the middle is `0.75h`. At `f = 1/3` the
 * curve is the old parabola exactly. Gould (pp. 109 to 111, the desk's
 * paraphrase in `gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md`):
 * aim for a consistent curve, and a long slur is flattened, even flat in the
 * middle, to stay close to the stave. She gives no number, so every figure in
 * this file is JUDGEMENT.
 *
 * ONE READER FOR THE HEIGHT. Every slur reader asks this file for an offset,
 * a `y`, or the outermost point (`slurCurve`). No slur reader keeps the
 * quadratic's `depth / 2` or `2t(1 - t)`. Ties keep theirs (`arcOutline`),
 * flatter by convention (Gould rule 151), and are untouched.
 */

/**
 * JUDGEMENT, the lane's to set (brief step 1, within 0.15 to 0.30): where each
 * control point stands along the chord, as a fraction of it. A smaller `f` gives
 * a longer flat top and steeper ends; the end slope is `(4/3) * rise / (f * S)`.
 * The lane's pictures and end angles are in its report.
 */
export const SLUR_CURVE_F = 0.3;

/** The rise at the middle is this fraction of the control displacement `h`: `3u(1 - u)` at `u = 0.5`. */
export const SLUR_RISE_PER_H = 0.75;

/**
 * The height law: the rise of a slur with nothing to clear, in stave spaces, for
 * a span in stave spaces. `far - (far - near) * exp(-span / length)`: concave
 * over every span, rising fastest where slurs are short and flattening toward
 * `far` for long ones (Gould p. 109, item 2), and never past the cap.
 *
 * JUDGEMENT, all three. They put a 2.6 to 2.7 sp slur at 0.77 to 0.78 sp (brief:
 * 0.70 to 0.85), a 9.5 sp slur at 1.35 (brief: 1.15 to 1.5, Dann's eye to judge),
 * and the longest slurs near 1.8, under the 2.0 cap. In stave spaces, so the
 * law draws the same proportion at every `lineGap`.
 */
export const SLUR_LAW = { near: 0.4, far: 1.8, length: 8.4 } as const;

/**
 * JUDGEMENT, the default cap on the rise, in stave spaces (brief step 2). Dann
 * asked for a maximum and named no number (2026-10-20 16:06); LilyPond's
 * `height-limit` is 2.0, and how that parameter maps to a visible rise is NOT
 * ESTABLISHED. Only the past-the-cap step of the clearing order exceeds it.
 */
export const SLUR_RISE_CAP_SP = 2.0;

/** The law's rise, in stave spaces, for a span in stave spaces. */
export function slurLawSp(spanSp: number): number {
  const { near, far, length } = SLUR_LAW;
  return Math.min(SLUR_RISE_CAP_SP, far - (far - near) * Math.exp(-Math.max(0, spanSp) / length));
}

/** The curve's x along its chord, as a fraction of the span, at parameter `u`. Monotonic for `f` up to 0.5. */
function xFrac(u: number, f: number): number {
  const v = 1 - u;
  return 3 * u * v * v * f + 3 * u * u * v * (1 - f) + u * u * u;
}

/** The parameter `u` at which the curve stands over the fraction `t` of its span, by bisection. */
export function slurParamAt(t: number, f: number = SLUR_CURVE_F): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (xFrac(m, f) < t) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/**
 * The shape value `3u(1 - u)` over the fraction `t` of the span: how much of `h`
 * the outer edge stands from the chord there. 0.75 at the middle, 0 at each end.
 */
export function slurShapeAt(t: number, f: number = SLUR_CURVE_F): number {
  const u = slurParamAt(t, f);
  return 3 * u * (1 - u);
}

/** A slur's outer edge: its two terminals and `h`, the control points' signed displacement from the chord (negative bows up). */
export interface SlurArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  h: number;
}

/** The two control points of the outer edge. */
export function slurControls(a: SlurArc, f: number = SLUR_CURVE_F): [number, number, number, number] {
  const span = a.x2 - a.x1;
  const dy = a.y2 - a.y1;
  return [a.x1 + f * span, a.y1 + f * dy + a.h, a.x2 - f * span, a.y1 + (1 - f) * dy + a.h];
}

/**
 * THE ONE READER (brief step 4). The outer edge's offset from its chord at any
 * x, its y there, and its outermost point: the lowest y for a slur that bows up,
 * the highest for one that bows down, ends included.
 */
export function slurCurve(a: SlurArc, f: number = SLUR_CURVE_F): { offsetAt: (x: number) => number; yAt: (x: number) => number; apex: number } {
  const span = a.x2 - a.x1;
  const frac = (x: number): number => (span === 0 ? 0.5 : (x - a.x1) / span);
  const offsetAt = (x: number): number => a.h * slurShapeAt(frac(x), f);
  const yAt = (x: number): number => a.y1 + (a.y2 - a.y1) * frac(x) + offsetAt(x);
  // Sampled on the parameter, where the curve is a plain cubic: 256 steps put the
  // outermost point within a hundredth of a pixel on any slur a page can hold.
  const [, c1y, , c2y] = slurControls(a, f);
  let apex = a.h < 0 ? Math.min(a.y1, a.y2) : Math.max(a.y1, a.y2);
  for (let i = 1; i < 256; i++) {
    const u = i / 256;
    const v = 1 - u;
    const y = v * v * v * a.y1 + 3 * u * v * v * c1y + 3 * u * u * v * c2y + u * u * u * a.y2;
    apex = a.h < 0 ? Math.min(apex, y) : Math.max(apex, y);
  }
  return { offsetAt, yAt, apex };
}
