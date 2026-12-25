/**
 * The tie pass, the derived melisma slur, and the PRINTED slurs (N.188).
 *
 * Everything here returns SVG parts and the ink it adds, so the renderer's
 * `lowestInk` and `highestInk` stay the renderer's.
 */
import type { AnalyzedScore } from './analysis-types';
import { arcOutline, slurArcOutline } from './arc-outline';
import { INK } from './ink';
import { hasStem } from './note-values';
import { escAttr, slurEndKey, type TieAcross } from './printed-marks';
import { SLUR_RISE_CAP_SP, SLUR_RISE_PER_H, SLUR_SKEWS, slurCurve, slurInsets, slurLawSp, slurShapeAt } from './slur-curve';
import { accidentalClearance, type PreparedSmuflFont, type RequiredGlyphName } from './smufl-metadata';
import { OVER_INNER, numeralBox, type BracketRec } from './tuplet-bracket';
import type { NoteBase, Pitch, SlurEnd, VocalLineEvent } from './types';

/**
 * How far a syllabic slur's terminal sits from its notehead's centre, in stave
 * spaces, and how far it clears everything else it has to miss.
 *
 * THE HEAD ANCHOR IS THE TIE'S OWN. Dann on the walk of `34b143c`, 2026-09-16:
 * the m. 87 slur sits too high and the m. 30 tie is right. A tie anchors 4 px
 * from the notehead centre (`ey = y1 ± 4`); the slur was taking `y2 - 6` and
 * then another 6 in `sy = top - 6`, so it sat 12 px off the head, about seven
 * times the tie's clearance measured from the head's edge. One clearance now,
 * at the tie's distance. DESK DEFAULT: Dann judges the height on the walk.
 *
 * WHY THESE ARE FRACTIONS AND NOT DECIMALS. Both were px constants that ignored
 * the stave size, which is the second of the two N.4 faults this block already
 * carries a note about. Written over 5.5, the shipping `lineGap`
 * (`apps/web/src/lib/score/engraving.ts`), they draw the same pixel they drew
 * before at the shipping stave and scale everywhere else. `SLUR_CLEAR_SP` is
 * the old 6 px, unchanged in value and applied to the same two things: an
 * up-stem or beam tip, and the turning layer above its own accidental
 * clearance.
 */
const SLUR_HEAD_ANCHOR_SP = 4 / 5.5;
const SLUR_CLEAR_SP = 6 / 5.5;

/** The tie's own clearances, in stave spaces: the pixels they were at the shipping stave, over its 5.5 (N.204 unit c, D12). */
const TIE_HEAD_GAP_SP = 1 / 5.5;
const TIE_LINE_NEAR_SP = 1.5 / 5.5;
const TIE_LINE_NUDGE_SP = 3 / 5.5;
/** JUDGEMENT. How long the half that arrives on a new system is, and how far short of the last barline the half that leaves stops. */
const TIE_HALF_SP = 2;
const TIE_BARLINE_CLEAR_SP = 0.5;
/** JUDGEMENT. The air between a system's head and a tie or slur that arrives from the system before. */
const TIE_HEAD_CLEAR_SP = 0.3;

/**
 * The clearing order's numbers (A8, brief r3 step 3). All JUDGEMENT: Gould gives
 * no limit on how far an end may lift, and no slur-and-tuplet rule.
 *
 * `SLUR_NUMERAL_CLEAR_SP`: the air between a slur and a tuplet's bracket line or
 * numeral, Dann's "slur over numeral with less air" (2026-12-07, option 2). The
 * value `MARK_SLUR_CLEAR_SP` already has. `SLUR_CLEAR_SP` stays for everything else.
 *
 * `SLUR_END_LIFT_SP` and `SLUR_END_LIFT_MAX_SP`: how far an end may lift off its
 * default position to clear an obstacle. Dann, 2026-12-07 20:58: about one stave
 * space by default; "up to five" only where nothing else works, as the exception.
 *
 * `SLUR_MIDDLE_FROM`: a constraint between this fraction of the span and its
 * mirror lifts both ends (the middle fifth). `SLUR_SHAPE_NEAR_END`: past the
 * cap, a constraint whose shape value `3u(1 - u)` is under this is met by lifting
 * its nearer end, never by raising the peak (Dann's point 5: the peak never
 * climbs steeply to clear something near one end).
 */
export const SLUR_NUMERAL_CLEAR_SP = 0.3;
const SLUR_END_LIFT_SP = 1.0;
const SLUR_END_LIFT_MAX_SP = 5.0;
const SLUR_MIDDLE_FROM = 0.4;
const SLUR_SHAPE_NEAR_END = 0.5;
/** JUDGEMENT: a skewed peak must lower the rise by more than this, in stave spaces, to win over a more centred one. */
const SLUR_SKEW_GAIN_SP = 0.05;
/** Below this many px, a constraint counts as met: the arithmetic's own noise. */
const EPS = 1e-6;
/** JUDGEMENT. How far an end moves toward its stem on each try, in stave spaces. */
const SLUR_END_STEP_SP = 0.25;
/** JUDGEMENT. How far short of the stem's tip an end stops, in stave spaces. */
const SLUR_STEM_END_SP = 0.25;
/** JUDGEMENT. Clear air between a printed slur and a marking standing between it and the head. */
const MARK_SLUR_CLEAR_SP = 0.3;

interface ArcPlaced {
  ev: VocalLineEvent;
  x: number;
}

