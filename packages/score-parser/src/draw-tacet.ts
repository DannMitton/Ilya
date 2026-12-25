/**
 * The silent bars of a system.
 *
 * N.104. Every measure the singer counts appears on the page, whether or
 * not the singer sings in it. A run of consecutive silent measures draws as
 * ONE consolidated H-bar rest carrying the count above it; a single silent
 * measure draws as a whole-measure rest with no numeral, by convention.
 *
 * The measure's extent is recovered from its BARLINES rather than from the
 * column's own advance, so the rest stays centred in its bar after the
 * system justifies. The left bound is the run's opening barline, or the end
 * of the key signature where the run opens the system and there is no
 * barline to open it. The right bound is the next column's barline, or the
 * system's closing barline where the run ends the system.
 *
 * `TACET_REST` holds the four numbers and says which of them are convention
 * and which come from the face.
 */
import { closingBarlineStrokeX } from './barline-geometry';
import { barAndChange } from './draw-barlines';
import { BAR_NUMBER, drawBarNumber } from './draw-head';
import { STAVE_INK } from './ink';
import { escAttr } from './printed-marks';
import { round2 } from './round2';
import { BARLINE_TO_COLUMN_PX, TACET_REST } from './staff-columns';
import type { StaffFrame } from './staff-frame';
import { DIGIT_SMUFL } from './system-head';
import type { PlacedTacet, SystemLayout } from './system-layout';

export function drawTacetRuns(frame: StaffFrame, lay: SystemLayout): void {
  for (const tacet of lay.tacetPlaced) drawTacetRun(frame, lay, tacet);
}

function drawTacetRun(frame: StaffFrame, lay: SystemLayout, tacet: PlacedTacet): void {
  const { parsed, options, o, smufl, sp, glyphAt, staffTop, parts } = frame;
  const { run, x: tx, nextX, nextMeterRoom, newMeasure, meter, meterRoom, key } = tacet;
  const { head, contentRight, closingWeights } = lay;
  /* N.139: where the run opens on a meter, its barline stands `meterRoom` further
     left and the digits stand after it, and the rest's left bound is the
     column's usual one, which `layoutColumns` placed the run-in past the
     digits. A run that opens the system is bounded by the head's last symbol. */
  const left = newMeasure ? tx - BARLINE_TO_COLUMN_PX : head.meterInk ? head.meterRight + sp(Math.max(0, o.meterRunInSp - TACET_REST.barInsetSp)) : head.ksEnd;
  const right = nextX === undefined ? closingBarlineStrokeX(contentRight, !!options.finalBarline, closingWeights) : nextX - BARLINE_TO_COLUMN_PX - nextMeterRoom; // QUEUE row 36: the nearest stroke's centre, as a mid-system barline gives
  const centre = (left + right) / 2;
  if (newMeasure) barAndChange(frame, lay, left - meterRoom, meter, key);
  const runFrom = run.fromMeasure + o.measureOffset;
  parts.push(`<g data-tacet="${runFrom}-${runFrom + run.count - 1}" data-tacet-count="${run.count}">`);

  if (run.count === 1) {
    // One bar of silence is a whole-measure rest, hanging under the second
    // line from the top, exactly as `REST_SMUFL` already draws a whole rest.
    if (smufl) {
      parts.push(glyphAt('restWhole', centre, o.staffMidY - o.lineGap, STAVE_INK));
    } else {
      parts.push(`<rect x="${round2(centre - sp(0.64))}" y="${round2(o.staffMidY - o.lineGap - sp(0.29))}" width="${round2(sp(1.28))}" height="${round2(sp(0.29))}" fill="${STAVE_INK}"/>`);
    }
  } else {
    const inset = sp(TACET_REST.barInsetSp);
    drawHBar(frame, left + inset, right - inset, centre);
    drawRunCount(frame, run.count, centre);
  }
  parts.push('</g>');

  // ── N.126: the courtesy number on the measure after a multibar rest ──
  // Dann, 2026-08-29: "a useful courtesy". Only where the run is followed by
  // a measure in this system; a run that ends the system is followed by a
  // system-start number instead. ANCHORED ON THE RUN'S CLOSING BARLINE, DESK
  // DEFAULT explained to Dann and not waved off.
  //
  // IN SQUARE BRACKETS, RULED BY DANN 2026-09-15: *"square brackets in a
  // musical score means 'this is editorial'."* The system-start number is
  // standard practice and stays bare; this one is Ilya's own addition, so it
  // declares its provenance. A provenance mark, not an uncertainty mark, so
  // CONTRACT §6 does not reach it. The brackets are TEXT in the numeral's own
  // italic face, never SMuFL glyphs: round parentheses are the courtesy
  // ACCIDENTAL's (`accidentalParensLeft`, `accidentalParensRight`), and square
  // for editorial against round for courtesy accidentals must never blur. The
  // text is centred whole, and the brackets are symmetric, so the numeral
  // stays over the barline.
  if (nextX !== undefined && run.count >= BAR_NUMBER.courtesyAfterBars) {
    const text = (parsed.measures[run.toMeasure + 1]?.number ?? '').trim();
    if (text) drawBarNumber(frame, right, staffTop, text, `[${text}]`);
  }
}

