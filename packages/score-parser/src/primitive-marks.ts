/**
 * The markings drawn without a music font (consolidation entry 41, finding c-D6).
 *
 * Ilya draws the score in plain shapes while the notation font loads, and for as
 * long as it cannot load, so that a dropped score never waits on a font. A
 * fermata or a breath mark left out of that drawing is a mark the singer cannot
 * know is missing, so every mark `markings.ts` lays has a shape here.
 *
 * Each shape is stated as a font states a glyph: its box in stave spaces, `y`
 * upward, from an origin on its left at the baseline. The markup inside is in
 * stave spaces too, `y` DOWNWARD as SVG has it, and the caller scales it. The
 * sizes are close to Bravura's own boxes. JUDGEMENT, all of them: they stand in
 * for an engraver's glyph, and no rule was read for them.
 */
import type { RequiredGlyphName, SpPoint } from './smufl-metadata';

export interface PrimitiveMark {
  bBoxNE: SpPoint;
  bBoxSW: SpPoint;
  widthSp: number;
  /** SVG shapes in stave spaces, painted in `currentColor`. */
  markup: string;
}

const mark = (width: number, height: number, markup: string): PrimitiveMark => ({ bBoxSW: [0, 0], bBoxNE: [width, height], widthSp: width, markup });
const stroke = (d: string, weight: number): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${weight}"/>`;
const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const dot = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;

const accent = mark(1.3, 0.9, stroke('M0.05 -0.83L1.25 -0.45L0.05 -0.07', 0.14));
const staccato = mark(0.36, 0.36, dot(0.18, -0.18, 0.18));
const tenuto = mark(1.2, 0.14, stroke('M0 -0.07H1.2', 0.14));
const stress = mark(0.7, 0.8, stroke('M0.08 -0.06L0.62 -0.74', 0.18));
const unstress = mark(0.9, 0.5, stroke('M0.07 -0.45Q0.45 0.3 0.83 -0.45', 0.14));

const PRIMITIVE_MARKS: Partial<Record<RequiredGlyphName, PrimitiveMark>> = {
  articAccentAbove: accent,
  articAccentBelow: accent,
  articMarcatoAbove: mark(1, 1.1, stroke('M0.08 0L0.5 -0.95L0.92 0', 0.16)),
  articMarcatoBelow: mark(1, 1.1, stroke('M0.08 -1.1L0.5 -0.15L0.92 -1.1', 0.16)),
  articStaccatoAbove: staccato,
  articStaccatoBelow: staccato,
  articTenutoAbove: tenuto,
  articTenutoBelow: tenuto,
  articTenutoStaccatoAbove: mark(1.2, 0.8, stroke('M0 -0.73H1.2', 0.14) + dot(0.6, -0.18, 0.18)),
  articTenutoStaccatoBelow: mark(1.2, 0.8, stroke('M0 -0.07H1.2', 0.14) + dot(0.6, -0.62, 0.18)),
  articStaccatissimoAbove: mark(0.4, 0.9, fill('M0 -0.9H0.4L0.2 0Z')),
  articStaccatissimoBelow: mark(0.4, 0.9, fill('M0 0H0.4L0.2 -0.9Z')),
  articStressAbove: stress,
  articStressBelow: stress,
  articUnstressAbove: unstress,
  articUnstressBelow: unstress,
  breathMarkComma: mark(0.6, 1, dot(0.3, -0.72, 0.28) + stroke('M0.5 -0.72Q0.52 -0.25 0.1 -0.04', 0.14)),
  caesura: mark(1.6, 1.9, stroke('M0.06 0L0.86 -1.9M0.74 0L1.54 -1.9', 0.14)),
  fermataAbove: mark(2.4, 1.3, stroke('M0.08 0A1.12 1.21 0 0 1 2.32 0', 0.16) + dot(1.2, -0.24, 0.22)),
  fermataBelow: mark(2.4, 1.3, stroke('M0.08 -1.3A1.12 1.21 0 0 0 2.32 -1.3', 0.16) + dot(1.2, -1.06, 0.22)),
};

/** The shape that stands in for `name`. Every glyph `markings.ts` asks for has one, which `primitive-marks.test.ts` holds. */
export function primitiveMark(name: RequiredGlyphName): PrimitiveMark {
  const m = PRIMITIVE_MARKS[name];
  if (!m) throw new Error(`primitive-marks: no shape for ${name}`);
  return m;
}