/**
 * The DRAWN centre thickness of a tie or a slur when no font is loaded, in
 * stave spaces. A font supplies `tieMidpointThickness` and its three kin, and
 * `arcOutline` uses those whenever one is loaded; this is the primitive-mode
 * fallback and nothing else reads it.
 *
 * PROVENANCE: the retired `TIE_CENTRE_SP = 0.4`, Dann's eye 2026-08-27 from a
 * comparison of 0.29, 0.40 and 0.51, and never Gould's. It is 0.2 here, not
 * 0.4, because 0.4 was the gap between two control points and a quadratic
 * reaches half way to its control point, so 0.4 sp of control gap has always
 * drawn 0.2 sp of ink (N.125, measured 2026-09-16). The number that changes is
 * the units it is stated in, not a pixel on the page.
 */
const NO_FONT_ARC_MIDPOINT_SP = 0.2;

/** The drawn thickness of a tie and a slur, from the font (Dann's ruling of 2026-09-16), or the primitive lens where none is loaded. */
export function arcInkOf(ed: PreparedSmuflFont['engravingDefaults'] | undefined, sp: (v: number) => number): ArcCtx['arcInk'] {
  /* TIE AND SLUR INK COMES FROM THE FONT. Dann's ruling of 2026-09-16: the
     thickness of these two shapes is the notation font's business, not ours,
     and SMuFL states all four numbers. They are DRAWN thicknesses in stave
     spaces, so `arcOutline` converts them to control points rather than using
     them as control points. With no font loaded there is nothing to ask, so
     primitive mode keeps the pointed lens it has always drawn, at the
     historical weight. */
  return ed
    ? {
        tieMid: sp(ed.tieMidpointThickness),
        tieEnd: sp(ed.tieEndpointThickness),
        slurMid: sp(ed.slurMidpointThickness),
        slurEnd: sp(ed.slurEndpointThickness),
      }
    : {
        tieMid: sp(NO_FONT_ARC_MIDPOINT_SP),
        tieEnd: 0,
        slurMid: sp(NO_FONT_ARC_MIDPOINT_SP),
        slurEnd: 0,
      };
}

/** The renderer's geometry that the arc passes read, handed over once. */
export interface ArcCtx {
  placed: ReadonlyArray<ArcPlaced>;
  o: { staffMidY: number; lineGap: number; runOnTieSp?: number };
  smufl: PreparedSmuflFont | undefined;
  sp: (v: number) => number;
  yFor: (p: Pitch) => number;
  analyzed: AnalyzedScore;
  headNameFor: (base: NoteBase) => RequiredGlyphName;
  stemUpFor: (ev: VocalLineEvent, noteY: number) => boolean;
  beamStemById: ReadonlyMap<string, { sx: number; tipY: number; up: boolean }>;
  stemLen: number;
  stemHalfUp: number;
  stemHalfDown: number;
  staffTop: number;
  staffBottom: number;
  /** Where the system's music starts, after its head. */
  contentLeft: number;
  /** Where the system's head ends: its time signature, or else its key signature or clef. */
  headRight: number;
  /** The left edge of the first note's accidental, where it draws one. */
  openAccLeft?: number;
  contentRight: number;
  arcInk: { tieMid: number; tieEnd: number; slurMid: number; slurEnd: number };
  /** The ink bounds as they stand; the pass returns them widened. */
  lowestInk: number;
  highestInk: number;
}

interface ArcOut {
  parts: string[];
  lowestInk: number;
  highestInk: number;
}

/** The derived melisma slur's spans, as the renderer detects them. */
export interface ArcMelismaSpan {
  startIdx: number;
  endIdx: number;
  id: string;
  slur: boolean;
}

/**
 * Ties. `slurredIdx` holds the placed indices under a slur that arches ABOVE
 * (the derived one or a printed one), where the tie takes the opposite bow;
 * `slurredBelowIdx` holds those under a printed slur that bows below. `across`
 * names the notes on other systems that this system's first and last are tied to.
 */
