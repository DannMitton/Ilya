/**
 * Where a system's closing barline puts its ink (QUEUE row 36).
 *
 * Dann, 2026-10-05 15:16, on a Tchaikovsky reading: bar 1's multimeasure rest
 * ends with clear space before its barline, the last bar's runs almost into
 * the final barline. "Can we adopt the spacing of m.1 for all multimeasure
 * rests?" The tacet rest is bounded by the centre of the barline stroke
 * nearest it, which an opening or mid-system barline already gives. At the
 * system's end the bound was `contentRight`, the stave's outer edge: half a
 * thin stroke past a single barline's centre, and, where the piece ends, past
 * the thick stroke and the half space before it to the thin one, so the
 * H-bar's inset was spent inside the barline.
 */

/** The weights, in px, a closing barline is drawn with. */
export interface ClosingBarlineWeights {
  thin: number;
  thick: number;
  halfSpace: number;
}

/** One stroke of a closing barline: its centre and its weight, in px. */
export interface BarlineStroke {
  x: number;
  weight: number;
}

/**
 * A system's closing barline, the stroke nearest the music first: the single
 * thin line, or, where the piece ends, the thin line of Gould r96's
 * thin-plus-thick pair, which stands half a stave-space before the thick one
 * (QUEUE row 36). Every stroke sits inside `contentRight`, the stave's outer
 * edge. The tacet rest measures to the first of these and the page draws them
 * all, so the rest cannot be bounded by a line that is drawn elsewhere.
 */
export function closingBarlineStrokes(contentRight: number, finalBarline: boolean, t: ClosingBarlineWeights): BarlineStroke[] {
  const r = (v: number): number => Math.round(v * 100) / 100;
  if (!finalBarline) return [{ x: r(contentRight - t.thin / 2), weight: t.thin }];
  const thickX = r(contentRight - t.thick / 2);
  return [
    { x: r(thickX - t.halfSpace - t.thick / 2), weight: t.thin },
    { x: thickX, weight: t.thick },
  ];
}

/** The centre of the closing barline's stroke nearest the music. */
export const closingBarlineStrokeX = (contentRight: number, finalBarline: boolean, t: ClosingBarlineWeights): number =>
  closingBarlineStrokes(contentRight, finalBarline, t)[0].x;
