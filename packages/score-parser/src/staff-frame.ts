/**
 * What every part of a system's drawing works with: the score, the stave's measures, the font, the markup so far, and how
 * far the ink reaches. `renderAnalyzedStaff` makes one for each system and hands it to each part in turn.
 */
import type { AnalyzedScore } from './analysis-types';
import { chooseClef, type RenderClef } from './clef-select';
import { MIDDLE_LINE } from './column-ink';
import { INK } from './ink';
import { ACCIDENTAL_SMUFL, STEM_LENGTH_SP, inkMetrics } from './ink-metrics';
import type { KeyChangeLayout } from './key-change';
import { diatonicOf } from './pitch';
import { escAttr } from './printed-marks';
import { round2 } from './round2';
import { smuflFontSizePx, type RequiredGlyphName } from './smufl-metadata';
import { DEFAULTS, type StaffRenderOptions } from './staff-options';
import type { NoteBase, ParsedScore, Pitch, TimeSignature, VocalLineEvent } from './types';

/** A note or a rest where it stands on the page. */
export interface Placed {
  ev: VocalLineEvent;
  x: number;
  newMeasure: boolean;
  /** N.139: the meter this column's measure declares mid-system, and its room. */
  meter?: TimeSignature;
  meterRoom: number;
  /** N.192: the key this measure declares mid-system; its room is inside `meterRoom`. */
  key?: KeyChangeLayout;
  /** N.187: see `LayoutColumn`. */
  graceLeft?: number;
  graceRight?: number;
}

/** How many flags, or beams, a note value takes. */
export function flagCount(base: NoteBase): number {
  switch (base) {
    case 'eighth': return 1;
    case '16th': return 2;
    case '32nd': return 3;
    case '64th': return 4;
    case '128th': return 5;
    default: return 0;
  }
}

const BEAM_STROKE = 4;   // primitive-mode beam thickness

export type StaffFrame = ReturnType<typeof newStaffFrame>;

export function newStaffFrame(parsed: ParsedScore, analyzed: AnalyzedScore, options: StaffRenderOptions) {
  const o = { ...DEFAULTS, ...options };
  const smufl = options.font;
  const clef: RenderClef = options.clef ?? chooseClef(parsed);
  const half = o.lineGap / 2;
  const staffTop = o.staffMidY - 2 * o.lineGap;
  const staffBottom = o.staffMidY + 2 * o.lineGap;
  /** How far the system's ink reaches, up and down. Every part widens it: the words stand clear of the lowest ink, and the page is cropped to the highest (N.6a). */
  const ink = { highest: staffTop, lowest: staffBottom };
  const yFor = (p: Pitch): number => o.staffMidY - (diatonicOf(p) - MIDDLE_LINE[clef]) * half;
  const fifths = parsed.keySignatures[0]?.signature.fifths ?? 0;

  // ── SMuFL metrics (undefined in primitive mode) ──
  const glyphSize = smuflFontSizePx(o.lineGap);
  const sp = (v: number): number => v * o.lineGap;
  /** Glyph text at a horizontal CENTRE (or left origin when anchorLeft). */
  const glyphAt = (name: RequiredGlyphName, x: number, y: number, fill: string, anchorLeft = false, scale = 1): string => {
    const g = smufl!.glyph(name);
    const gx = anchorLeft ? x : x - sp(g.widthSp / 2) * scale;
    return `<text x="${round2(gx)}" y="${round2(y)}" font-size="${scale === 1 ? glyphSize : round2(glyphSize * scale)}px" font-family="${escAttr(o.fontFamily)}" fill="${fill}">${g.char}</text>`;
  };
  /** A7: an accidental in parentheses, its left edge at `x`: the face's one glyph, else the sign between the registry parentheses, abutting. */
  const parensAt = (alter: number, x: number, y: number, scale = 1): string[] => {
    const one = smufl!.parens?.(alter);
    if (one) return [`<text x="${round2(x)}" y="${round2(y)}" font-size="${scale === 1 ? glyphSize : round2(glyphSize * scale)}px" font-family="${escAttr(o.fontFamily)}" fill="${INK}">${one.char}</text>`];
    let left = x;
    return (['accidentalParensLeft', ACCIDENTAL_SMUFL[alter], 'accidentalParensRight'] as const).map((name) => {
      const at = left;
      left += sp(smufl!.glyph(name).widthSp) * scale;
      return glyphAt(name, at, y, INK, true, scale);
    });
  };
  const ed = smufl?.engravingDefaults;
  /* N.103: every width this loop draws from comes from `inkMetrics`, which is
     the same object `columnInk` measures with. Two copies of "how wide is a
     flat" are two answers waiting to disagree, and the spacer's whole job is to
     be right about what this loop is about to draw. */
  const M = inkMetrics(options);
  const beamT = smufl ? sp(ed!.beamThickness) : BEAM_STROKE;
  /** Standard stem length in px at this stave size (Gould r86). */
  const stemLen = sp(STEM_LENGTH_SP);
  const staffLineT = smufl ? round2(sp(ed!.staffLineThickness)) : 1;
  /** The markup, in drawing order. */
  const parts: string[] = [];
  return { parsed, analyzed, options, o, smufl, ed, clef, fifths, half, staffTop, staffBottom, ink, yFor, sp, glyphSize, glyphAt, parensAt, M, beamT, stemLen, staffLineT, parts };
}