export function drawTies(c: ArcCtx, slurredIdx: ReadonlySet<number>, slurredBelowIdx: ReadonlySet<number>, across: TieAcross = {}): ArcOut {
  const { placed, o, smufl, sp, yFor, analyzed, headNameFor, staffTop, staffBottom, contentRight, arcInk } = c;
  const parts: string[] = [];
  let lowestInk = c.lowestInk;
  let highestInk = c.highestInk;
  // ── Ties (melisma build 3; Dann's Gould extraction, Section R). A tie
  // is FLAT and HEAD-ANCHORED — those two properties are its identity
  // against the slur. It curves away from the stems when the pair shares
  // a direction, away from the middle staff line when directions mix,
  // and its apex is nudged off staff lines. Drawn here, before the
  // underlay baselines are computed, because a downward tie is ink the
  // text must clear.
  const headHalf = (ev: VocalLineEvent): number => (smufl ? sp(smufl.glyph(headNameFor(ev.duration.base)).widthSp / 2) : 6.2);
  /** One tie, or one half of a tie over a line break. `at` is the placed note it is drawn from; `a` and `b` are the two notes it joins. */
  const tie = (at: number, a: VocalLineEvent, b: VocalLineEvent, x1: number, x2: number, handle: string): void => {
    if (x2 <= x1) return;
    const y1 = yFor(placed[at].ev.pitch!);
    const a1 = analyzed.events[a.id];
    const a2 = analyzed.events[b.id];
    // Direction: OPPOSITE the syllabic slur when one arches above the
    // span (extraction r174); otherwise away from shared stems (open =
    // stems down → tie up); mixed or unanalysed: away from the middle
    // staff line. Both halves over a line break read the same two notes,
    // so they bow one way (r161: the direction is not altered).
    const up = slurredIdx.has(at)
      ? false
      : slurredBelowIdx.has(at)
        ? true
        : a1 && a2 && a1.timbre === a2.timbre
          ? a1.timbre === 'open'
          : y1 < o.staffMidY;
    const out = up ? -1 : 1;
    const ey = y1 + out * sp(SLUR_HEAD_ANCHOR_SP);
    let depth = out * o.lineGap * 0.9; // shallow: flatness is identity
    // Quadratic apex sits at ey + depth/2. One that has only just passed a stave line, measured the way the tie bows, goes on until it is clear.
    const apex = ey + depth / 2;
    const near = sp(TIE_LINE_NEAR_SP);
    const past = out * (apex - staffTop) - o.lineGap * Math.floor((out * (apex - staffTop)) / o.lineGap);
    if (apex > staffTop - near && apex < staffBottom + near && past < near) depth += out * sp(TIE_LINE_NUDGE_SP);
    /* A FILLED TWO-CURVE OUTLINE, not a stroked path. Dann's ruling of
       2026-08-27, from his walk: an engraved tie is a filled shape, thickest at
       its centre and tapering to fine points at both terminals, and a stroked
       path cannot taper at all. What stood here was one quadratic at a constant
       1.1 px, which drew a ribbon of one width end to end.

       THE SHAPE IS `arcOutline`'s, AND ITS WEIGHT IS THE FONT'S. N.125,
       2026-09-16: the centre and terminal thicknesses are the loaded font's
       `tieMidpointThickness` and `tieEndpointThickness`, converted from drawn
       ink to control points there. Everything that decided WHERE the
       tie goes is untouched: the terminals are still the two noteheads' own
       edges (`half1`, `half2` above), the height is still `lineGap * 0.9` with
       the staff-line nudge, and the direction is still chosen by the syllabic
       slur, then timbre, then staff position.

       MAESTRO CARRIES NO COMPOSABLE TIE. Searching all 2,728 glyph names in
       `FinaleMaestro.json` for `tie` or `slur` returns only articulations and
       `textTie`, which is the lyric elision character. SMuFL has none either,
       so ties stay drawn geometry and there was never a second option. */
    parts.push(`<path d="${arcOutline(x1, x2, ey, depth, arcInk.tieMid, arcInk.tieEnd)}" fill="${INK}" ${handle}/>`);
    lowestInk = Math.max(lowestInk, ey + Math.max(0, depth));
    highestInk = Math.min(highestInk, ey + Math.min(0, depth));
  };
  const gap = sp(TIE_HEAD_GAP_SP);
  const opens = placed[0]?.ev;
  if (across.from && opens?.pitch && !o.runOnTieSp) {
    // r161: the arriving half starts after the new system's clef, key, and time, and keeps the whole tie's shape.
    const x2 = (c.openAccLeft ?? placed[0].x - headHalf(opens)) - gap;
    tie(0, across.from, opens, Math.max(x2 - sp(TIE_HALF_SP), c.headRight + sp(TIE_HEAD_CLEAR_SP)), x2, `data-tie-half="in" data-tie-to="${escAttr(opens.id)}"`);
  }
  for (let i = 0; i < placed.length; i++) {
    const e = placed[i].ev;
    if (e.type !== 'note' || !e.pitch || !e.tied) continue;
    if (e.tied.type !== 'start' && e.tied.type !== 'continue') continue;
    const nxt = placed[i + 1];
    const x1 = placed[i].x + headHalf(e) + gap;
    /* THE LOUPE'S RUN-ON (loupe remainder, item 3). A slice ends where its measure does, so a tie
       that leaves the last note has no partner here. With `runOnTieSp` set it is drawn as if it
       reached a note that is not shown, and tagged `data-tie-runon` so the page's `[data-tie]`
       readers never see it. Its partner is read as the note itself: a tie joins one pitch. */
    if (nxt) {
      if (nxt.ev.type === 'note' && nxt.ev.pitch) tie(i, e, nxt.ev, x1, nxt.x - headHalf(nxt.ev) - gap, `data-tie="${escAttr(e.id)}"`);
    } else if (o.runOnTieSp && o.runOnTieSp > 0) tie(i, e, e, x1, contentRight + sp(o.runOnTieSp), `data-tie-runon="${escAttr(e.id)}"`);
    // r161: on the page, the leaving half stops short of the system's last barline.
    else if (across.to) tie(i, e, across.to, x1, contentRight - sp(TIE_BARLINE_CLEAR_SP), `data-tie-half="out" data-tie-from="${escAttr(e.id)}"`);
  }
  return { parts, lowestInk, highestInk };
}

