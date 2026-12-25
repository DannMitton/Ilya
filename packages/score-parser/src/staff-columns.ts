/**
 * The horizontal layout of a system: one column for each note, rest, and run of silent bars, and the least room each needs.
 */

import { DEFAULTS, type StaffRenderOptions } from './staff-options';
import { METER_RUN_IN_SP } from './staff-options';
import { keyChangeLayout, keyChangeRoom, thinBarPx, type KeyChangeGlyph, type KeyChangeLayout } from './key-change';
import { ACCIDENTAL_SMUFL, inkMetrics } from './ink-metrics';
import { graceRoom, type GraceMetrics } from './grace-draw';
import { ACC_GAP_PX, INK_CLEAR_SP, TURNING_TRAIL_SP, columnInk, type ColumnInk } from './column-ink';
import type { ParsedScore, TimeSignature, VocalLineEvent } from './types';
import { accidentalStateAtEndOf, carryIntoMeasure, graceAccidentalDrawn, keyDeclaredAt, keyInForce, newAccidentalCarry, outgoingKeyAfter } from './accidental-carry';
import { HYPHEN_GAP_PX, underlayHalfWidth } from './underlay-metrics';
import { joinsWord } from './underlay-channels';
import { clipRun, meterDeclaredAt, tacetRuns, type TacetRun } from './tacet-run';
import type { AnalyzedScore } from './analysis-types';
import { chooseClef } from './clef-select';
import { HEAD_RUN_IN_SP, METER_BARLINE_CLEAR_SP, METER_KEY_CLEAR_SP, meterInk } from './system-head';
import { graceGroupsOf } from './grace';

/**
 * Extra room at a barline. `page-layout.ts` does not read this constant: it
 * calls `layoutColumns`, which adds it to each advance, so the estimate sees it
 * through the shared walk (read 2026-09-16, N.139).
 */
export const BARLINE_ROOM = 14;

/**
 * How far a measure-opening barline stands left of the column it opens, in px.
 * The draw loop wrote this as a bare `nx - 18`; named at N.139 because the meter
 * room is added to it and the layout walk has to know it.
 */
export const BARLINE_TO_COLUMN_PX = 18;

/**
 * THE TACET MEASURE'S GEOMETRY, AND IT IS CONVENTION RATHER THAN GOULD.
 *
 * N.104. Dann's ruling, 2026-08-27: "We absolutely must represent measures
 * without voice content with a single rest and a number overtop of it saying
 * how many measures are tacet for voice."
 *
 * GOULD HOLDS NOTHING HERE, and the project says so about itself. The priors
 * memo, at its own line 220: "Rest geometry entirely: pp.34 to 38 are
 * unphotographed, so no dimensional priors exist for rests at all." There is
 * no Gould dimension in this project for a rest of any kind, so there is none
 * for a multibar rest's length, its numeral's size, or that numeral's
 * clearance. Every number in this block is CONVENTION, recorded as convention
 * the way the tie's 0.40 is recorded as Dann's eye. If pp. 34 to 38 are ever
 * photographed, these are the four numbers to check.
 *
 * WHAT IS NOT CONVENTION, and deliberately: the bar's own thickness and the
 * proportion of its terminal serifs. Those come from the font. Finale Maestro
 * carries `restHBarLeft`, `restHBarMiddle` and `restHBarRight`, SMuFL's
 * composable H-bar, so the mark's weight is the face's own and this desk
 * invents no part of it. `smufl-metadata.ts` names the four codepoints.
 */
export const TACET_REST = {
  /**
   * The width one consolidated tacet measure occupies, barline to barline, in
   * stave-spaces. Fixed, not graduated by the count: a run of 2 and a run of
   * 30 take the same room and differ only in the numeral, which is standard
   * practice.
   *
   * PROVENANCE: DANN'S EYE, 2026-08-29, choosing 8 from the three weights in
   * section A of `docs/sessions/drawing-n104-tacet-weights_r1_2026-08-27.html`,
   * where every plate is the real renderer's real output on the engraved
   * Without Sun song 1 and a sung 12/8 bar of that song runs about 20
   * stave-spaces. It replaces the 12 the desk chose at the browser on
   * 2026-08-27. What he saw in the plates is not recorded here; the choice is.
   *
   * **This is convention rather than Gould**, like every number in this block,
   * and it is recorded here the way the tie's 0.40 is recorded as his eye.
   */
  measureSp: 8,
  /**
   * How far the H-bar stops short of the barline at each end, in
   * stave-spaces. The bar is a mark inside a measure, not a rule joining two
   * barlines, so it needs air at both ends or it reads as a tie between them.
   */
  barInsetSp: 1.25,
  /**
   * Clearance from the top staff line to the bottom of the numeral, in
   * stave-spaces.
   */
  numeralClearanceSp: 0.9,
  /**
   * Numeral size, as a multiple of the notation glyph size. The digits are the
   * time-signature digits (`timeSig0` to `timeSig9`), which is what SMuFL
   * supplies for this and what every engraver sets the count in; 1 is
   * therefore "the size of a time signature".
   */
  numeralScale: 1,
} as const;

