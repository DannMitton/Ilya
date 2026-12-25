/**
 * The barlines of a system, and the key or the meter that a bar declares after its own.
 */
import { closingBarlineStrokes } from './barline-geometry';
import { keyChangeMarks, meterMarkup } from './draw-head';
import { STAVE_INK } from './ink';
import { KEY_CHANGE_CLEAR_SP, doubleBarExtraPx, type KeyChangeLayout } from './key-change';
import { round2 } from './round2';
import type { StaffFrame } from './staff-frame';
import { METER_BARLINE_CLEAR_SP, METER_KEY_CLEAR_SP, meterInk } from './system-head';
import type { SystemLayout } from './system-layout';
import type { TimeSignature } from './types';

/** The barline at `barX` and what a bar that declares a key or a meter draws after it: for a key, a light double barline, the signature, then `METER_KEY_CLEAR_SP` and the digits. */
export function barAndChange(frame: StaffFrame, lay: SystemLayout, barX: number, meter: TimeSignature | undefined, key: KeyChangeLayout | undefined): void {
  const { parts, o, ed, smufl, sp, staffTop, staffBottom } = frame;
  const { thin, keyStep } = lay;
  const barT = smufl ? round2(sp(ed!.thinBarlineThickness)) : 1;
  const stroke = (x: number): string => `<line x1="${round2(x)}" y1="${staffTop}" x2="${round2(x)}" y2="${staffBottom}" stroke="${STAVE_INK}" stroke-width="${barT}"/>`;
  parts.push(stroke(barX));
  let at = barX + sp(METER_BARLINE_CLEAR_SP);
  if (key) {
    // A light double only where the source prints one (Gould p. 92); else the single barline stands.
    const second = barX + (key.double ? doubleBarExtraPx(o.lineGap, thin) : 0);
    if (key.double) parts.push(stroke(second));
    at = second + sp(KEY_CHANGE_CLEAR_SP);
    parts.push(keyChangeMarks(frame, keyStep, key, at));
    at += key.width + sp(METER_KEY_CLEAR_SP);
  }
  const mi = meterInk(meter, { lineGap: o.lineGap, font: smufl });
  if (meter && mi) parts.push(meterMarkup(frame, meter, mi, at));
}

/**
 * The right-hand barline, at the stave's end. Ordinary weight on every
 * system; the thin-plus-thick pair of Gould r96 only where the piece ends,
 * with the thin line half a stave-space before the thick one, both inside
 * the width already committed to above.
 */
export function drawClosingBarline(frame: StaffFrame, lay: SystemLayout): void {
  const { parts, options, o, sp, staffTop, staffBottom } = frame;
  const { contentRight, closingWeights, courtesy, keyStep, thin } = lay;
  const strokes = closingBarlineStrokes(contentRight, !!options.finalBarline, closingWeights);
  const barStroke = (x: number, weight: number): string => `<line x1="${x}" y1="${staffTop}" x2="${x}" y2="${staffBottom}" stroke="${STAVE_INK}" stroke-width="${weight}"/>`;
  for (const b of strokes) parts.push(barStroke(b.x, b.weight));
  if (!options.finalBarline) {
    // N.192: before a change of key at the next system, the closing barline is a light double, inside the width, and the courtesy follows it.
    if (courtesy) {
      if (options.outgoingDoubleBar) parts.push(barStroke(round2(strokes[0].x - doubleBarExtraPx(o.lineGap, thin)), strokes[0].weight));
      parts.push(keyChangeMarks(frame, keyStep, courtesy, contentRight + sp(KEY_CHANGE_CLEAR_SP)));
    }
  }
}