/** The derived melisma slur, one arc per span that needs it. */
export function drawDerivedSlurs(c: ArcCtx, melismaSpans: readonly ArcMelismaSpan[]): ArcOut {
  const { placed, smufl, sp, yFor, analyzed, stemUpFor, beamStemById, stemLen, staffTop, arcInk } = c;
  const parts: string[] = [];
  let highestInk = c.highestInk;
  // ── Syllabic slurs (melisma build 4; extraction r69, r71, r174).
  // One arc joins the notes of a syllable, above the staff for a bass
  // melody so the text corridor below stays untouched, cleared above the
  // turning layer, its accidentals, and any up-stem or beam tips. Rests
  // never sit inside a span (detection breaks at rests), so the r70
  // suppression case cannot arise. Deeper than ties by design.
  {
    const accClearSlur = accidentalClearance(smufl, sp);
    for (const s of melismaSpans) {
      if (!s.slur) continue;
      const first = placed[s.startIdx];
      const last = placed[s.endIdx];
      /* ONE CLEARANCE PER THING CLEARED, and the terminal's own is the tie's.
         What stood here took `y2 - 6` off the notehead and then a second 6 in
         `sy = top - 6`, so the two stacked and the slur floated 12 px above its
         own head. Everything else the slur has to miss keeps the 6 px it had,
         now as `SLUR_CLEAR_SP`. `sy` is computed directly, so no clearance can
         pick up a second one on the way out. */
      let sy = staffTop - sp(SLUR_CLEAR_SP);
      for (let k = s.startIdx; k <= s.endIdx; k++) {
        const ev2 = placed[k].ev;
        if (!ev2.pitch) continue;
        const y2 = yFor(ev2.pitch);
        sy = Math.min(sy, y2 - sp(SLUR_HEAD_ANCHOR_SP));
        const a2 = analyzed.events[ev2.id];
        if (a2) sy = Math.min(sy, yFor(a2.turningPitch) - accClearSlur - sp(SLUR_CLEAR_SP));
        // The same two N.4 faults the tuplet bracket had: this was gated on
        // close timbre, so an unmeasured page's positional up-stems never
        // pushed the slur clear, and the fallback was a hardcoded 30 px that
        // ignored the stave size.
        if (hasStem(ev2.duration.base) && stemUpFor(ev2, y2)) {
          sy = Math.min(sy, (beamStemById.get(ev2.id)?.tipY ?? y2 - stemLen) - sp(SLUR_CLEAR_SP));
        }
      }
      // A8: the printed slur's law and curve; the ends stay level at `sy` (their tilt is a follow-up row).
      const rise = sp(slurLawSp((last.x - first.x) / c.o.lineGap));
      highestInk = Math.min(highestInk, sy - rise);
      /* THE SAME FILLED OUTLINE THE TIE USES. N.125, Dann's word of 2026-09-11:
         "make them taper gracefully as objects". Gould 151 (project extraction,
         `gould-vocal-engraving-rules_v7`) gives tie and slur ONE design, a
         tapered symmetrical arc with the tie the flatter of the two, so the
         slur cannot keep a stroked path of one width while the tie is a filled
         lens. What stood here was a single quadratic at a constant 1.3 px.

         ITS WEIGHT IS THE FONT'S: `slurMidpointThickness` and
         `slurEndpointThickness`, which Bravura and Maestro both set equal to
         their tie pair. If a font ever parts them, the slur follows that font
         rather than a constant of ours (Dann's ruling, 2026-09-16).

         ITS SHAPE IS THE PRINTED SLUR'S (A8, lane 114): `slurArcOutline`, the
         cubic, at the law's rise. Before A8 it was `arcOutline`, the tie's own
         quadratic, at `min(24, 10 + span / 20)` px of control lift, which did
         not scale with the stave. The terminals are still `first.x` and
         `last.x` at `sy`. `data-slur` stays: N.141 and N.142 both read this
         attribute to tell a slur from a tie. */
      parts.push(
        `<path d="${slurArcOutline(first.x, sy, last.x, sy, -rise / SLUR_RISE_PER_H, arcInk.slurMid, arcInk.slurEnd)}" fill="${INK}" data-slur="${escAttr(s.id)}"/>`,
      );
    }
  }
  return { parts, lowestInk: c.lowestInk, highestInk };
}

// ── The printed slurs (N.188) ───────────────────────────────────────────────

/** One printed slur, planned: where it stands, and which way it bows. */
interface PrintedSlurPlan {
  /** The event carrying the START end, which is the slur's identity on the page. */
  id: string;
  dir: 'above' | 'below';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** The cubic's control displacement `h` from the chord (`slur-curve.ts`): negative bows up. The rise is `0.75 * |h|`. */
  depth: number;
  /** The peak's skew along the chord (`slur-curve.ts`, `SLUR_SKEWS`): positive moves it right. */
  skew: number;
  /** How far each end stands off its default position, in stave spaces (the clearing order's lift). */
  lifts: [number, number];
  /** The step of the clearing order that met every constraint: 1 the law, 2 flatten, 3 lift, 4 the exception, 5 past the cap. */
  rule: 1 | 2 | 3 | 4 | 5;
  /** `'out'` leaves the system to the right, `'in'` arrives from the left, `'through'` crosses it with both ends elsewhere; absent for a whole slur. */
  half?: 'out' | 'in' | 'through';
  /** The placed indices the slur spans. */
  from: number;
  to: number;
}

type SlurHalf = NonNullable<PrintedSlurPlan['half']>;
type SlurGeometry = Omit<PrintedSlurPlan, 'id' | 'from' | 'to' | 'half'>;

/** The y of a planned slur's outermost point: the curve's own, not a control point's. */
const apexOf = (p: Pick<PrintedSlurPlan, 'x1' | 'y1' | 'x2' | 'y2' | 'depth' | 'skew'>): number =>
  slurCurve({ x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, h: p.depth, skew: p.skew }).apex;

/** What `slurGeometryAt` reads from `planPrintedSlurs`: the arc context, the marks edges, and the clearances in px. */
interface SlurGeometryCtx {
  c: ArcCtx;
  marks: { top: ReadonlyMap<string, number>; bottom: ReadonlyMap<string, number> };
  accClear: number;
  anchor: number;
  clear: number;
  markClear: number;
  numeralClear: number;
  /** The whole slurs already planned: one inside this slur's notes is passed over (lane 195). */
  plans: readonly PrintedSlurPlan[];
}

/** How far a slur stands outside one it encloses, from the inner one's outer edge, in staff spaces. */
const SLUR_OVER_SLUR_SP = 0.7;

const stemless = (ev: VocalLineEvent): boolean => !hasStem(ev.duration.base);

