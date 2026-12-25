/**
 * SMuFL font-metadata loader and glyph metric cache (Kimi's glyph-pass
 * steps 1 and 2, consensus 2026-07-12).
 *
 * Pure module: the caller (browser or test) supplies the parsed metadata
 * JSON object; nothing here fetches, touches the DOM, or reads files. The
 * browser side does `fetch(...).then(r => r.json())` and hands the object
 * to `prepareSmuflFont`.
 *
 * Kimi's guardrails, both honoured here:
 *  1. Metadata validation on load, with per-glyph fallback to Bravura (the
 *     SMuFL reference font) for any missing bounding box or anchor. Every
 *     fallback is recorded in `warnings` so the taste-test page can surface
 *     incomplete fonts instead of silently mixing metrics.
 *  2. Unit normalization: SMuFL metadata coordinates (bounding boxes,
 *     anchors, engraving defaults) are expressed in STAFF SPACES by the
 *     W3C SMuFL spec, independent of the font's units-per-em, so UPM never
 *     leaks into layout. `spToPx` converts spaces to px via the renderer's
 *     `lineGap` (1 space = 1 staff-line gap). Font size for SVG text is
 *     4 spaces = 4 * lineGap px (one em spans the five-line staff).
 *
 * Codepoints are not part of font metadata files; they come from the SMuFL
 * specification's stable glyph registry. The subset MELODY renders is embedded
 * below (SMuFL 1.4 glyphnames).
 */

// ── Types ──────────────────────────────────────────────────────────

/** [x, y] in staff spaces, y positive upward (SMuFL convention). */
export type SpPoint = [number, number];

export interface SmuflGlyphMetrics {
  /** Unicode codepoint for the glyph, e.g. 0xE0A4 for noteheadBlack. */
  codepoint: number;
  /** The glyph as a string, ready for SVG text content. */
  char: string;
  /** Bounding box in staff spaces: north-east and south-west corners. */
  bBoxNE: SpPoint;
  bBoxSW: SpPoint;
  /** Advance width in staff spaces (bbox width; SMuFL noteheads abut stems). */
  widthSp: number;
  /** Anchor points in staff spaces (stemUpSE, stemDownNW, cutOuts, ...). */
  anchors: Record<string, SpPoint>;
}

/** The engraving defaults MELODY consumes, in staff spaces. */
interface SmuflEngravingDefaults {
  staffLineThickness: number;
  stemThickness: number;
  beamThickness: number;
  beamSpacing: number;
  thinBarlineThickness: number;
  thickBarlineThickness: number;
  legerLineThickness: number;
  legerLineExtension: number;
  tupletBracketThickness: number;
  /** Tie and slur ink, in staff spaces. SMuFL gives the DRAWN thickness of the
   *  shape at its centre and at each terminal, which is what the renderer has
   *  to produce; a curve's control point is not its ink. */
  tieMidpointThickness: number;
  tieEndpointThickness: number;
  slurMidpointThickness: number;
  slurEndpointThickness: number;
}

export interface PreparedSmuflFont {
  fontName: string;
  fontVersion: string;
  engravingDefaults: SmuflEngravingDefaults;
  /** Metric lookup for every glyph in REQUIRED_GLYPHS. */
  glyph(name: RequiredGlyphName): SmuflGlyphMetrics;
  /** Fallbacks and gaps recorded during preparation. Empty = fully native. */
  warnings: string[];
  /**
   * A7 (N.190, Dann's ruling 2026-10-19 15:28): the face's own one-glyph parenthesized accidental for an
   * alteration (`accidentalFlatParens` and kin), or undefined where the face gives none (Leland 0.80).
   * Read from the face's `optionalGlyphs`, never from `SMUFL_CODEPOINTS`: each face puts these five at
   * its own codepoint (Finale Maestro 2.7 U+F5D5 to U+F5D9, Bravura 1.392 U+F5E0 to U+F5E4).
   */
  parens?(alter: number): SmuflGlyphMetrics | undefined;
}