/**
 * Key-signature octaves per clef, written. treble-8vb uses the treble table an
 * octave lower: `yFor` places SOUNDING pitches there (middle line B3), so the
 * glyphs land on the print's lines only if the octave drops by one (row 127).
 */
/** N.192: one key-change glyph's step in px: its width plus the head's 1 px (9 where no font is loaded, as the head has it). */
export function keyStepFor(options: StaffRenderOptions): (kind: KeyChangeGlyph['kind']) => number {
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  return (kind) => (options.font ? lineGap * options.font.glyph(ACCIDENTAL_SMUFL[kind === 'sharp' ? 1 : kind === 'flat' ? -1 : 0]).widthSp + 1 : 9);
}

/** N.187: the widths grace notes need, from the same metrics the sung notes use. */
export function graceMetricsFor(options: StaffRenderOptions): GraceMetrics {
  const M = inkMetrics(options);
  return { lineGap: M.lineGap, headW: 2 * M.headHalfW('quarter'), accW: (alter, drawn) => (drawn === 'parens' ? M.parensW(alter) : M.accidentalW(alter)), accGap: ACC_GAP_PX };
}

/** N.192: the px a system ending at `toMeasure` adds for its courtesy key signature (0 where its next bar keeps the key). `sliceWidth` adds it. */
export function keyCourtesyRoom(parsed: ParsedScore, toMeasure: number, options: StaffRenderOptions): number {
  const to = Number.isFinite(toMeasure) ? outgoingKeyAfter(parsed, toMeasure) : undefined;
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const layout = to === undefined ? undefined : keyChangeLayout(keyInForce(parsed, toMeasure), to, keyStepFor(options));
  return layout ? keyChangeRoom(layout, lineGap, thinBarPx(lineGap, options.font?.engravingDefaults.thinBarlineThickness), true) : 0;
}

/**
 * The minimum x-advance from one event's column to the next, and the SINGLE
 * definition of it: `page-layout.ts` calls this rather than mirroring the
 * arithmetic, because that file's own comment warned that a renderer spacing
 * change would otherwise drift silently away from the pagination estimate.
 *
 * Three terms compete and the widest wins:
 *   1. `minGap`, the floor;
 *   2. the duration term, `pxPerWhole` per whole note (still strictly
 *      proportional, which Gould p. 40 prints as the version NOT to use;
 *      contradiction 38, not addressed here);
 *   3. the TEXT term, new in N.6b-1: half the previous column's underlay plus
 *      half this one's, plus half a stave-space of clearance. Gould r8 makes
 *      vocal spacing answer to syllable width as well as rhythm, and r235
 *      sets that half-stave-space as the hard floor with nothing colliding.
 */