/** Where one slur's two ends stand by default, and what lies between them. */
function slurEnds(g: SlurGeometryCtx, dir: 'above' | 'below', from: number, to: number, half: SlurHalf | undefined, clearBrackets: readonly BracketRec[]) {
  const { c, marks, accClear, anchor, clear, markClear, numeralClear } = g;
  const { placed, sp, yFor, analyzed, stemUpFor, beamStemById, stemLen } = c;
  const s = dir === 'above' ? -1 : 1;
  /** The outermost of two levels: the one further from the notes in the slur's direction. */
  const outer = (a: number, b: number): number => (dir === 'above' ? Math.min(a, b) : Math.max(a, b));
  const markEdge = (id: string): number | undefined => (dir === 'above' ? marks.top.get(id) : marks.bottom.get(id));
  /** Where a slur has to be at event k to leave its head and any marking beside it clear. */
  const levelAt = (k: number): number => {
    const ev = placed[k].ev;
    const y = yFor(ev.pitch!);
    let lvl = y + s * anchor;
    const m = markEdge(ev.id);
    if (m !== undefined) lvl = outer(lvl, m + s * markClear);
    return lvl;
  };
  /** Everything an inner note adds that the slur must also miss: turning layer, stem tip or beam. */
  const clearAt = (k: number): number => {
    const ev = placed[k].ev;
    const y = yFor(ev.pitch!);
    let lvl = levelAt(k);
    const a = analyzed.events[ev.id];
    if (a) lvl = outer(lvl, yFor(a.turningPitch) + s * (accClear + clear));
    if (!stemless(ev) && stemUpFor(ev, y) === (dir === 'above')) {
      lvl = outer(lvl, (beamStemById.get(ev.id)?.tipY ?? y + s * stemLen) + s * clear);
    }
    return lvl;
  };

  // The two ends. A half has one real end and one free end at the content edge.
  let xA = placed[from].x;
  let xB = placed[to].x;
  const freeA = half === 'in' || half === 'through';
  const freeB = half === 'out' || half === 'through';
  let yA = freeA ? NaN : levelAt(from);
  let yB = freeB ? NaN : levelAt(to);
  // The brackets this slur must pass over: only above, and only those it overlaps in x.
  const overlaps = (a: number, b: number): BracketRec[] => (dir === 'above' ? clearBrackets.filter((br) => br.xb >= a && br.xa <= b) : []);
  const bracketLevel = (br: BracketRec): number => (br.bare ? numeralBox(br).top : br.yBr) + s * numeralClear;
  if (freeB) xB = c.contentRight + (c.o.runOnTieSp && c.o.runOnTieSp > 0 ? sp(c.o.runOnTieSp) : 0);
  // On the page an arriving slur starts right after the head: from `contentLeft`, the first note's own centre, one that stops on that note had no length.
  if (freeA) xA = c.o.runOnTieSp === undefined ? c.headRight + sp(TIE_HEAD_CLEAR_SP) : c.contentLeft;
  const over = overlaps(xA, xB);
  // An end that stands within a bracket's span clears the bracket's line.
  for (const br of over) {
    if (!freeA && xA >= br.xa && xA <= br.xb) yA = outer(yA, bracketLevel(br));
    if (!freeB && xB >= br.xa && xB <= br.xb) yB = outer(yB, bracketLevel(br));
  }
  /* A beamed up-stem end of a slur above sits at its stem's x, above the beam: `outer` of the
     head's level and the beam's y at that stem less one clearance, so a mark above still counts. */
  const beamEnd = (k: number): { x: number; y: number } | null => {
    const ev = placed[k].ev;
    const bs = beamStemById.get(ev.id);
    if (dir !== 'above' || !bs || stemless(ev) || !stemUpFor(ev, yFor(ev.pitch!))) return null;
    return { x: bs.sx, y: bs.tipY + s * clear };
  };
  if (!freeA) {
    const be = beamEnd(from);
    if (be) { yA = outer(yA, be.y); xA = be.x; }
  }
  if (!freeB) {
    const be = beamEnd(to);
    if (be) { yB = outer(yB, be.y); xB = be.x; }
  }
  /* A slur inside this one, on this side of the notes: where they share an end this one stands outside, and over the rest of
     it this one's curve is held clear, as the print does (Mussorgsky, «Где ты, звёздочка?», bars 6 and 8). */
  const enclosed = half ? [] : g.plans.filter((p) => !p.half && p.dir === dir && p.from >= from && p.to <= to && (p.from > from || p.to < to));
  const overSlur = s * c.sp(SLUR_OVER_SLUR_SP);
  for (const p of enclosed) {
    if (p.from === from) yA = outer(yA, p.y1 + overSlur);
    if (p.to === to) yB = outer(yB, p.y2 + overSlur);
  }
  const overEnclosed = enclosed.flatMap((p) => {
    const [p1, p2] = slurInsets(p.skew);
    return [0.25, 0.375, 0.5, 0.625, 0.75].map((t) => ({ x: p.x1 + (p.x2 - p.x1) * t, lvl: p.y1 + (p.y2 - p.y1) * t + p.depth * slurShapeAt(t, p1, p2) + overSlur }));
  });
  const inner: number[] = [];
  for (let k = freeA ? from : from + 1; k <= (freeB ? to : to - 1); k++) {
    if (placed[k].ev.type === 'note' && placed[k].ev.pitch) inner.push(k);
  }
  // A free end rides at the outermost level its half has to clear, so the half hangs level.
  const floor = over.reduce((v, br) => outer(v, bracketLevel(br)), inner.reduce((v, k) => outer(v, clearAt(k)), dir === 'above' ? Infinity : -Infinity));
  if (freeB && !freeA) yB = outer(yA, floor);
  else if (freeA && !freeB) yA = outer(yB, floor);
  else if (freeA && freeB) yA = yB = Number.isFinite(floor) ? floor : c.o.staffMidY + s * 2 * c.o.lineGap;
  return { s, xA, xB, yA, yB, freeA, freeB, over, inner, overEnclosed, clearAt, bracketLevel, beamEnd };
}

