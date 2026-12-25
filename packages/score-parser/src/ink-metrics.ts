/**
 * How wide each mark of the stave is, from the music font or, with none loaded, from the primitive shapes' own numbers.
 * The renderer measures and draws from these, and MELODY's legend (`stem-legend.ts`) draws from the same ones.
 */
import { round2 } from './round2';
import type { NoteBase } from './types';
import type { PreparedSmuflFont, RequiredGlyphName } from './smufl-metadata';

/** What a drawing is made with: the notation font, if one is loaded, and the px between two stave lines. */
export interface InkOptions {
  font?: PreparedSmuflFont;
  /** The family `font` was loaded under. */
  fontFamily?: string;
  lineGap?: number;
}

/** The stave space, in px, that every size is drawn for unless `lineGap` says otherwise. */
export const STAVE_LINE_GAP = 12;

/** The turning head is drawn at cue size: 82 percent of a notehead (Dann 2026-10-30 16:08). */
export const TURNING_HEAD_SCALE = 0.82;

/**
 * The width a primitive-mode turning accidental is treated as having, in px.
 * There is no font to measure, so this is the width the mode's own hard-coded
 * `nx - 19` implied before N.106 (against the 12.4 px head of that day): its half-width, then
 * the sung line's 1.5 px of head-to-accidental clearance. Stating it as a
 * width is what lets primitive mode run the same rule SMuFL mode runs, and
 * keeps an ALIGNED primitive turning accidental on the pixel it always had.
 */
const PRIMITIVE_TURNING_ACC_W = 11.3;

const STEM_HALF = 5.5;   // primitive-mode stem x-offset from the notehead centre

/**
 * Standard stem length, in STAVE-SPACES: an octave, 3.5 stave-spaces from
 * the notehead centre (Gould r86). Expressed in stave-spaces because the
 * stave-space is notation's base unit (r79), and because the production
 * stave is less than half the size of the test and font-lab default: the
 * hardcoded 26 and 30 px this replaces measured 4.7 and 5.45 stave-spaces
 * on the printed page, a stem longer than the staff is tall (Dann at the
 * browser, 2026-08-05).
 *
 * NOT implemented from r86, recorded for N.6: ledger-line notes' stems
 * reach the middle staff line; stems shorten progressively outside the
 * staff to a floor of 2.5 stave-spaces; and r87 lengthens the stem for
 * each beam past the second.
 */
export const STEM_LENGTH_SP = 3.5;

/** The notehead glyph a duration takes: open for half and longer, filled otherwise. */
export function headNameOf(base: NoteBase): RequiredGlyphName {
  return base === 'whole' || base === 'breve'
    ? 'noteheadWhole'
    : base === 'half'
      ? 'noteheadHalf'
      : 'noteheadBlack';
}

export const ACCIDENTAL_GLYPH: Record<number, string> = { 1: '♯', [-1]: '♭', 0: '♮', 2: '𝄪', [-2]: '𝄫' };

/** SMuFL glyph names by alteration. */
export const ACCIDENTAL_SMUFL: Record<number, RequiredGlyphName> = {
  1: 'accidentalSharp',
  [-1]: 'accidentalFlat',
  0: 'accidentalNatural',
  2: 'accidentalDoubleSharp',
  [-2]: 'accidentalDoubleFlat',
};

/** SMuFL rest glyphs by note base (64th/128th clamp to 32nd for v1). */
export const REST_SMUFL: Record<NoteBase, RequiredGlyphName> = {
  breve: 'restWhole', whole: 'restWhole', half: 'restHalf', quarter: 'restQuarter',
  eighth: 'rest8th', '16th': 'rest16th', '32nd': 'rest32nd', '64th': 'rest32nd', '128th': 'rest32nd',
};

/**
 * Every glyph width the ink rule needs, from the font in SMuFL mode and from
 * primitive mode's fixed numbers otherwise. All in px at this stave size.
 *
 * ONE definition, for the reason `advanceAccidentalState` is one definition:
 * `columnInk` measures a column and the draw loop draws it, and two copies of
 * "how wide is a flat" are two answers waiting to disagree. The draw loop reads
 * these same numbers.
 *
 * PRIMITIVE MODE HAS NO FONT, so its numbers are reconstructions of what the
 * mode's own hard-coded offsets already implied. They are marked where they are
 * defined and they are exact for the placements that already existed.
 */