export function columnAdvance(
  prevEv: VocalLineEvent,
  ev: VocalLineEvent | undefined,
  prevDurWhole: number,
  options: StaffRenderOptions = {},
  prevInk?: ColumnInk,
  nextInk?: ColumnInk,
): number {
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const minGap = options.minGap ?? DEFAULTS.minGap;
  const pxPerWhole = options.pxPerWhole ?? DEFAULTS.pxPerWhole;
  // `ev` is undefined for the trailing advance past the final column, where
  // there is no following text to clear, only the last syllable's own half.
  // That case gets a FULL stave-space rather than a half: the barline lands
  // there, and half a stave-space put the last syllable hard against it
  // (Dann at the browser, 2026-08-06, on [nuf]).
  const textNeed =
    underlayHalfWidth(prevEv, options, 'right') + (prevInk?.ringReach ?? 0) +
    (ev
      ? underlayHalfWidth(ev, options, 'left') + (nextInk?.ringReach ?? 0) +
        // N.129 step 2: inside a word the gap must hold a hyphen.
        Math.max(lineGap * 0.5, joinsWord(prevEv, ev, options) ? HYPHEN_GAP_PX : 0)
      : lineGap);
  /* THE INK TERM (N.103). The previous column's rightmost ink, this column's
     leftmost ink, and a clearance between them. `TURNING_TRAIL_SP` replaces
     `INK_CLEAR_SP` where the previous column's rightmost ink is a turning unit
     N.106 displaced, on Dann's ruling of 2026-09-02: the biglyph relates to the
     note BEFORE it, and a page that seats it 0.25 spaces from its parent and
     0.5 from the next note says the opposite.

     ABSENT INK MEANS NO TERM, not a zero-width column. A caller that does not
     measure ink gets exactly the three terms it got before N.103, which is what
     keeps every existing caller and test honest.

     The trailing advance past the last column has no `nextInk`, so its ink term
     is the previous column's own ink plus the clearance. That keeps a displaced
     turning unit off the barline it runs into. */
  const inkNeed = prevInk
    ? prevInk.right + (prevInk.ringReach ?? 0) +
      (nextInk ? nextInk.left + (nextInk.ringReach ?? 0) : 0) +
      lineGap * (prevInk.turningDisplaced ? TURNING_TRAIL_SP : INK_CLEAR_SP)
    : 0;
  return Math.max(minGap, prevDurWhole * pxPerWhole, textNeed, inkNeed);
}

/**
 * One column of the system: an event, or a run of tacet measures.
 *
 * `advance` is the px from the previous column to this one at the minimum
 * width, before any justification stretch, and it already includes
 * `BARLINE_ROOM` where the column opens a measure, and `meterRoom` where that
 * measure declares a meter.
 */
interface LayoutColumn {
  ev?: VocalLineEvent;
  tacet?: TacetRun;
  advance: number;
  newMeasure: boolean;
  /** N.139. The meter this column's measure declares, where it opens one mid-system. */
  meter?: TimeSignature;
  /**
   * N.139. The px the meter adds between the measure's barline and this column,
   * unstretched: the barline draws at `x - BARLINE_TO_COLUMN_PX - meterRoom`.
   * 0 where no meter draws, plus a crossing ring's reach where the column opening the measure crosses (row 78c).
   * N.192: it holds a key change's room too, and `key` says which.
   */
  meterRoom: number;
  key?: KeyChangeLayout;
  /** N.187: the grace notes before this column's note take `graceRoom` px of its advance (and of `meterRoom`, where it opens a bar); `graceLeft` is its ink's reach left of `x`, where they end. After-graces: `graceRight`. */
  graceLeft?: number;
  graceRight?: number;
}

/**
 * N.139. THE METER'S ROOM LIVES IN THE ADVANCE, and that is the whole of
 * keeping pagination honest: `sliceWidth` sums these same advances, so a meter
 * reserved here is a meter the paginator sees. Only a column that opens a
 * measure mid-system can carry one; the first column of a walk has advance 0
 * and its measure's signature, if any, belongs to the head.
 *
 * A NOTE COLUMN: barline, `METER_BARLINE_CLEAR_SP`, the digits, then
 * `METER_RUN_IN_SP` to the column's leftmost ink. The barline already stands
 * `BARLINE_TO_COLUMN_PX` left of the column, so only the excess is added.
 *
 * A TACET COLUMN: barline, clearance, digits, and then the run-in less the
 * H-bar's own inset, which the rest already stands off its left bound.
 */
function roomForDeclared(parsed: ParsedScore, options: StaffRenderOptions, measureIndex: number, inkLeft: number | undefined): Pick<LayoutColumn, 'meter' | 'meterRoom' | 'key'> {
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const thin = thinBarPx(lineGap, options.font?.engravingDefaults.thinBarlineThickness);
  const keyStep = keyStepFor(options);
  const meter = meterDeclaredAt(parsed, measureIndex);
  const mi = meterInk(meter, options);
  /* N.192. A key declared here draws between the barline and the meter: barline, the light double's
     second stroke, the signature, `METER_KEY_CLEAR_SP`, then the digits. */
  const kd = keyDeclaredAt(parsed, measureIndex);
  const key = kd ? keyChangeLayout(kd.from, kd.to, keyStep, parsed.measures[measureIndex]?.doubleBarBefore) : undefined;
  if ((!meter || !mi) && !key) return { meterRoom: 0 };
  const keyEnd = key ? keyChangeRoom(key, lineGap, thin) : 0;
  const lead = (key ? keyEnd : METER_BARLINE_CLEAR_SP * lineGap) + (meter && mi ? (key ? METER_KEY_CLEAR_SP * lineGap : 0) + mi.width : 0);
  const runIn = mi ? (options.meterRunInSp ?? METER_RUN_IN_SP) : HEAD_RUN_IN_SP;
  const meterRoom =
    inkLeft === undefined
      ? lead + Math.max(0, runIn - TACET_REST.barInsetSp) * lineGap
      : Math.max(0, lead + runIn * lineGap + inkLeft - BARLINE_TO_COLUMN_PX);
  return { ...(meter && mi ? { meter } : {}), meterRoom, ...(key ? { key } : {}) };
}