/** One slur's geometry in one direction and skew. */
function slurGeometryAt(g: SlurGeometryCtx, dir: 'above' | 'below', from: number, to: number, half: SlurHalf | undefined, clearBrackets: readonly BracketRec[], skew: number): SlurGeometry {
  const { c, numeralClear } = g;
  const { placed, sp, yFor, stemUpFor, beamStemById, stemLen } = c;
  const { s, yA, yB, freeA, freeB, over, inner, overEnclosed, clearAt, bracketLevel, beamEnd, ...at } = slurEnds(g, dir, from, to, half, clearBrackets);
  let { xA, xB } = at;
  const [f1, f2] = slurInsets(skew);
  const shapeAt = (t: number): number => slurShapeAt(t, f1, f2);

  /* THE CLEARING ORDER (A8, brief r3 step 3; Dann's ruling of 2026-12-07 20:52 to 20:59, `OPEN.md` row 145).
     Every height here is the outer edge's, in px. An end's LIFT is its distance from where it stands now (its
     default position), away from the notehead, at the same x. A constraint is MET when the curve's outer edge at
     its x is at or beyond its level. The steps run in order and stop at the first that meets every constraint:
     1, the law; 2, flatten (raise the rise, up to the cap); 3, hold the rise at the cap and lift the end nearer
     the worst unmet constraint, both ends where it stands in the middle fifth, up to `SLUR_END_LIFT_SP`; 4, the
     same up to `SLUR_END_LIFT_MAX_SP`, Dann's exception; 5, past the cap. Then the rise is lowered to the least
     value, not under the law's, that meets every constraint with the lifts as they stand. */
  const y0 = [yA, yB];
  const lifts = [0, 0];
  const yEnd = (n: number): number => y0[n] + s * lifts[n];
  const lawRise = (): number => sp(slurLawSp((xB - xA) / c.o.lineGap));
  const cap = sp(SLUR_RISE_CAP_SP);
  /** Everything the curve must stand at or beyond: inner notes, and a bracket's ends and its numeral's two upper corners. */
  const constraints = (): Array<{ x: number; lvl: number }> => {
    const out = [...inner.map((k) => ({ x: placed[k].x, lvl: clearAt(k) })), ...overEnclosed];
    for (const br of over) {
      const box = numeralBox(br);
      out.push({ x: Math.max(br.xa, xA), lvl: bracketLevel(br) }, { x: Math.min(br.xb, xB), lvl: bracketLevel(br) });
      out.push({ x: box.left, lvl: box.top + s * numeralClear }, { x: box.right, lvl: box.top + s * numeralClear });
    }
    return out.filter((q) => q.x >= xA && q.x <= xB && xB > xA);
  };
  const tOf = (x: number): number => (x - xA) / (xB - xA);
  const chordAt = (t: number): number => yEnd(0) + (yEnd(1) - yEnd(0)) * t;
  /** How far the curve falls short of a constraint at this rise; 0 or less is met. */
  const shortfall = (q: { x: number; lvl: number }, rise: number): number => {
    const t = tOf(q.x);
    return s * (q.lvl - (chordAt(t) + s * (rise / SLUR_RISE_PER_H) * shapeAt(t)));
  };
  /** The least rise that meets a constraint with the ends where they stand; Infinity at an end it misses. */
  const needs = (q: { x: number; lvl: number }): number => {
    const t = tOf(q.x);
    const gap = s * (q.lvl - chordAt(t));
    const shape = shapeAt(t);
    if (gap <= EPS) return 0;
    return shape < 1e-9 ? Infinity : (SLUR_RISE_PER_H * gap) / shape;
  };
  const leastRise = (): number => constraints().reduce((r, q) => Math.max(r, needs(q)), lawRise());
  const worstUnmet = (rise: number): { x: number; lvl: number } | undefined => {
    let worst: { x: number; lvl: number } | undefined;
    let most = EPS;
    for (const q of constraints()) {
      const f = shortfall(q, rise);
      if (f > most) { most = f; worst = q; }
    }
    return worst;
  };
  /* The ends. A free end never lifts. An end on its head whose stem points the slur's way takes the stem's x on
     its first lift and stops `SLUR_STEM_END_SP` short of the stem's tip (the end-point rule's stem move, kept). An
     end already above its beam, or on a head whose stem points away, lifts into the air above it. */
  const ends = [from, to].map((k, n) => {
    const free = n === 0 ? freeA : freeB;
    if (free) return { free, stemSide: false, bound: Infinity, stemX: NaN, moved: false }; // a free end stands at the content edge and reads no pitch: the note beside it may be a rest
    const ev = placed[k].ev;
    const y = yFor(ev.pitch!);
    const atBeam = !free && beamEnd(k) !== null;
    const stemSide = !free && !atBeam && !stemless(ev) && stemUpFor(ev, y) === (dir === 'above');
    const tip = beamStemById.get(ev.id)?.tipY ?? y + s * stemLen;
    const bound = stemSide ? s * (tip - s * sp(SLUR_STEM_END_SP) - y0[n]) : Infinity;
    const stemX = stemUpFor(ev, y) ? placed[k].x + c.stemHalfUp : placed[k].x + c.stemHalfDown; // `stemHalfDown` is negative: the stem stands left of the head
    return { free, stemSide, bound, stemX, moved: false };
  });
  const lift = (n: number, limit: number): boolean => {
    const e = ends[n];
    const most = Math.min(limit, e.bound);
    if (e.free || lifts[n] >= most - EPS) return false;
    lifts[n] = Math.min(lifts[n] + sp(SLUR_END_STEP_SP), most);
    if (e.stemSide && !e.moved) {
      e.moved = true;
      if (n === 0) xA = e.stemX;
      else xB = e.stemX;
    }
    return true;
  };
  let rule: 1 | 2 | 3 | 4 | 5 = 1;
  if (half !== 'through' && worstUnmet(lawRise())) {
    rule = 2;
    if (leastRise() > cap + EPS) {
      for (const [r, limit] of [[3, sp(SLUR_END_LIFT_SP)], [4, sp(SLUR_END_LIFT_MAX_SP)]] as const) {
        rule = r;
        for (let guard = 0; guard < 400; guard++) {
          const q = worstUnmet(cap);
          if (!q) break;
          const t = tOf(q.x);
          const which = t >= SLUR_MIDDLE_FROM && t <= 1 - SLUR_MIDDLE_FROM ? [0, 1] : [t < 0.5 ? 0 : 1];
          let moved = false;
          for (const n of which) moved = lift(n, limit) || moved;
          if (!moved) break;
        }
        if (!worstUnmet(cap)) break;
      }
      if (worstUnmet(cap)) {
        // 5. Past the cap: an end near its constraint goes on lifting, then the rise takes what is left.
        rule = 5;
        for (let guard = 0; guard < 400; guard++) {
          const near = constraints().filter((p) => shortfall(p, cap) > EPS && shapeAt(tOf(p.x)) < SLUR_SHAPE_NEAR_END);
          if (!near.some((p) => lift(tOf(p.x) < 0.5 ? 0 : 1, Infinity))) break;
        }
      }
    }
  }
  const rise = half === 'through' ? lawRise() : leastRise();
  return { dir, x1: xA, y1: yEnd(0), x2: xB, y2: yEnd(1), depth: (s * rise) / SLUR_RISE_PER_H, skew, lifts: [lifts[0] / c.o.lineGap, lifts[1] / c.o.lineGap], rule };
}