export interface InkMetrics {
  lineGap: number;
  sp(v: number): number;
  headHalfW(base: NoteBase): number;
  ledgerHalf(base: NoteBase): number;
  restHalfW(base: NoteBase): number;
  /** 0 where the alteration has no glyph at all. */
  accidentalW(alter: number): number;
  /** A7: a parenthesized accidental: the face's one glyph (`PreparedSmuflFont.parens`), else the sign between the registry parentheses, abutting; 0 where none draws. */
  parensW(alter: number): number;
  dotW: number;
  dotClear: number;
  turningHeadW: number;
  turningAccW(alter: number): number;
  stemHalfUp: number;
  stemHalfDown: number;
  stemT: number;
}

export function inkMetrics(options: InkOptions = {}): InkMetrics {
  const lineGap = options.lineGap ?? STAVE_LINE_GAP;
  const smufl = options.font;
  const sp = (v: number): number => v * lineGap;
  const ed = smufl?.engravingDefaults;
  const stemT = smufl ? sp(ed!.stemThickness) : 1.5;
  let stemHalfUp = STEM_HALF;
  let stemHalfDown = -STEM_HALF;
  if (smufl) {
    const nh = smufl.glyph('noteheadBlack');
    const w = nh.widthSp;
    stemHalfUp = sp((nh.anchors.stemUpSE?.[0] ?? w) - w / 2) - stemT / 2;
    stemHalfDown = sp((nh.anchors.stemDownNW?.[0] ?? 0) - w / 2) + stemT / 2;
  }
  const headHalfW = (base: NoteBase): number =>
    smufl ? sp(smufl.glyph(headNameOf(base)).widthSp / 2) : 6.2;
  const accidentalW = (alter: number): number => {
    if (smufl) {
      const name = ACCIDENTAL_SMUFL[alter];
      return name ? sp(smufl.glyph(name).widthSp) : 0;
    }
    /* The width the mode's own `nx - 20` implied: head half 6.2, then
       `ACC_GAP_PX`, at font-size 15. */
    return ACCIDENTAL_GLYPH[alter] ? 12.3 : 0;
  };
  return {
    lineGap,
    sp,
    headHalfW,
    ledgerHalf: (base) => (smufl ? round2(headHalfW(base) + sp(ed!.legerLineExtension)) : 11),
    restHalfW: (base) => (smufl ? sp(smufl.glyph(REST_SMUFL[base]).widthSp / 2) : 5),
    accidentalW,
    parensW: (alter) => {
      const name = ACCIDENTAL_SMUFL[alter];
      if (smufl && name) {
        const one = smufl.parens?.(alter);
        return one ? sp(one.widthSp) : sp(smufl.glyph('accidentalParensLeft').widthSp + smufl.glyph(name).widthSp + smufl.glyph('accidentalParensRight').widthSp);
      }
      /* Primitive mode draws `(♮)` as one text run at `nx - 25`, which implies
         this width against the same head half and `ACC_GAP_PX`. */
      return smufl ? 0 : ACCIDENTAL_GLYPH[alter] ? 17.3 : 0;
    },
    dotW: smufl ? sp(smufl.glyph('augmentationDot').widthSp) : sp(0.4),
    dotClear: sp(0.5),
    // Twice a two-decimal HALF-width, so the unit's centre and both edges stay on the file's two-decimal grid.
    turningHeadW: 2 * round2(((smufl ? sp(smufl.glyph('noteheadBlack').widthSp) : 12.4) * TURNING_HEAD_SCALE) / 2),
    turningAccW: (alter) => {
      if (smufl) {
        const name = ACCIDENTAL_SMUFL[alter];
        return name ? sp(smufl.glyph(name).widthSp) : 0;
      }
      return ACCIDENTAL_GLYPH[alter] ? PRIMITIVE_TURNING_ACC_W : 0;
    },
    stemHalfUp,
    stemHalfDown,
    stemT,
  };
}
