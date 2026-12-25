/**
 * The head of a system: where the clef, the key signature, and the meter stand, and where the music begins after them.
 * `sliceWidth` and the drawing call the same functions, so a system is packed at the width it is drawn at.
 */

import type { RequiredGlyphName } from './smufl-metadata';
import type { TimeSignature } from './types';
import { DEFAULTS, METER_RUN_IN_SP, type StaffRenderOptions } from './staff-options';
import type { RenderClef } from './clef-select';
import { inkMetrics } from './ink-metrics';

/**
 * The air on each side of the meter that is not its run-in, in stave-spaces.
 * Both are Gould's low end, read from the priors memo and not from the book:
 * r236, p. 41, clef, key and time signature separated by 1 to 1.5 spaces
 * (`memo-gould-dimensional-priors_r1_2026-08-24.md:22`), which is the figure the
 * header already uses between clef and key; r242, p. 42, one space each side of
 * a barline mid-system (`:34`). The font's `engravingDefaults` states neither.
 */
export const METER_KEY_CLEAR_SP = 1;
export const METER_BARLINE_CLEAR_SP = 1;

/** The time-signature digit glyphs, which also set the tacet count. */
export const DIGIT_SMUFL: readonly RequiredGlyphName[] = [
  'timeSig0', 'timeSig1', 'timeSig2', 'timeSig3', 'timeSig4',
  'timeSig5', 'timeSig6', 'timeSig7', 'timeSig8', 'timeSig9',
];

/**
 * A digit's width where no font is loaded, in stave-spaces. Primitive mode is
 * the sandbox path; this is the desk's own figure, about the width of every
 * `timeSig` digit in the three faces the project ships.
 */
const NO_FONT_METER_DIGIT_SP = 1.5;

/** One meter signature, as the glyphs it draws and the width of its ink. */
export interface MeterInk {
  count: { name: RequiredGlyphName; width: number }[];
  unit: { name: RequiredGlyphName; width: number }[];
  /** The wider of the two digit groups, in px. The narrower is centred on it. */
  width: number;
}

/**
 * N.139. The ink of a meter signature, from the notation font.
 *
 * DIGITS ALWAYS, never `timeSigCommon` or `timeSigCutCommon`, even where the
 * MusicXML path recorded a symbol: the MNX path records none, so digits are the
 * only form both paths draw alike (brief r1, desk default 1).
 *
 * THE WIDTH IS THE FONT'S. A group is its digits' bounding boxes laid edge to
 * edge, which is how `meterLayout` in the loupe measures the same digits.
 *
 * ONE FUNCTION FOR THE LAYOUT WALK AND THE DRAW, so the room `layoutColumns`
 * reserves and the ink the renderer draws cannot disagree. Null for a signature
 * no digit can spell.
 */
export function meterInk(sig: TimeSignature | undefined, options: StaffRenderOptions = {}): MeterInk | null {
  if (!sig) return null;
  const valid = (n: number): boolean => Number.isInteger(n) && n > 0;
  if (!valid(sig.beats) || !valid(sig.beatType)) return null;
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const smufl = options.font;
  const group = (n: number): MeterInk['count'] =>
    [...String(n)].map((c) => {
      const name = DIGIT_SMUFL[Number(c)];
      const g = smufl?.glyph(name);
      return { name, width: (g ? g.bBoxNE[0] - g.bBoxSW[0] : NO_FONT_METER_DIGIT_SP) * lineGap };
    });
  const count = group(sig.beats);
  const unit = group(sig.beatType);
  const sum = (gs: MeterInk['count']): number => gs.reduce((t, g) => t + g.width, 0);
  return { count, unit, width: Math.max(sum(count), sum(unit)) };
}

/**
 * THE RUN-IN FROM A CLEF OR KEY SIGNATURE TO THE MUSIC, in stave-spaces. Gould
 * rule 240, p. 42, the clef and key-signature rows: two and a half spaces to a
 * first note that carries no accidental
 * (`memo-gould-dimensional-priors_r1_2026-08-24.md:113`, flagged there as read
 * from small table numerals). The time-signature row is `METER_RUN_IN_SP`.
 */
export const HEAD_RUN_IN_SP = 2.5;

/**
 * N.139. The meter a system's head draws: the opening signature where the
 * system opens the piece, and otherwise only where the bar before the system
 * counted in a different meter. A meter is not restated at a system start the
 * way a clef and key are (Dann, 2026-09-14).
 */