/**
 * THE PEAK FOLLOWS THE LINE (Dann, 2026-12-08). Each skew in `SLUR_SKEWS` runs the whole clearing order; the
 * best plan meets its constraints at the earliest step, then with the least lift, then with a rise lower by more
 * than `SLUR_SKEW_GAIN_SP`; a tie keeps the smaller skew, so a slur with nothing pulling it keeps a centred peak.
 * A slur that crosses a whole system has nothing to follow and stays centred.
 */
function slurGeometry(g: SlurGeometryCtx, dir: 'above' | 'below', from: number, to: number, half: SlurHalf | undefined, clearBrackets: readonly BracketRec[]): SlurGeometry {
  let best = slurGeometryAt(g, dir, from, to, half, clearBrackets, 0);
  if (half === 'through') return best;
  const liftOf = (q: SlurGeometry): number => q.lifts[0] + q.lifts[1];
  const riseOf = (q: SlurGeometry): number => (Math.abs(q.depth) * SLUR_RISE_PER_H) / g.c.o.lineGap;
  for (const skew of SLUR_SKEWS) {
    if (skew === 0) continue;
    const next = slurGeometryAt(g, dir, from, to, half, clearBrackets, skew);
    const better =
      next.rule !== best.rule ? next.rule < best.rule : Math.abs(liftOf(next) - liftOf(best)) > 1e-6 ? liftOf(next) < liftOf(best) : riseOf(next) < riseOf(best) - SLUR_SKEW_GAIN_SP;
    if (better) best = next;
  }
  return best;
}

/** One slur to plan, over the notes from `from` to `to`. */
interface SlurJob {
  from: number;
  to: number;
  run: () => void;
}

/** The jobs in order, but each slur inside another before the one around it, which is planned to pass over it. */
const innerFirst = (jobs: readonly SlurJob[]): readonly SlurJob[] => {
  const nested = jobs.some((a) => jobs.some((b) => a !== b && a.from <= b.from && b.to <= a.to));
  return nested ? [...jobs].sort((a, b) => a.to - a.from - (b.to - b.from)) : jobs;
};

/**
 * Plan every printed slur this system can draw, and mark the notes it covers in
 * `slurredAbove` or `slurredBelow` so the tie pass bows the other way (Gould
 * r174, as the project's extraction words it: a tie and a slur over the same
 * notes curve in opposite directions).
 *
 * Planning runs BEFORE the tie pass for that reason, and after the markings,
 * because a slur lifts over a mark standing between it and the head (r70).
 *
 * A slur whose partner is on this system draws whole. One whose partner is on
 * another system, named in `across` by `slurEndKey`, draws a half to this
 * system's content edge. One that starts before this system and stops after it
 * (`through`, from `slursThrough`) crosses it edge to edge. One whose partner is
 * on no system, a note deleted in Corrections, is in none of these and draws
 * nothing, with no error.
 *
 * BEAMS AND BRACKETS (row 126). A slur above ends at a beamed up-stem's own
 * stem x, above the beam, never between the beam and the heads (Gould p. 111:
 * a slur "should always remain outside a beam"). A slur and a tuplet bracket
 * never touch (Dorico's convention; Gould states no rule): a slur wholly inside
 * a bracket's run goes under it and RAISES the bracket (`brackets` is mutated),
 * and every other slur above that overlaps a bracket in x passes over it.
 *
 * DIRECTION: the file's `placement` on either end, else above, the way the
 * derived melisma slur goes (Gould r71 as the extraction words it: long
 * slurs above the stave, clear of the text). A slur that bows below is kept
 * only if its lowest point stays within `inkBelow`, the ink already there, so
 * the words never move lower for it; otherwise it goes above.
 */