/** A7: the five parenthesized accidentals' SMuFL names, by alteration. Optional glyphs: no registry codepoint. */
export const PARENS_GLYPHS: Readonly<Record<number, string>> = {
  [-1]: 'accidentalFlatParens',
  0: 'accidentalNaturalParens',
  1: 'accidentalSharpParens',
  2: 'accidentalDoubleSharpParens',
  [-2]: 'accidentalDoubleFlatParens',
};

// ── SMuFL glyph registry subset (SMuFL 1.4, spec-stable codepoints) ──

/** Every glyph here is REQUIRED: a font without one is refused. A glyph that may be missing goes in a list of its own, as `PARENS_GLYPHS` does. */
export const SMUFL_CODEPOINTS = {
  gClef: 0xe050,
  gClef8vb: 0xe052,
  fClef: 0xe062,
  timeSig0: 0xe080,
  timeSig1: 0xe081,
  timeSig2: 0xe082,
  timeSig3: 0xe083,
  timeSig4: 0xe084,
  timeSig5: 0xe085,
  timeSig6: 0xe086,
  timeSig7: 0xe087,
  timeSig8: 0xe088,
  timeSig9: 0xe089,
  noteheadWhole: 0xe0a2,
  noteheadHalf: 0xe0a3,
  noteheadBlack: 0xe0a4,
  augmentationDot: 0xe1e7,
  flag8thUp: 0xe240,
  flag8thDown: 0xe241,
  flag16thUp: 0xe242,
  flag16thDown: 0xe243,
  flag32ndUp: 0xe244,
  flag32ndDown: 0xe245,
  accidentalFlat: 0xe260,
  accidentalNatural: 0xe261,
  accidentalSharp: 0xe262,
  accidentalDoubleSharp: 0xe263,
  accidentalDoubleFlat: 0xe264,
  // The courtesy accidental's parentheses, N.102. Gould r121 gives the
  // restatement across a barline; the brackets are this desk's default form
  // of it, and Gould allows either bare or bracketed. Both codepoints are
  // mapped by Finale Maestro 2.7 (gid 534 and 535) and by Leland 0.80
  // (gid 168 and 169), read out of each font's own `cmap` on 2026-09-02, and
  // all three fonts the project ships carry native `glyphBBoxes` for the
  // pair, so adding them here raises no fallback warning in any font.
  accidentalParensLeft: 0xe26a,
  accidentalParensRight: 0xe26b,
  restWhole: 0xe4e3,
  restHalf: 0xe4e4,
  restQuarter: 0xe4e5,
  rest8th: 0xe4e6,
  rest16th: 0xe4e7,
  rest32nd: 0xe4e8,
  // The multibar (H-bar) rest, N.104. `restHBar` is the complete fixed-width
  // mark; the Left/Middle/Right trio is SMuFL's composable form, for a bar
  // that has to span a measure of arbitrary width. Both Finale Maestro 2.7 and
  // Bravura 1.392 carry all four, verified against each font's own
  // `glyphBBoxes` and against Maestro's `cmap`, so neither the fallback path
  // nor the production path invents a metric here.
  restHBar: 0xe4ee,
  restHBarLeft: 0xe4ef,
  restHBarMiddle: 0xe4f0,
  restHBarRight: 0xe4f1,
  // The note markings and fermatas MELODY draws as the file printed them, N.188.
  // Codepoints are the SMuFL registry's, checked 2026-10-20 against the cmap of
  // each shipped face (Finale Maestro, Leland, and Bravura's WOFF2): all twenty
  // are present at these points in all three, and each has a native
  // `glyphBBoxes` entry in all three metadata files. Leland's glyph names for
  // them match these keys. `breathMarkTick` is not here: Leland carries none.
  articAccentAbove: 0xe4a0,
  articAccentBelow: 0xe4a1,
  articStaccatoAbove: 0xe4a2,
  articStaccatoBelow: 0xe4a3,
  articTenutoAbove: 0xe4a4,
  articTenutoBelow: 0xe4a5,
  articStaccatissimoAbove: 0xe4a6,
  articStaccatissimoBelow: 0xe4a7,
  articMarcatoAbove: 0xe4ac,
  articMarcatoBelow: 0xe4ad,
  articTenutoStaccatoAbove: 0xe4b2,
  articTenutoStaccatoBelow: 0xe4b3,
  articStressAbove: 0xe4b6,
  articStressBelow: 0xe4b7,
  articUnstressAbove: 0xe4b8,
  articUnstressBelow: 0xe4b9,
  fermataAbove: 0xe4c0,
  fermataBelow: 0xe4c1,
  breathMarkComma: 0xe4ce,
  caesura: 0xe4d1,
} as const;

