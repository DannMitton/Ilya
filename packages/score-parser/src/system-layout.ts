/**
 * Where every column of one system stands: the least advances of `layoutColumns`, justified to the system's width.
 */
import { keyInForce } from './accidental-carry';
import { keyChangeLayout, keyChangeRoom, thinBarPx, type KeyChangeLayout } from './key-change';
import { round2 } from './round2';
import { keyStepFor, layoutColumns } from './staff-columns';
import type { Placed, StaffFrame } from './staff-frame';
import { headMeterSignature, systemHead } from './system-head';
import type { TacetRun } from './tacet-run';
import type { TimeSignature } from './types';

/** A run of silent bars where it stands on the page. */
export interface PlacedTacet {
  run: TacetRun;
  x: number;
  nextX?: number;
  /** N.139: the barline of the column after the run stands this much further left. */
  nextMeterRoom: number;
  newMeasure: boolean;
  meter?: TimeSignature;
  meterRoom: number;
  key?: KeyChangeLayout;
}

export type SystemLayout = ReturnType<typeof layOutSystem>;

export function layOutSystem(frame: StaffFrame) {
  const { parsed, analyzed, options, o, smufl, ed, clef, fifths, sp } = frame;
  // ── Layout: assign x by onset, insert barlines at measure changes ──
  // Pass one: every column's MINIMUM advance, from `layoutColumns`, which
  // `sliceWidth` also calls so the packing estimate and the rendering agree.
  /* N.103: the layout walk is given the ANALYSIS and the resolved clef, which
     is what lets it see the turning layer and the sung note's stave position.
     `sliceWidth` passes the same two, so the packing estimate and this render
     measure the same ink. Passing `clef` matters on its own: this call used to
     take raw `options`, so a score whose clef the renderer resolved by
     heuristic was packed under whatever `chooseClef` made of the unsliced
     score, and until N.103 nothing in the advance depended on the clef. */
  const { columns: steps, trailing } = layoutColumns(
    parsed,
    { ...options, clef },
    undefined,
    undefined,
    analyzed,
  );
  /* N.139. THE HEAD, from the one function `sliceWidth` also calls, so the
     first column stands where the packing estimate put it. The opening meter
     draws where the render opens the piece, or where the bar before this slice
     counted in another meter. */
  const headMeterSig = headMeterSignature(
    parsed.measures[0]?.timeSignature,
    options.incomingTimeSignature,
    o.measureOffset === 0,
  );
  const head = systemHead(options, clef, fifths, headMeterSig);
  const naturalSpan = steps.reduce((total, s) => total + s.advance, 0) + trailing;

  // Pass two: justify. The whole span scales by one factor, so the duration
  // proportions the advances encode survive the stretch (Gould r97 spaces by
  // a compressed duration curve; stretching uniformly preserves whatever
  // curve is in force). Stretch only: `columnAdvance` already returned the
  // minimum each column needs, and compressing would undo r235's floor.
  const thin = thinBarPx(o.lineGap, smufl?.engravingDefaults.thinBarlineThickness);
  const closingWeights = { thin: smufl ? round2(sp(ed!.thinBarlineThickness)) : 1, thick: smufl ? round2(sp(ed!.thickBarlineThickness)) : 1.6, halfSpace: sp(0.5) };
  const keyStep = keyStepFor(options);
  /* N.192. A change of key that falls at a system break closes THIS system with a courtesy signature after
     its barline (a double barline, drawn inside the width as the final pair is). The columns justify to the
     target width less its room, so `sliceWidth` and the render agree. DEPARTS FROM THE 2026-08-06 RULING
     ("the system ends at its barline") AT SUCH A SYSTEM ONLY: N.192's own spec. */
  const courtesy = options.outgoingKeySignature === undefined ? undefined : keyChangeLayout(keyInForce(parsed, parsed.measures.length - 1), options.outgoingKeySignature, keyStep);
  const courtesyRoom = courtesy ? keyChangeRoom(courtesy, o.lineGap, thin, true) : 0;
  const targetSpan = (options.targetWidth ?? 0) - courtesyRoom - head.contentLeft;
  const stretch = naturalSpan > 0 && targetSpan > naturalSpan ? targetSpan / naturalSpan : 1;

  const placed: Placed[] = [];
  /**
   * The tacet columns, kept apart from `placed` on purpose: every pass after
   * this one (beams, tuplets, the underlay, the hit targets, the analysis
   * layer) walks `placed` and asks each member for a pitch, a syllable or a
   * duration. A run of silent measures has none of those, so it is drawn by
   * its own pass and is invisible to all of them.
   *
   * `nextX` is the x of the column that follows, which is what bounds the
   * run's measure on the right; it is undefined for a run that ends the
   * system, where the closing barline bounds it instead.
   */
  const tacetPlaced: PlacedTacet[] = [];
  let x = head.contentLeft;
  const xs: number[] = [];
  for (const s of steps) {
    x += s.advance * stretch;
    xs.push(round2(x));
  }
  steps.forEach((s, i) => {
    if (s.ev) placed.push({ ev: s.ev, x: xs[i], newMeasure: s.newMeasure, meter: s.meter, meterRoom: s.meterRoom, key: s.key, graceLeft: s.graceLeft, graceRight: s.graceRight });
    else if (s.tacet)
      tacetPlaced.push({
        run: s.tacet,
        x: xs[i],
        nextX: xs[i + 1],
        nextMeterRoom: steps[i + 1]?.meterRoom ?? 0,
        newMeasure: s.newMeasure,
        meter: s.meter,
        meterRoom: s.meterRoom,
        key: s.key,
      });
  });
  const contentRight = round2(head.contentLeft + naturalSpan * stretch);
  // The system ends AT its barline. No empty stave past it: Gould's r242
  // end-of-stave allowance is for a barline falling before the stave's end,
  // and where the barline is the end there is nothing to allow for (Dann's
  // ruling, 2026-08-06, against his own Appendix C engraving). The 2 px is
  // stroke room so the barline is not clipped by the viewBox.
  //
  // Kept identical for a final system: the r96 thin-plus-thick pair is drawn
  // INSIDE this width rather than added to it, so `sliceWidth`'s packing
  // estimate cannot diverge from the rendering by knowing which slice is last.
  const width = round2(contentRight + courtesyRoom);
  return { head, headMeterSig, thin, closingWeights, keyStep, courtesy, placed, tacetPlaced, contentRight, width };
}