export function planPrintedSlurs(
  c: ArcCtx,
  across: ReadonlySet<string>,
  through: ReadonlyArray<{ id: string; placement?: 'above' | 'below' }>,
  marks: { top: ReadonlyMap<string, number>; bottom: ReadonlyMap<string, number> },
  brackets: BracketRec[],
  inkBelow: number,
  slurredAbove: Set<number>,
  slurredBelow: Set<number>,
): PrintedSlurPlan[] {
  const { placed, smufl, sp } = c;
  const plans: PrintedSlurPlan[] = [];
  const indexOf = new Map(placed.map((p, i) => [p.ev.id, i] as const));
  const accClear = accidentalClearance(smufl, sp);
  const anchor = sp(SLUR_HEAD_ANCHOR_SP);
  const clear = sp(SLUR_CLEAR_SP);
  const markClear = sp(MARK_SLUR_CLEAR_SP);
  const numeralClear = sp(SLUR_NUMERAL_CLEAR_SP);

  const placementOf = (ev: VocalLineEvent, end: SlurEnd): 'above' | 'below' | undefined => {
    if (end.placement) return end.placement;
    const partner = placed[indexOf.get(end.partnerEventId ?? '') ?? -1]?.ev;
    return partner?.slurs?.find((e) => e.partnerEventId === ev.id && e.type !== end.type)?.placement;
  };

  const geometryCtx: SlurGeometryCtx = { c, marks, accClear, anchor, clear, markClear, numeralClear, plans };
  const geometry = (dir: 'above' | 'below', from: number, to: number, half: SlurHalf | undefined, clearBrackets: readonly BracketRec[]) =>
    slurGeometry(geometryCtx, dir, from, to, half, clearBrackets);

  const plan = (i: number, j: number, ev: VocalLineEvent, end: SlurEnd, half?: 'out' | 'in', clearBrackets: readonly BracketRec[] = brackets): void => {
    const wanted = placementOf(ev, end) ?? 'above';
    let g = geometry(wanted, i, j, half, clearBrackets);
    if (wanted === 'below') {
      if (apexOf(g) > inkBelow) g = geometry('above', i, j, half, clearBrackets);
    }
    // A slur drawn above and wholly inside a bracket's run raises that bracket to clear its apex (row 126).
    const run = !half && g.dir === 'above' ? brackets.find((br) => br.from <= i && j <= br.to) : undefined;
    if (run && clearBrackets.length === 0) {
      const apex = apexOf(g);
      run.yBr = Math.min(run.yBr, apex - 8);
      for (const br of brackets) if (br !== run && br.from <= run.from && run.to <= br.to) br.yBr = Math.min(br.yBr, run.yBr - OVER_INNER);
    }
    // For a half the slur's identity is the real end's event.
    const id = end.type === 'start' ? ev.id : (end.partnerEventId ?? ev.id);
    plans.push({ id, ...g, half, from: i, to: j });
    for (let k = i; k <= j; k++) (g.dir === 'above' ? slurredAbove : slurredBelow).add(k);
  };

  const throughJobs = (): void => {
    for (const t of through) {
      if (placed.length === 0) break;
      const wanted = t.placement ?? 'above';
      let g = geometry(wanted, 0, placed.length - 1, 'through', brackets);
      if (wanted === 'below' && apexOf(g) > inkBelow) g = geometry('above', 0, placed.length - 1, 'through', brackets);
      plans.push({ id: t.id, ...g, half: 'through', from: 0, to: placed.length - 1 });
      for (let k = 0; k < placed.length; k++) (g.dir === 'above' ? slurredAbove : slurredBelow).add(k);
    }
  };

  /* Two phases. Slurs wholly inside a bracket's run go first, under the bracket, and raise it;
     every other slur is planned against the brackets as they then stand. */
  const jobs: SlurJob[] = [];
  const insideJobs: SlurJob[] = [];
  for (let i = 0; i < placed.length; i++) {
    const ev = placed[i].ev;
    if (ev.type !== 'note' || !ev.pitch || !ev.slurs) continue;
    for (const end of ev.slurs) {
      if (!end.partnerEventId) continue;
      const j = indexOf.get(end.partnerEventId);
      if (end.type === 'start') {
        if (j !== undefined) {
          if (j > i && placed[j].ev.pitch) {
            if (brackets.some((br) => br.from <= i && j <= br.to)) insideJobs.push({ from: i, to: j, run: () => plan(i, j, ev, end, undefined, []) });
            else jobs.push({ from: i, to: j, run: () => plan(i, j, ev, end) });
          }
        } else if (across.has(slurEndKey(ev.id, end))) {
          jobs.push({ from: i, to: placed.length - 1, run: () => plan(i, placed.length - 1, ev, end, 'out') });
        }
      } else if (j === undefined && across.has(slurEndKey(ev.id, end))) {
        jobs.push({ from: 0, to: i, run: () => plan(0, i, ev, end, 'in') });
      }
    }
  }
  for (const job of innerFirst(insideJobs)) job.run();
  throughJobs();
  for (const job of innerFirst(jobs)) job.run();
  return plans;
}

/** Draw the planned printed slurs; the loupe's leaving half carries `data-slur-runon`. */
export function drawPrintedSlurs(c: ArcCtx, plans: readonly PrintedSlurPlan[]): ArcOut {
  const parts: string[] = [];
  let lowestInk = c.lowestInk;
  let highestInk = c.highestInk;
  const loupe = !!c.o.runOnTieSp && c.o.runOnTieSp > 0;
  for (const p of plans) {
    const handle = `data-slur-printed="${escAttr(p.id)}"${p.half ? ` data-slur-half="${p.half}"` : ''}${(p.half === 'out' || p.half === 'through') && loupe ? ` data-slur-runon="${escAttr(p.id)}"` : ''}`;
    parts.push(`<path d="${slurArcOutline(p.x1, p.y1, p.x2, p.y2, p.depth, c.arcInk.slurMid, c.arcInk.slurEnd, p.skew)}" fill="${INK}" ${handle}/>`);
    // The curve's own outermost point and both ends (A8 step 4), not a control point.
    const apex = apexOf(p);
    highestInk = Math.min(highestInk, p.y1, p.y2, apex);
    if (p.dir === 'below') lowestInk = Math.max(lowestInk, p.y1, p.y2, apex);
  }
  return { parts, lowestInk, highestInk };
}
