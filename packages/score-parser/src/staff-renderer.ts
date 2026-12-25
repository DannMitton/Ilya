/**
 * Bespoke SVG staff renderer for the isolated vocal melody plus Markup's
 * Appendix B analytical markup. Chosen over driving an engraver (OSMD /
 * Verovio) by the renderer spike (2026-07-12): the turning-pitch
 * noteheads and red crossing boxes are not notation primitives, so any
 * engraver route needs a fragile coordinate-mapping overlay anyway; the
 * melody-only staff is bounded enough to render ourselves and own every
 * coordinate (and every `data-event-id` for the correction UI).
 *
 * This is the production layout engine (increment 4). It handles:
 *   - proportional rhythmic spacing (x by onset time, with a minimum gap);
 *   - multiple measures with barlines;
 *   - a clef (treble, treble-8vb, or bass; source clef when captured,
 *     else the tessitura heuristic — v37 §A.17) and the key signature
 *     at that clef's standard positions;
 *   - accidentals (sung line and turning layer) with per-measure carry and
 *     the measure-opening barline nudge (Kimi's collision rule);
 *   - ledger lines, for the sung head and for a turning head outside the
 *     stave alike (N.107, one shared `ledgerLines`); rests; flags for
 *     unbeamed short notes;
 *   - beaming, derived by beat (Dann's ruling, 2026-07-12): the data model
 *     carries no source beams, and the forced semantic stems would break an
 *     engraver's groups anyway, so groups are computed here — flagged notes
 *     joined within one measure, one beat (compound-metre aware), and one
 *     timbre, with multi-level beams and stubs for mixed values;
 *   - tuplet brackets and numerals in standard black (Dann's ruling,
 *     2026-07-12: the appendix sample's blue is engraving cosmetics);
 *   - the four analytical marks (forced semantic stems, lavender turning-pitch
 *     noteheads, red crossing squircles, dual Cyrillic/IPA underlay) and the
 *     `#` phonation break. The turning layer (Mitton 2020, App. B pref.
 *     p. 206) renders in the lavender jewel (the `--lavender-jewel` app
 *     token; `TURNING_COLOUR`, `ink.ts`), noteheads and
 *     accidentals in one colour, with
 *     its own per-measure accidental carry state independent of the sung
 *     line (Dann's rulings, 2026-07-12);
 *   - TWO RENDERING MODES: pass `options.font` (a `PreparedSmuflFont`) and
 *     `options.fontFamily` for production SMuFL glyph output (clef, heads,
 *     accidentals, rests, flags as font glyphs; stems from the font's
 *     anchors; thicknesses from its engraving defaults). Omit `font` for
 *     the primitive shapes, which stay byte-stable for sandbox tests.
 *
 * This file sets the order. Each part has its own: `staff-frame.ts` (what every part works with), `system-layout.ts` (where
 * each column stands), `draw-head.ts`, `draw-barlines.ts`, `draw-tacet.ts`, `draw-note.ts`, `draw-beams.ts`,
 * `tuplet-bracket.ts`, `melisma-runs.ts`, `draw-underlay.ts`, `markings.ts`, and `ties-and-slurs.ts`.
 *
 * Deliberately deferred to later increments: multi-system pagination onto
 * the letter Paper page; wiring to live overlay data and the correction-UI
 * editable bindings.
 */