export type RequiredGlyphName = keyof typeof SMUFL_CODEPOINTS;

export const REQUIRED_GLYPHS = Object.keys(SMUFL_CODEPOINTS) as RequiredGlyphName[];

/** Glyphs whose stem anchors the layout genuinely needs. */
const STEM_ANCHOR_GLYPHS: RequiredGlyphName[] = ['noteheadHalf', 'noteheadBlack'];

// ── Engraving defaults ─────────────────────────────────────────────

const ENGRAVING_DEFAULT_KEYS: Array<keyof SmuflEngravingDefaults> = [
  'staffLineThickness',
  'stemThickness',
  'beamThickness',
  'beamSpacing',
  'thinBarlineThickness',
  'thickBarlineThickness',
  'legerLineThickness',
  'legerLineExtension',
  'tupletBracketThickness',
  'tieMidpointThickness',
  'tieEndpointThickness',
  'slurMidpointThickness',
  'slurEndpointThickness',
];

/** Bravura's published values, the fallback of last resort (spaces). */
const BRAVURA_ENGRAVING_DEFAULTS: SmuflEngravingDefaults = {
  staffLineThickness: 0.13,
  stemThickness: 0.12,
  beamThickness: 0.5,
  beamSpacing: 0.25,
  thinBarlineThickness: 0.16,
  thickBarlineThickness: 0.5,
  legerLineThickness: 0.16,
  legerLineExtension: 0.4,
  tupletBracketThickness: 0.16,
  tieMidpointThickness: 0.22,
  tieEndpointThickness: 0.1,
  slurMidpointThickness: 0.22,
  slurEndpointThickness: 0.1,
};

// ── Unit conversion (Kimi guardrail 2) ─────────────────────────────

/** Staff spaces → px. 1 space = the renderer's lineGap. */
export function spToPx(sp: number, lineGap: number): number {
  return sp * lineGap;
}

/** SVG font-size in px for a SMuFL font: one em spans 4 spaces. */
export function smuflFontSizePx(lineGap: number): number {
  return 4 * lineGap;
}

// ── Loader ─────────────────────────────────────────────────────────

interface RawMetadata {
  fontName?: string;
  fontVersion?: string | number;
  engravingDefaults?: Record<string, number>;
  glyphBBoxes?: Record<string, { bBoxNE: SpPoint; bBoxSW: SpPoint }>;
  glyphsWithAnchors?: Record<string, Record<string, SpPoint>>;
  optionalGlyphs?: Record<string, { codepoint?: string }>;
}

/**
 * Validate raw SMuFL metadata and build the metric cache.
 *
 * @param raw       Parsed metadata JSON (`bravura_metadata.json` and kin).
 * @param fallback  A prepared font (normally Bravura) whose metrics fill
 *                  any gap, per Kimi's guardrail 1. Omit only when
 *                  preparing Bravura itself; then a missing required
 *                  bounding box throws, because there is nothing beneath
 *                  the reference font.
 */
