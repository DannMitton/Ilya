/**
 * The head of a system as it is drawn: the stave's lines, the clef, the key signature, the meter, and the measure number.
 */
import { FLAT_ORDER, SHARP_ORDER } from './accidental-carry';
import type { RenderClef } from './clef-select';
import { STAVE_INK } from './ink';
import { ACCIDENTAL_GLYPH, ACCIDENTAL_SMUFL } from './ink-metrics';
import { keyChangeMarkup, type KeyChangeLayout } from './key-change';
import { escAttr, escText } from './printed-marks';
import { round2 } from './round2';
import type { StaffFrame } from './staff-frame';
import type { MeterInk, SystemHead } from './system-head';
import type { SystemLayout } from './system-layout';
import type { Pitch, TimeSignature } from './types';
import { CYR_FONT_SIZE } from './underlay-metrics';
import { withAttribute } from './with-attribute';

/**
 * Key-signature octaves per clef, written. treble-8vb uses the treble table an
 * octave lower: `yFor` places SOUNDING pitches there (middle line B3), so the
 * glyphs land on the print's lines only if the octave drops by one (row 127).
 */
const KS_OCTAVES: Record<'bass' | 'treble', { sharps: Record<Pitch['step'], number>; flats: Record<Pitch['step'], number> }> = {
  bass: {
    sharps: { F: 3, C: 3, G: 3, D: 3, A: 2, E: 3, B: 2 },
    flats: { B: 2, E: 3, A: 2, D: 3, G: 2, C: 3, F: 2 },
  },
  treble: {
    sharps: { F: 5, C: 5, G: 5, D: 5, A: 4, E: 5, B: 4 },
    flats: { B: 4, E: 5, A: 4, D: 5, G: 4, C: 5, F: 4 },
  },
};

/**
 * N.126, MEASURE NUMBERS. Ruled by Dann 2026-09-11 at 00:40, from
 * `docs/sessions/drawing-bar-numbers_r1_2026-08-29.html`, on Gould p. 484
 * (`docs/sessions/gould-bar-numbers-p484_2026-08-29.md`, read in full).
 *
 * WHICH BARS: the first measure of every system (Gould p484-c: *"Place bar
 * numbers at the beginning of each system, ideally above the clef of the top
 * stave"*), except the first bar of the piece, which *"is not labelled"*
 * (p484-a, and Dann's amendment the same day). Plus the measure after a
 * multibar rest when it lands mid-system: Dann, 2026-08-29, *"a useful
 * courtesy"*. Gould does not say that; it is his ruling, not hers, and it is set
 * in SQUARE BRACKETS as an editorial addition (Dann 2026-09-15). The
 * system-start number is bare.
 *
 * WHAT IS PRINTED is `Measure.number`, verbatim from the source, a string, so a
 * publisher's numbering is printed as the publisher printed it (p484-a's
 * up-beat rule is the source's business, recorded in the Gould memo).
 *
 * THE DIMENSIONS ARE CONVENTION. Gould gives none on that page.
 */
export const BAR_NUMBER = {
  /** Italic, Gould p484-d, and Dann's habit. Regular weight, Dann 2026-09-11. */
  fontStyle: 'italic',
  /** The lyric underlay's point size, ruled by Dann 2026-09-11. */
  fontSize: CYR_FONT_SIZE,
  /**
   * The baseline stands this far above the top staff line, in stave-spaces:
   * the middle of the drawing's 0.6 / 1.0 / 1.4, DESK DEFAULT ruled by Dann
   * 2026-09-11 ("legible without emphasis"). The drawing measured it baseline
   * to top line. Where a clef's own ink rises above the stave, the number
   * stands the same distance above the clef instead, so it is never drawn into
   * a treble clef's loop. DESK DEFAULT; neither score walked carries one.
   */
  clearanceSp: 1.0,
  /**
   * A digit's height as a share of the font size, for the crop only: the
   * renderer is DOM-free and cannot measure the face, so the system's highest
   * ink is estimated rather than read, the way the tuplet bracket's is. A cap
   * digit in the page's sans stands about 0.7 of the em; 0.75 errs toward room.
   * DESK DEFAULT.
   */
  digitHeightEm: 0.75,
  /**
   * The stave's ink, the tacet count's own fill: two numerals above one stave
   * in two greys would need a reason. DESK DEFAULT, sourced from the tree.
   */
  fill: STAVE_INK,
  /** A courtesy number follows a rest of at least this many bars. "Multibar". */
  courtesyAfterBars: 2,
} as const;

export function drawHead(frame: StaffFrame, lay: SystemLayout): void {
  const { parts, o, staffLineT } = frame;
  const { head, headMeterSig, width } = lay;
  const staveLeft = round2(head.staveLeft);
  // Staff lines. Every #3a352f in this module is the stave's ink, `--ink-stave` in app.css. Baked as hex because this module is pure and DOM-free; keep in sync with the app token.
  for (let i = -2; i <= 2; i++) {
    const y = o.staffMidY + i * o.lineGap;
    parts.push(`<line x1="${staveLeft}" y1="${y}" x2="${width}" y2="${y}" stroke="${STAVE_INK}" stroke-width="${staffLineT}"/>`);
  }
  drawClef(frame, head);
  drawKeySignature(frame, head);
  if (headMeterSig && head.meterInk) parts.push(meterMarkup(frame, headMeterSig, head.meterInk, head.meterLeft));
  numberSystem(frame, head);
}

