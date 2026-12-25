/**
 * What a caller tells the staff renderer (`renderAnalyzedStaff`), and what it takes for granted where the caller says nothing.
 */

import type { UnderlayChannels } from './underlay-channels';
import type { RenderClef } from './clef-select';
import type { PreparedSmuflFont } from './smufl-metadata';
import type { TimeSignature } from './types';
import type { TieAcross } from './printed-marks';
import { STAVE_LINE_GAP } from './ink-metrics';

/**
 * THE RUN-IN FROM THE METER TO THE MUSIC, in stave-spaces. Gould rule 240,
 * p. 42, TIME-SIGNATURE ROW: two stave-spaces from a time signature to a first
 * note that carries no accidental. The same table gives the clef and the key
 * signature 2.5, and the time signature its own, smaller figure; the header's
 * `HEAD_RUN_IN_SP` is the key-signature row and is not this one.
 *
 * Ruled by Dann 2026-09-14, after the build had borrowed the key signature's 2.5
 * (`docs/memory/OPEN.md`, section N.138). Read from
 * `docs/sessions/memo-gould-dimensional-priors_r1_2026-08-24.md:113`, where the
 * row is FLAGGED as read from small table numerals and owed a re-verification;
 * he ruled on it knowing that, and it joins the Gould re-shoot.
 *
 * ONE CONSTANT FOR TWO SURFACES. N.138 wrote it in the web app's `loupe.ts`;
 * N.139 moved it here, where the page renderer can read it, and the loupe
 * imports it, so the page and the loupe stand the meter off the music alike.
 *
 * NOT IMPLEMENTED, recorded: the row's shorter figures for a first note that
 * carries one accidental (1) or two or more (1).
 */
export const METER_RUN_IN_SP = 2;