import type { AnalyzedScore } from './analysis-types';
import { drawClosingBarline } from './draw-barlines';
import { layBeams, stemUpFor, type Beams } from './draw-beams';
import { drawHead } from './draw-head';
import { drawNotes } from './draw-note';
import { drawTacetRuns } from './draw-tacet';
import { drawUnderlay } from './draw-underlay';
import { headNameOf } from './ink-metrics';
import { drawMarkings } from './markings';
import { melismaRuns, type MelismaRuns } from './melisma-runs';
import { hasStem } from './note-values';
import { escAttr } from './printed-marks';
import { CROSSING_RING_HEADROOM } from './ring-geometry';
import { newStaffFrame, type StaffFrame } from './staff-frame';
import type { StaffRenderOptions } from './staff-options';
import { layOutSystem, type SystemLayout } from './system-layout';
import { arcInkOf, drawDerivedSlurs, drawPrintedSlurs, drawTies, planPrintedSlurs, type ArcCtx } from './ties-and-slurs';
import { bracketMarkup, layTupletBrackets, type BracketRec } from './tuplet-bracket';
import type { ParsedScore, VocalLineEvent } from './types';

/** Render the analysed vocal line to a standalone SVG string. */
export function renderAnalyzedStaff(parsed: ParsedScore, analyzed: AnalyzedScore, options: StaffRenderOptions = {}): string {
  const frame = newStaffFrame(parsed, analyzed, options);
  const { parts, ink, staffTop, sp } = frame;
  const lay = layOutSystem(frame);
  const { placed, width } = lay;
  const beams = layBeams(frame, placed);
  // The svg tag is patched at the end, once the true height (underlay placed
  // clear of the lowest ink) is known.
  //
  // NO BACKGROUND, N.133. Ruled by Dann 2026-09-13: "The renderer stops
  // painting the rectangle at all, and every surface provides its own
  // ground." This slot held a `#F0EBE0` rectangle behind every system, and the
  // loupe, which crops a clone of the system, showed the measure mounted on it
  // instead of on its own paper.
  parts.push('');
  drawHead(frame, lay);
  const brackets = layTupletBrackets(frame, placed, beams);
  const melisma = melismaRuns(frame, placed);
  drawTacetRuns(frame, lay);
  const notes = drawNotes(frame, lay, beams, melisma);
  drawMarksAndArcs(frame, lay, beams, brackets, melisma, notes.openAccLeft);

  // Beams contribute ink below the staff on down-stem groups.
  for (const s of beams.stems.values()) {
    ink.lowest = Math.max(ink.lowest, s.tipY + frame.beamT / 2);
    ink.highest = Math.min(ink.highest, s.tipY - frame.beamT / 2);
  }
  const cyrY = drawUnderlay(frame, placed, notes, melisma);

  // Beams and tuplet brackets (drawn once, after the notes they govern).
  parts.push(...beams.parts);
  for (const b of brackets) {
    parts.push(bracketMarkup(b));
    ink.highest = Math.min(ink.highest, b.yBr);
  }
  drawClosingBarline(frame, lay);
  parts.push('</svg>');

  // Patch the svg tag with the true extent. The LOWER of the
  // two underlay baselines governs the bottom, which is the Cyrillic since
  // the swap; `ink.highest` governs the top (N.6a).
  //
  // WHY THE TOP IS CROPPED RATHER THAN `staffMidY` REDUCED. `staffMidY`
  // defaults to a fixed 96 px and no caller scales it with `lineGap`, so on
  // the print sheet's 5.5 px stave every system reserved about 85 px above a
  // 22 px staff and a page fitted four systems where six belong (Dann at the
  // browser, 2026-08-06). Shrinking `staffMidY` would move every coordinate
  // in the system and could clip a high tessitura; cropping the viewBox
  // leaves every element's own y untouched, so the `data-event-id`
  // hit-testing math is unaffected, and the headroom is sized by what
  // actually occupies it (Gould r184: a gap is sized by what must live
  // inside it), never by a constant.
  //
  // `paginateScore` MUST read this viewBox's min-y. `viewBoxOf` was written
  // when the origin was always 0.
  const top = Math.max(0, Math.floor(Math.min(ink.highest, staffTop) - sp(1) - (placed.some((p) => analyzed.events[p.ev.id]?.crossing) ? CROSSING_RING_HEADROOM : 0)));
  const height = cyrY + 20 - top;
  parts[0] = `<svg viewBox="0 ${top} ${width} ${height}" xmlns="http://www.w3.org/2000/svg" font-family="'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif">`;
  return parts.join('\n');
}