/**
 * Clef at the head: SMuFL glyph on its reference line (treble winds
 * around the G line, bass around the F line with its dots either side;
 * Gould extraction v5, rule 80), or the primitive placeholder.
 */
function drawClef(frame: StaffFrame, head: SystemHead): void {
  const { parts, o, clef, smufl, glyphAt, staffTop } = frame;
  const { clefX } = head;
  parts.push(`<g data-clef="${clef}">`);
  // Primitive mode's clef shapes carry absolute coordinates drawn around the
  // old fixed x of 34, so they are translated as a group rather than rewritten;
  // primitive mode is what a singer sees until the music font arrives.
  const primitiveShift = round2(clefX - 34);
  if (clef === 'bass') {
    const fLineY = o.staffMidY - o.lineGap;
    if (smufl) {
      parts.push(glyphAt('fClef', round2(clefX), fLineY, STAVE_INK, true));
    } else {
      parts.push(`<g transform="translate(${primitiveShift},0)">`);
      parts.push(`<path d="M40 ${fLineY - 5} q10 -2 10 8 q0 12 -14 16" fill="none" stroke="${STAVE_INK}" stroke-width="2.2"/>`);
      parts.push(`<circle cx="54" cy="${fLineY - 3}" r="1.7" fill="${STAVE_INK}"/><circle cx="54" cy="${fLineY + 3}" r="1.7" fill="${STAVE_INK}"/>`);
      parts.push('</g>');
    }
  } else {
    const gLineY = o.staffMidY + o.lineGap;
    if (smufl) {
      parts.push(glyphAt(clef === 'treble-8vb' ? 'gClef8vb' : 'gClef', round2(clefX), gLineY, STAVE_INK, true));
    } else {
      parts.push(`<g transform="translate(${primitiveShift},0)">`);
      parts.push(`<line x1="46" y1="${staffTop - 8}" x2="46" y2="${gLineY + 10}" stroke="${STAVE_INK}" stroke-width="2.2"/>`);
      parts.push(`<circle cx="46" cy="${gLineY}" r="4" fill="none" stroke="${STAVE_INK}" stroke-width="1.6"/>`);
      if (clef === 'treble-8vb') {
        parts.push(`<text x="46" y="${gLineY + 22}" text-anchor="middle" font-size="9" fill="${STAVE_INK}">8</text>`);
      }
      parts.push('</g>');
    }
  }
  parts.push('</g>');
}

/** The staff positions of a key signature's accidentals under a clef, and how many octaves lower the clef writes them. */
function keyOctaves(clef: RenderClef): { table: (typeof KS_OCTAVES)['bass']; lower: number } {
  return { table: clef === 'bass' ? KS_OCTAVES.bass : KS_OCTAVES.treble, lower: clef === 'treble-8vb' ? 1 : 0 };
}

/**
 * Key signature at the head, at the selected clef's standard positions.
 *
 * `data-key-signature` IS A HANDLE, N.138 increment 2. The loupe ends its head
 * on the header's last glyph and has to tell a key signature's accidental
 * from anything else painted before the music: an opening rest, or a first
 * note's ledger line, which carry no handle of their own. Same stamping as
 * `partOfEvent`, and nothing on the page reads it.
 */
function drawKeySignature(frame: StaffFrame, head: SystemHead): void {
  const { parts, clef, fifths, smufl, glyphAt, yFor } = frame;
  const { ksGlyphName, ksCount, ksStep, ksStart } = head;
  const order = fifths >= 0 ? SHARP_ORDER : FLAT_ORDER;
  const glyph = fifths >= 0 ? ACCIDENTAL_GLYPH[1] : ACCIDENTAL_GLYPH[-1];
  const { table, lower } = keyOctaves(clef);
  const ksTable = fifths >= 0 ? table.sharps : table.flats;
  let ksX = ksStart;
  const keyGlyph = (markup: string): string => withAttribute(markup, 'data-key-signature', '');
  for (let i = 0; i < ksCount; i++) {
    const step = order[i];
    const ky = yFor({ step, octave: ksTable[step] - lower, alter: 0 });
    if (smufl) {
      parts.push(keyGlyph(glyphAt(ksGlyphName, round2(ksX), ky, STAVE_INK, true)));
    } else {
      parts.push(keyGlyph(`<text x="${round2(ksX)}" y="${ky + 4}" font-size="15" fill="${STAVE_INK}">${glyph}</text>`));
    }
    ksX += ksStep;
  }
}

/**
 * N.139. A meter signature with its ink's left edge at `left`: count over
 * unit, the count's baseline on the second line from the top and the unit's
 * on the second from the bottom. Every SMuFL time-signature digit is two
 * spaces tall and centred on its baseline, so each group fills its two
 * spaces; `meterLayout` in the loupe places the same digits the same way.
 *
 * `data-meter` IS A HANDLE, the way `data-key-signature` is, so a surface
 * that clones the page can find the page's own meter.
 */