export function headMeterSignature(
  opening: TimeSignature | undefined,
  incoming: TimeSignature | undefined,
  opensPiece: boolean,
): TimeSignature | undefined {
  if (!opening) return undefined;
  if (opensPiece) return opening;
  return incoming && (opening.beats !== incoming.beats || opening.beatType !== incoming.beatType) ? opening : undefined;
}

/** A system's head, in the system's own px. */
export interface SystemHead {
  /** Where the stave's lines begin. `options.leftMargin`. */
  staveLeft: number;
  clefGlyphName: RequiredGlyphName;
  clefX: number;
  clefW: number;
  ksGlyphName: RequiredGlyphName;
  ksCount: number;
  /** One accidental's width plus 1 px. */
  ksStep: number;
  ksStart: number;
  /** The key signature's right edge; the clef's right edge where there is no key signature. */
  ksEnd: number;
  meterInk: MeterInk | null;
  meterLeft: number;
  meterRight: number;
  /** The first column's x: the head's last symbol, its run-in, and half a black notehead. */
  contentLeft: number;
}

/**
 * N.139. THE SYSTEM HEAD, LAID OUT FORWARDS, as an engraved score lays it out.
 * Ruled at the desk 2026-09-16, replacing the backwards layout from a fixed
 * first-note x that ran out of room once a meter joined the head.
 *
 * Every stave starts at the same left edge, `leftMargin`. Then, left to right,
 * each clearance Gould's (read from the priors memo, not the book):
 *   r81,  p. 6:  the clef indented into the stave by one stave-space;
 *   r236, p. 41: clef and key signature one space apart (`METER_KEY_CLEAR_SP`
 *                is the same rule's figure between key and meter);
 *   r176, p. 91: clef, then key signature, then time signature;
 *   r240, p. 42: the run-in to the first note, `HEAD_RUN_IN_SP` after a clef or
 *                key signature and `METER_RUN_IN_SP` after a meter.
 *
 * THE RUN-IN ENDS AT A BLACK NOTEHEAD'S LEFT EDGE, not at the first column's own
 * ink, so every system with the same head puts its first note at the same x.
 * NOT implemented from r240, recorded: the shorter run-in before a first note
 * that carries an accidental; its accidental stands inside the run-in.
 *
 * ONE FUNCTION, called by `renderAnalyzedStaff` and by `page-layout.ts`'s
 * `sliceWidth`, so the width the paginator packs to starts where the ink does.
 */
export function systemHead(
  options: StaffRenderOptions,
  clef: RenderClef,
  fifths: number,
  meter: TimeSignature | undefined,
): SystemHead {
  const lineGap = options.lineGap ?? DEFAULTS.lineGap;
  const smufl = options.font;
  const sp = (v: number): number => v * lineGap;
  const M = inkMetrics(options);
  const staveLeft = options.leftMargin ?? DEFAULTS.leftMargin;

  const clefGlyphName: RequiredGlyphName = clef === 'bass' ? 'fClef' : clef === 'treble-8vb' ? 'gClef8vb' : 'gClef';
  const clefX = staveLeft + sp(1);
  const clefW = smufl ? sp(smufl.glyph(clefGlyphName).widthSp) : 24;

  const ksGlyphName: RequiredGlyphName = fifths >= 0 ? 'accidentalSharp' : 'accidentalFlat';
  const ksCount = Math.abs(fifths);
  const ksStep = smufl ? sp(smufl.glyph(ksGlyphName).widthSp) + 1 : 9;
  const ksStart = clefX + clefW + (ksCount > 0 ? sp(1) : 0);
  const ksEnd = ksStart + ksCount * ksStep;

  const mi = meterInk(meter, options);
  const meterLeft = ksEnd + sp(METER_KEY_CLEAR_SP);
  const meterRight = meterLeft + (mi?.width ?? 0);
  const contentLeft = (mi ? meterRight + sp(options.meterRunInSp ?? METER_RUN_IN_SP) : ksEnd + sp(HEAD_RUN_IN_SP)) + M.headHalfW('quarter');

  return { staveLeft, clefGlyphName, clefX, clefW, ksGlyphName, ksCount, ksStep, ksStart, ksEnd, meterInk: mi, meterLeft, meterRight, contentLeft };
}