/**
 * Markings, printed slurs, ties, derived slur (N.188).
 * Markings first: a slur lifts over a mark standing between it and its head
 * (Gould r70, as the project's extraction words it), so it must see them.
 */
function drawMarksAndArcs(frame: StaffFrame, lay: SystemLayout, beams: Beams, brackets: BracketRec[], melisma: MelismaRuns, openAccLeft: number | undefined): void {
  const { parsed, analyzed, options, o, smufl, ed, sp, yFor, glyphSize, M, beamT, stemLen, staffTop, staffBottom, ink, parts } = frame;
  const { head, placed, contentRight } = lay;
  const { slurredIdx } = melisma;
  const stemUp = (ev: VocalLineEvent, noteY: number): boolean => stemUpFor(frame, beams, ev, noteY);
  let arcCtx: ArcCtx = {
    placed,
    o,
    smufl,
    sp,
    yFor,
    analyzed,
    headNameFor: headNameOf,
    stemUpFor: stemUp,
    beamStemById: beams.stems,
    stemLen,
    stemHalfUp: M.stemHalfUp,
    stemHalfDown: M.stemHalfDown,
    staffTop,
    staffBottom,
    contentLeft: head.contentLeft,
    headRight: head.meterInk ? head.meterRight : head.ksEnd,
    openAccLeft,
    contentRight,
    arcInk: arcInkOf(ed, sp),
    lowestInk: ink.lowest,
    highestInk: ink.highest,
  };
  const widen = (out: { lowestInk: number; highestInk: number }): void => {
    ink.lowest = Math.max(ink.lowest, out.lowestInk);
    ink.highest = Math.min(ink.highest, out.highestInk);
    arcCtx = { ...arcCtx, lowestInk: ink.lowest, highestInk: ink.highest };
  };
  const markings = drawMarkings({
    parsed,
    font: smufl,
    fontFamily: escAttr(o.fontFamily),
    glyphSize,
    lineGap: o.lineGap,
    staffMidY: o.staffMidY,
    placed,
    yFor,
    headOf: (ev, y) => {
      // The primitive head is an ellipse 4.6 px high each way, as the draw loop has it.
      if (!smufl) return { top: y - 4.6, bottom: y + 4.6, halfW: M.headHalfW(ev.duration.base) };
      const g = smufl.glyph(headNameOf(ev.duration.base));
      return { top: y - sp(g.bBoxNE[1]), bottom: y - sp(g.bBoxSW[1]), halfW: M.headHalfW(ev.duration.base) };
    },
    stemOf: (ev, y) => {
      const up = stemUp(ev, y);
      return { up, tipY: hasStem(ev.duration.base) ? (beams.stems.get(ev.id)?.tipY ?? y + (up ? -stemLen : stemLen)) : null };
    },
  });
  parts.push(...markings.parts);
  widen({ lowestInk: markings.lowest, highestInk: markings.highest });
  let beamLow = ink.lowest;
  for (const s of beams.stems.values()) beamLow = Math.max(beamLow, s.tipY + beamT / 2);
  const slurredBelowIdx = new Set<number>();
  const printedPlans = planPrintedSlurs(arcCtx, options.slurAcross ?? new Set<string>(), options.slurThrough ?? [], markings, brackets, beamLow, slurredIdx, slurredBelowIdx);

  const tiesOut = drawTies(arcCtx, slurredIdx, slurredBelowIdx, options.tieAcross);
  parts.push(...tiesOut.parts);
  widen(tiesOut);
  const derivedOut = drawDerivedSlurs(arcCtx, melisma.spans);
  parts.push(...derivedOut.parts);
  widen(derivedOut);
  const printedOut = drawPrintedSlurs(arcCtx, printedPlans);
  parts.push(...printedOut.parts);
  widen(printedOut);
}