export function meterMarkup(frame: StaffFrame, sig: TimeSignature, mi: MeterInk, left: number): string {
  const { o, smufl, sp, glyphSize, staffTop } = frame;
  const out = [`<g data-meter="${sig.beats}/${sig.beatType}">`];
  const place = (gs: MeterInk['count'], baseline: number): void => {
    let x = left + (mi.width - gs.reduce((t, g) => t + g.width, 0)) / 2;
    for (const { name, width } of gs) {
      if (smufl) {
        const g = smufl.glyph(name);
        out.push(`<text x="${round2(x - sp(g.bBoxSW[0]))}" y="${round2(baseline)}" font-size="${glyphSize}px" font-family="${escAttr(o.fontFamily)}" fill="${STAVE_INK}">${g.char}</text>`);
      } else {
        out.push(`<text x="${round2(x + width / 2)}" y="${round2(baseline + sp(0.8))}" text-anchor="middle" font-size="${round2(sp(2.4))}" font-weight="bold" fill="${STAVE_INK}">${name.slice(-1)}</text>`);
      }
      x += width;
    }
  };
  place(mi.count, staffTop + o.lineGap);
  place(mi.unit, staffTop + 3 * o.lineGap);
  out.push('</g>');
  return out.join('');
}

/* N.192. A key signature mid-piece: positions from the clef's own table, one glyph at a time. The group is
   stamped `data-key-change`, never `data-key-signature` (the Loupe's head bound reads that one). */
export function keyChangeMarks(frame: StaffFrame, keyStep: SystemLayout['keyStep'], key: KeyChangeLayout, left: number): string {
  const { clef, smufl, glyphAt, yFor } = frame;
  const { table, lower } = keyOctaves(clef);
  return keyChangeMarkup(key, left, keyStep, (g) => yFor({ step: g.step, octave: table[g.table][g.step] - lower, alter: 0 }), (kind, x, y) =>
    smufl ? glyphAt(ACCIDENTAL_SMUFL[kind === 'sharp' ? 1 : kind === 'flat' ? -1 : 0], round2(x), y, STAVE_INK, true) : `<text x="${round2(x)}" y="${y + 4}" font-size="15" fill="${STAVE_INK}">${ACCIDENTAL_GLYPH[kind === 'sharp' ? 1 : kind === 'flat' ? -1 : 0]}</text>`);
}

/**
 * The system's measure number, above the clef (N.126).
 *
 * Gould p484-c and Dann's rulings; `BAR_NUMBER` holds every value and says
 * which are convention. CENTRED ON THE CLEF'S INK, which is where the drawing
 * Dann ruled from put it, and what "above the clef" says. Emitted HERE, in the
 * header and before the first music mark, so the loupe's head bound, which is
 * the first music ink at or after that mark, cannot be pulled left by it.
 *
 * THE FIRST BAR OF THE PIECE IS NOT LABELLED (p484-a). A slice starting at the
 * score's measure 0 is the first system; a standalone render is too, which is
 * the truth there.
 */
function numberSystem(frame: StaffFrame, head: SystemHead): void {
  const { parsed, o, clef, smufl, sp, staffTop } = frame;
  if (o.measureOffset <= 0) return;
  const text = (parsed.measures[0]?.number ?? '').trim();
  if (!text) return;
  const { clefX, clefW, clefGlyphName } = head;
  let clefInkTop = staffTop;
  let clefCentre = clefX + clefW / 2;
  if (smufl) {
    const cg = smufl.glyph(clefGlyphName);
    const refY = clef === 'bass' ? o.staffMidY - o.lineGap : o.staffMidY + o.lineGap;
    clefInkTop = Math.min(staffTop, refY - sp(cg.bBoxNE[1]));
    clefCentre = clefX + sp((cg.bBoxSW[0] + cg.bBoxNE[0]) / 2);
  }
  drawBarNumber(frame, clefCentre, clefInkTop, text);
}

/**
 * One measure number, its middle at `x`, standing `BAR_NUMBER.clearanceSp` over the ink that reaches up to `above`.
 *
 * `data-bar-number` is a handle, so the loupe can leave it out of an excerpt.
 * It always carries the bare number; `shown` is what is drawn, which differs
 * only for the post-rest courtesy number's editorial brackets.
 */
export function drawBarNumber(frame: StaffFrame, x: number, above: number, text: string, shown: string = text): void {
  const { parts, ink, sp } = frame;
  const baseline = above - sp(BAR_NUMBER.clearanceSp);
  parts.push(
    `<text data-bar-number="${escAttr(text)}" x="${round2(x)}" y="${round2(baseline)}" text-anchor="middle" font-size="${BAR_NUMBER.fontSize}" font-style="${BAR_NUMBER.fontStyle}" fill="${BAR_NUMBER.fill}">${escText(shown)}</text>`,
  );
  ink.highest = Math.min(ink.highest, baseline - BAR_NUMBER.fontSize * BAR_NUMBER.digitHeightEm);
}