/** The H-bar of a multibar rest, from `barLeft` to `barRight`. */
function drawHBar(frame: StaffFrame, barLeft: number, barRight: number, centre: number): void {
  const { o, smufl, sp, glyphAt, glyphSize, parts } = frame;
  if (smufl) {
    const leftCap = smufl.glyph('restHBarLeft');
    const rightCap = smufl.glyph('restHBarRight');
    const body = smufl.glyph('restHBarMiddle');
    const wL = sp(leftCap.bBoxNE[0] - leftCap.bBoxSW[0]);
    const wR = sp(rightCap.bBoxNE[0] - rightCap.bBoxSW[0]);
    if (barRight - barLeft >= wL + wR) {
      // The composable H-bar. The two terminals are the face's own
      // glyphs; the body between them is the face's own `restHBarMiddle`
      // STRETCHED horizontally to the span, which is the one construction
      // whose thickness cannot disagree with the terminals it meets. The
      // middle glyph is a plain rectangle in both faces the project ships
      // (looked at in Finale Maestro at forty pixels to the stave-space),
      // so a horizontal scale distorts nothing.
      //
      // The alternative, tiling the middle glyph at its own advance,
      // opens a hairline seam wherever the advance rounds; a rect of this
      // desk's own thickness disagrees with the terminals by whatever the
      // face's stub is not.
      const lap = sp(0.2); // overlap into each terminal, so no seam opens
      const bodyLeft = barLeft + sp(leftCap.bBoxNE[0]) - lap;
      const bodyRight = barRight - wR + lap;
      parts.push(glyphAt('restHBarLeft', barLeft - sp(leftCap.bBoxSW[0]), o.staffMidY, STAVE_INK, true));
      if (bodyRight > bodyLeft) {
        const mInk = sp(body.bBoxNE[0] - body.bBoxSW[0]);
        const scaleX = (bodyRight - bodyLeft) / mInk;
        parts.push(
          `<g transform="translate(${round2(bodyLeft)} 0) scale(${round2(scaleX)} 1)">` +
          `<text x="${round2(-sp(body.bBoxSW[0]))}" y="${round2(o.staffMidY)}" font-size="${glyphSize}px" font-family="${escAttr(o.fontFamily)}" fill="${STAVE_INK}">${body.char}</text>` +
          `</g>`,
        );
      }
      parts.push(glyphAt('restHBarRight', barRight - sp(rightCap.bBoxNE[0]), o.staffMidY, STAVE_INK, true));
    } else {
      // Too narrow to compose. The complete fixed-width H-bar, centred,
      // which overhangs rather than distorting the face's proportion.
      parts.push(glyphAt('restHBar', centre, o.staffMidY, STAVE_INK));
    }
  } else {
    const barHalf = round2(sp(0.36));
    const capHalf = round2(sp(1.028));
    const capT = round2(sp(0.25));
    parts.push(`<rect x="${round2(barLeft)}" y="${round2(o.staffMidY - barHalf)}" width="${round2(barRight - barLeft)}" height="${round2(barHalf * 2)}" fill="${STAVE_INK}"/>`);
    for (const cx of [barLeft, barRight - capT]) {
      parts.push(`<rect x="${round2(cx)}" y="${round2(o.staffMidY - capHalf)}" width="${capT}" height="${round2(capHalf * 2)}" fill="${STAVE_INK}"/>`);
    }
  }
}

/**
 * The count, above the staff and centred on the rest. The digits are
 * the time-signature digits, which is what SMuFL supplies for a
 * multibar rest's number.
 */
function drawRunCount(frame: StaffFrame, count: number, centre: number): void {
  const { o, smufl, sp, glyphSize, staffTop, parts, ink } = frame;
  const digits = String(count);
  if (smufl) {
    const scale = TACET_REST.numeralScale;
    const metrics = [...digits].map((d) => smufl.glyph(DIGIT_SMUFL[Number(d)]));
    const widths = metrics.map((g) => sp(g.bBoxNE[0] - g.bBoxSW[0]) * scale);
    const total = widths.reduce((a, b) => a + b, 0);
    // The digits share one baseline, so the clearance is set by the
    // deepest of them and the crop by the tallest.
    const drop = Math.max(...metrics.map((g) => sp(-g.bBoxSW[1]) * scale));
    const rise = Math.max(...metrics.map((g) => sp(g.bBoxNE[1]) * scale));
    const baseline = staffTop - sp(TACET_REST.numeralClearanceSp) - drop;
    let dx = centre - total / 2;
    for (let i = 0; i < digits.length; i++) {
      const g = metrics[i];
      parts.push(
        `<text x="${round2(dx - sp(g.bBoxSW[0]) * scale)}" y="${round2(baseline)}" font-size="${round2(glyphSize * scale)}px" font-family="${escAttr(o.fontFamily)}" fill="${STAVE_INK}">${g.char}</text>`,
      );
      dx += widths[i];
    }
    ink.highest = Math.min(ink.highest, baseline - rise);
  } else {
    const baseline = staffTop - sp(TACET_REST.numeralClearanceSp);
    parts.push(`<text x="${round2(centre)}" y="${round2(baseline)}" text-anchor="middle" font-size="${round2(sp(2))}" fill="${STAVE_INK}">${digits}</text>`);
    ink.highest = Math.min(ink.highest, baseline - sp(2));
  }
}