/**
 * The system's columns and the trailing advance past the last one.
 *
 * ONE function, called by `renderAnalyzedStaff` and by `page-layout.ts`'s
 * `sliceWidth`, so the packing estimate and the rendering cannot drift apart.
 * N.6b-1 made `columnAdvance` and `BARLINE_ROOM` shared for that reason;
 * N.104 adds a second kind of column, and sharing the whole walk rather than
 * two more constants is what keeps that guarantee.
 *
 * A tacet run breaks the ink-to-ink chain: the column after it is spaced by
 * the run's own width rather than by `columnAdvance`, because there is no
 * previous syllable whose underlay has to clear the next one.
 *
 * `fromMeasure` and `toMeasure` bound the walk for `sliceWidth`, which asks
 * about a range of an unsliced score. Omit them to walk the whole score.
 */
export function layoutColumns(
  parsed: ParsedScore,
  options: StaffRenderOptions = {},
  fromMeasure = -Infinity,
  toMeasure = Infinity,
  analyzed?: AnalyzedScore,
): { columns: LayoutColumn[]; trailing: number } {
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const runWidth = TACET_REST.measureSp * lineGap;
  const runs = tacetRuns(parsed, options.breakRunsAt, options.measureOffset ?? 0).filter((r) => r.toMeasure >= fromMeasure && r.fromMeasure <= toMeasure).map((r) => clipRun(r, fromMeasure, toMeasure));
  const events = parsed.vocalLine.filter(
    (e) => e.measureIndex >= fromMeasure && e.measureIndex <= toMeasure,
  );

  /* N.103's threading, and it is the whole of it: the walk that already knows
     the column order carries the accidental state forward and measures each
     column's ink as it passes, so `columnAdvance` receives the two ink
     measurements it needs and neither call site has to assemble them.

     THE SEED. `incomingAccidentals` is what `paginateScore` hands the renderer
     for a rebased slice. `sliceWidth` asks about a measure range of an unsliced
     score instead, so there is no such option and the state entering
     `fromMeasure` is computed here from `accidentalStateAtEndOf`, which is the
     same call `paginateScore` makes for the renderer. The two call sites
     therefore start from the same state by two routes that cannot disagree,
     because the route is one function.

     NO ANALYSIS MEANS NO TURNING INK, which is correct rather than degraded: a
     score with no measured voice draws no turning layer at all. */
  const firstBar = Number.isFinite(fromMeasure) ? Math.max(0, fromMeasure) : 0;
  const fifths = keyInForce(parsed, firstBar);
  const inkOptions: StaffRenderOptions = { ...options, clef: options.clef ?? chooseClef(parsed) };
  // N.192: nothing carries across a change of key, so a slice that opens on one inherits no accidentals.
  const carry = newAccidentalCarry(
    fifths,
    options.incomingAccidentals ??
      (Number.isFinite(fromMeasure) && !keyDeclaredAt(parsed, firstBar) ? accidentalStateAtEndOf(parsed, fromMeasure - 1, fifths) : undefined),
    (m) => keyInForce(parsed, m),
  );
  const turningAcc: Record<string, number> = {};
  const inkOf = (ev: VocalLineEvent): ColumnInk =>
    columnInk(ev, analyzed?.events[ev.id], carry, turningAcc, inkOptions);

  const meterRoomFor = (measureIndex: number, inkLeft: number | undefined) => roomForDeclared(parsed, options, measureIndex, inkLeft);

  const columns: LayoutColumn[] = [];
  let prevMeasure = -1;
  let prevDurWhole = 0;
  let prevEv: VocalLineEvent | undefined;
  let prevInk: ColumnInk | undefined;
  // Set by a tacet column, spent by the column after it.
  let owedByTacet = 0;
  let runCursor = 0;
  /** N.187: the room an after-grace took, spent by the column after it (or the trailing advance). */
  let pendingAfter = 0;
  const graces = graceGroupsOf(parsed.graceNotes);
  const gm = graceMetricsFor(options);

  const openRun = (run: TacetRun): void => {
    const room = columns.length === 0 ? { meterRoom: 0 } : meterRoomFor(run.fromMeasure, undefined);
    columns.push({
      tacet: run,
      advance:
        columns.length === 0
          ? 0
          : owedByTacet + (prevEv ? columnAdvance(prevEv, undefined, prevDurWhole, options, prevInk) : 0) + BARLINE_ROOM + (prevInk?.ringReach ?? 0) + room.meterRoom, // a tacet run right after another pays the width the first owes (strophic lane A follow-up)
      newMeasure: columns.length > 0,
      ...room,
    });
    prevMeasure = run.toMeasure;
    prevEv = undefined;
    prevInk = undefined;
    owedByTacet = runWidth;
  };

  for (const ev of events) {
    while (runCursor < runs.length && runs[runCursor].fromMeasure < ev.measureIndex) {
      openRun(runs[runCursor]);
      runCursor += 1;
    }
    const newMeasure = ev.measureIndex !== prevMeasure;
    /* N.187. The grace notes before this note judge their accidentals first, as they are sung first, and take
       room before it; after-graces judge after it and take room after it (the next column's advance). */
    const gg = graces.get(ev.id);
    let beforeRoom = 0;
    if (gg?.before.length) {
      carryIntoMeasure(carry, turningAcc, ev.measureIndex);
      beforeRoom = graceRoom(gg.before, gg.before.map((g) => graceAccidentalDrawn(g, carry)), gm);
    }
    /* MEASURED BEFORE THE ADVANCE IS SPENT, and every column is measured even
       where its advance is not: the carry has to see every note in order or the
       next bar's courtesy is wrong. */
    const ink = inkOf(ev);
    let advance: number;
    let room: ReturnType<typeof roomForDeclared> = { meterRoom: 0 };
    if (owedByTacet > 0) {
      room = meterRoomFor(ev.measureIndex, ink.left); room = { ...room, meterRoom: room.meterRoom + (ink.ringReach ?? 0) };
      advance = owedByTacet + BARLINE_ROOM + room.meterRoom;
      owedByTacet = 0;
    } else if (prevEv) {
      if (newMeasure) { room = meterRoomFor(ev.measureIndex, ink.left); room = { ...room, meterRoom: room.meterRoom + (ink.ringReach ?? 0) }; }
      advance =
        columnAdvance(prevEv, ev, prevDurWhole, options, prevInk, ink) + (newMeasure ? BARLINE_ROOM + (prevInk?.ringReach ?? 0) : 0) + room.meterRoom;
    } else {
      advance = 0;
    }
    let afterRoom = 0;
    if (gg?.after.length) afterRoom = graceRoom(gg.after, gg.after.map((g) => graceAccidentalDrawn(g, carry)), gm);
    // The first column has the head's run-in to spend (at least a space, the loupe's own); a later one takes the room whole, and a bar's barline stands that much further left.
    const first = columns.length === 0 && owedByTacet === 0 && !prevEv;
    if (beforeRoom) {
      advance += first ? Math.max(0, beforeRoom - lineGap * 0.9) : beforeRoom;
      if (!first && newMeasure) room = { ...room, meterRoom: room.meterRoom + beforeRoom };
    }
    advance += pendingAfter;
    pendingAfter = afterRoom;
    columns.push({ ev, advance, newMeasure: newMeasure && columns.length > 0, ...room, ...(gg?.before.length ? { graceLeft: ink.left } : {}), ...(gg?.after.length ? { graceRight: ink.right } : {}) });
    prevMeasure = ev.measureIndex;
    prevDurWhole = ev.duration.fraction.numerator / ev.duration.fraction.denominator;
    prevEv = ev;
    prevInk = ink;
  }
  // A run that ends the system has no following event to open it.
  while (runCursor < runs.length) {
    openRun(runs[runCursor]);
    runCursor += 1;
  }

  const trailing =
    (owedByTacet > 0
      ? owedByTacet
      : prevEv
        ? columnAdvance(prevEv, undefined, prevDurWhole, options, prevInk)
        : 0) + pendingAfter;
  return { columns, trailing };
}