export function prepareSmuflFont(raw: unknown, fallback?: PreparedSmuflFont): PreparedSmuflFont {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('smufl: metadata is not an object');
  }
  const meta = raw as RawMetadata;
  const fontName = meta.fontName ?? 'unknown';
  const warnings: string[] = [];

  // Engraving defaults: native → fallback font → Bravura's published values.
  const ed = {} as SmuflEngravingDefaults;
  for (const key of ENGRAVING_DEFAULT_KEYS) {
    const native = meta.engravingDefaults?.[key];
    if (typeof native === 'number') {
      ed[key] = native;
    } else {
      ed[key] = fallback?.engravingDefaults[key] ?? BRAVURA_ENGRAVING_DEFAULTS[key];
      warnings.push(`engravingDefaults.${key}: fallback`);
    }
  }

  // Metric cache, filled eagerly so validation happens at load, not mid-render.
  const cache = new Map<RequiredGlyphName, SmuflGlyphMetrics>();
  for (const name of REQUIRED_GLYPHS) {
    const codepoint = SMUFL_CODEPOINTS[name];
    const bbox = meta.glyphBBoxes?.[name];
    const anchors = meta.glyphsWithAnchors?.[name] ?? {};

    let bBoxNE: SpPoint;
    let bBoxSW: SpPoint;
    if (bbox?.bBoxNE && bbox?.bBoxSW) {
      bBoxNE = bbox.bBoxNE;
      bBoxSW = bbox.bBoxSW;
    } else if (fallback) {
      const fb = fallback.glyph(name);
      bBoxNE = fb.bBoxNE;
      bBoxSW = fb.bBoxSW;
      warnings.push(`${name}: bbox from ${fallback.fontName}`);
    } else {
      throw new Error(`smufl: ${fontName} is missing the bounding box for required glyph ${name} and no fallback font was given`);
    }

    const mergedAnchors: Record<string, SpPoint> = { ...anchors };
    if (STEM_ANCHOR_GLYPHS.includes(name)) {
      for (const anchor of ['stemUpSE', 'stemDownNW'] as const) {
        if (!mergedAnchors[anchor]) {
          const fb = fallback?.glyph(name).anchors[anchor];
          if (fb) {
            mergedAnchors[anchor] = fb;
            warnings.push(`${name}.${anchor}: anchor from ${fallback!.fontName}`);
          } else if (!fallback) {
            throw new Error(`smufl: ${fontName} is missing required anchor ${name}.${anchor}`);
          } else {
            warnings.push(`${name}.${anchor}: missing everywhere; layout will approximate from the bbox`);
          }
        }
      }
    }

    cache.set(name, {
      codepoint,
      char: String.fromCodePoint(codepoint),
      bBoxNE,
      bBoxSW,
      widthSp: bBoxNE[0] - bBoxSW[0],
      anchors: mergedAnchors,
    });
  }

  // A7: the face's own parenthesized accidentals, where its metadata names a codepoint and a box for one.
  const parens = new Map<number, SmuflGlyphMetrics>();
  for (const [alter, name] of Object.entries(PARENS_GLYPHS)) {
    const hex = meta.optionalGlyphs?.[name]?.codepoint?.match(/^U\+([0-9A-F]{4,6})$/i)?.[1];
    const bbox = meta.glyphBBoxes?.[name];
    if (!hex || !bbox?.bBoxNE || !bbox?.bBoxSW) continue;
    const codepoint = parseInt(hex, 16);
    parens.set(Number(alter), { codepoint, char: String.fromCodePoint(codepoint), bBoxNE: bbox.bBoxNE, bBoxSW: bbox.bBoxSW, widthSp: bbox.bBoxNE[0] - bbox.bBoxSW[0], anchors: {} });
  }

  return {
    fontName,
    fontVersion: String(meta.fontVersion ?? ''),
    engravingDefaults: ed,
    parens: (alter: number) => parens.get(alter),
    glyph: (name: RequiredGlyphName): SmuflGlyphMetrics => {
      const m = cache.get(name);
      if (!m) throw new Error(`smufl: unknown glyph ${name}`);
      return m;
    },
    warnings,
  };
}

/** How far above a turning notehead a bracket or a slur stands, in px, so that it clears the head's accidental: the sharp's own height, and never under 6. */
export const accidentalClearance = (font: PreparedSmuflFont | undefined, sp: (v: number) => number): number =>
  font ? Math.max(6, sp(font.glyph('accidentalSharp').bBoxNE[1])) : 12;