export interface StaffRenderOptions extends UnderlayChannels {
  staffMidY?: number;   // y of the middle staff line
  lineGap?: number;     // px between adjacent staff lines
  leftMargin?: number;  // x where the stave's lines begin; the head is laid out forwards from it (N.139)
  pxPerWhole?: number;  // horizontal px per whole-note of onset time
  minGap?: number;      // minimum px between successive events
  runOnTieSp?: number;  // a slice's last note tied forward draws its tie this many stave spaces past the closing barline, as `data-tie-runon` (the loupe; absent on the page)
  meterRunInSp?: number; // stave spaces from a time signature to the first note; default METER_RUN_IN_SP (the page's 2). The loupe passes 1.
  /**
   * Render clef. Omit to let the renderer assess the input and choose
   * (source clef when captured, else the tessitura heuristic; v37
   * §A.17). `paginateScore` resolves this ONCE per score so systems
   * never flip clef mid-piece.
   */
  clef?: RenderClef;
  /** SMuFL mode: prepared font metadata. Omit for primitive shapes. */
  font?: PreparedSmuflFont;
  /** CSS font-family for SMuFL glyph text (must match the loaded FontFace). */
  fontFamily?: string;
  /**
   * True only for the system that ends the PIECE. Gould r96 gives the
   * beam-thick-plus-thin final barline to the end of a movement, and r224
   * restates it: only the bar that actually ends the piece takes it. Before
   * this option every system drew one, so every system announced the song was
   * over (Dann's ruling, 2026-08-06). `paginateScore` sets it on the last
   * slice; a standalone render leaves it false and gets an ordinary barline.
   */
  finalBarline?: boolean;
  /**
   * The width the system must fill (N.6b-2). Dann's ruling, 2026-08-06:
   * every system is the SAME width and touches both margins. The renderer
   * lays the columns out at their minimum widths first, then stretches the
   * whole span to land exactly here.
   *
   * Stretch only, never compress: the minimums come from `columnAdvance`,
   * which enforces Gould r235's half-stave-space floor, so squeezing below
   * them would put the collisions back. A system whose natural width already
   * exceeds the target is left alone and overflows, which is visible rather
   * than silent.
   *
   * Omit for a standalone render, which then sizes to its content.
   */
  targetWidth?: number;
  /**
   * The original measure index this slice starts at (N.104).
   *
   * `sliceScore` rebases a slice's measure indices to start at 0, so a
   * renderer that printed its own indices would print the slice's scale while
   * `data-system` prints the score's. Everything else on the page already
   * uses the score's scale: `data-system` carries `fromMeasure-toMeasure` in
   * original indices, and an event id carries the original measure index
   * because the parser mints it. `paginateScore` sets this to the slice's
   * `fromMeasure` so `data-tacet` joins them rather than opening a second
   * scale. A standalone render leaves it 0, which is the truth there.
   */
  measureOffset?: number;
  /** Strophic lane A, D7: printed bar indices (of the whole score) at which a multibar rest must not run on from the bar before. */
  breakRunsAt?: ReadonlySet<number>;
  /**
   * The sung line's accidental state at the END of the measure before this
   * slice's first measure (N.102 increment 1b), keyed as `measureAcc` keys it.
   *
   * WHY A SLICE NEEDS TELLING. `paginateScore` renders every system through its
   * own call on a slice whose measure indices `sliceScore` has rebased to 0, so
   * the measure before a system break is drawn by a different call and its
   * closing state is not reachable from inside this one. Until this option, no
   * courtesy accidental was ever drawn on a measure that opens a system, and a
   * cancellation a singer needs was silently lost at every line break.
   *
   * `accidentalStateAtEndOf` computes it, and `paginateScore` passes it. A
   * standalone render omits it, which is the truth there: nothing precedes the
   * measures it holds.
   *
   * IT SEEDS THE FIRST MEASURE AND NOTHING ELSE. Every later measure in the
   * slice takes its carry from the measure this call itself just drew.
   */
  incomingAccidentals?: Record<string, number>;
  /**
   * N.139. The meter in force in the measure before this slice's first measure.
   *
   * The same gap `incomingAccidentals` fills, for the meter: a slice starts at
   * measure 0 and cannot see what the bar before its system break counted in,
   * so a change of meter that falls on a system's first measure is invisible
   * from inside this call. Where it is passed and differs from the slice's
   * first measure, the head draws the new signature.
   *
   * NOTHING PASSES IT YET. `paginateScore` would, in one line; that file was
   * outside N.139's scope and the change is reported rather than made. Until
   * then a change landing on a system's first measure draws nothing.
   * A render with `measureOffset` 0 opens the piece and always draws its
   * signature, so this is not read there.
   */
  incomingTimeSignature?: TimeSignature;
  /** N.192: the fifths of the key the NEXT system opens on, where it differs from this one's last bar; this system then closes with a double barline and a courtesy signature. */
  outgoingKeySignature?: number;
  /** N.192: the source prints a light-light double barline at that break; only then does the closing barline double. */
  outgoingDoubleBar?: boolean;
  /**
   * N.188. Whether the whole vocal line carries a printed slur that found its
   * partner (`ParsedScore.carriesPrintedSlurs`). Computed once by the parser and
   * handed in by `renderSystemSlice`, so the page, the print, and the loupe agree
   * on whether Ilya's own melisma slur may be drawn: a slice sees only its own
   * measures and cannot decide this alone. Absent reads from `parsed`.
   */
  printedSlurs?: boolean;
  /**
   * N.188. The slur ends of this slice whose partner is on ANOTHER system, by
   * `slurEndKey`. Only the whole line can say whether a partner outside the slice
   * exists, so `renderSystemSlice` computes it; an end in neither this slice nor
   * this set has a partner that is gone, and draws nothing.
   */
  slurAcross?: ReadonlySet<string>;
  /**
   * N.188. The slurs that started before this slice and stop after it, so cross
   * it with no end of their own on it (`slursThrough`); named by their start event.
   */
  slurThrough?: ReadonlyArray<{ id: string; placement?: 'above' | 'below' }>;
  /** The notes on the systems either side that this slice's first and last notes are tied to (`tiesAcross`). */
  tieAcross?: TieAcross;
}

// `finalBarline` joins font, clef, and the underlay channels in the Omit: it is read straight
// off `options` rather than defaulted here, and leaving it out of the Omit
// makes `Required` demand a default that would be meaningless.
export const DEFAULTS: Required<Omit<StaffRenderOptions, 'font' | 'clef' | keyof UnderlayChannels | 'finalBarline' | 'breakRunsAt' | 'targetWidth' | 'incomingAccidentals' | 'incomingTimeSignature' | 'outgoingKeySignature' | 'outgoingDoubleBar' | 'runOnTieSp' | 'printedSlurs' | 'slurAcross' | 'slurThrough' | 'tieAcross'>> = {
  staffMidY: 96,
  lineGap: STAVE_LINE_GAP,
  // N.139: the stave's own left edge, flush with the system's. DESK DEFAULT.
  leftMargin: 0,
  pxPerWhole: 240,
  minGap: 40,
  meterRunInSp: METER_RUN_IN_SP,
  fontFamily: 'Bravura',
  measureOffset: 0,
};
