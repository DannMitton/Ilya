/**
 * The notes and the rests of a system, one at a time, left to right: the barline before a bar's first, its grace notes, its
 * accidental, dots, turning pitch, head, stem, and flags, and the words it hands on to `draw-underlay.ts`.
 */
import { accidentalDrawn, carryIntoMeasure, graceAccidentalDrawn, keyInForce, newAccidentalCarry, type AccidentalCarry, type AccidentalDrawn } from './accidental-carry';
import type { AnalyzedEvent } from './analysis-types';
import { splitBreak } from './break-mark';
import { ACC_GAP_PX, dotGeometry, restDotsAt, staveSteps, sungRightEdge, turningAccidentalW, turningUnitAt } from './column-ink';
import { barAndChange } from './draw-barlines';
import { stemUpFor, type Beams } from './draw-beams';
import type { UnderlayEntry } from './draw-underlay';
import { graceGroupsOf } from './grace';
import { GRACE_SCALE, drawGrace, type GraceDraw, type GraceFlag, type GraceMetrics } from './grace-draw';
import { INK, STAVE_INK, TURNING_COLOUR } from './ink';
import { ACCIDENTAL_GLYPH, ACCIDENTAL_SMUFL, REST_SMUFL, TURNING_HEAD_SCALE, headNameOf } from './ink-metrics';
import type { MelismaRuns } from './melisma-runs';
import { hasStem } from './note-values';
import { placeholderMark, rotatedEllipseHeight } from './placeholder-mark';
import { escAttr, isReadScan } from './printed-marks';
import { round2 } from './round2';
import type { RequiredGlyphName } from './smufl-metadata';
import { BARLINE_TO_COLUMN_PX, graceMetricsFor } from './staff-columns';
import { flagCount, type Placed, type StaffFrame } from './staff-frame';
import type { SystemLayout } from './system-layout';
import type { NoteBase, Pitch } from './types';
import { wordUnder } from './underlay-channels';
import { withAttribute } from './with-attribute';

/** SMuFL flag glyphs [up, down] by flag count (clamped at 3 for v1). */
const FLAG_SMUFL: Record<number, [RequiredGlyphName, RequiredGlyphName]> = {
  1: ['flag8thUp', 'flag8thDown'],
  2: ['flag16thUp', 'flag16thDown'],
  3: ['flag32ndUp', 'flag32ndDown'],
};

/**
 * Stamp an analysis mark with its own handle.
 *
 * EVERY OVERLAY THE ANALYSIS PUTS ON THE STAVE CARRIES `data-analysis`, ruled
 * by Dann 2026-08-27: the turning-pitch noteheads and their accidentals, the
 * red crossing squircle, and the phonation break. Downstream can then ask for
 * the analysis layer by name.
 *
 * WHY A HANDLE AND NOT A COLOUR. The loupe is a crop of this SVG and must show
 * engraving concerns only, so it has to exclude these. Two of the four could be
 * found by their ink, the turning colour and `#b23b3b`, and this file's own
 * tests
 * already do exactly that; the phonation break could not, because it is drawn
 * in full notation ink on purpose. A filter that caught three of four would
 * have suppressed half a layer and left the singer wondering which marks meant
 * something. An attribute catches all four and says what it is.
 *
 * AND THE HANDLE IS WHY THE COLOUR COULD LATER MOVE. When the turning layer
 * went from sage to lavender on 2026-08-27, the loupe's filter needed no edit
 * at all, because it had stopped depending on the ink a year of rulings might
 * change. That is the argument for the attribute, made in retrospect.
 */
function analysisMark(markup: string, kind: string): string {
  return withAttribute(markup, 'data-analysis', kind);
}

/**
 * Bind a mark drawn OUTSIDE a note's group back to that note.
 *
 * WHY ANY OF THIS IS OUTSIDE THE GROUP. The group carries
 * `pointer-events="none"` for N.71's reason, and the accidental is emitted
 * before it opens, so an accidental has never been a child of the note it
 * belongs to. Nothing needed the association until Dann's walk on `776c267`
 * found the selection squircle slicing through the accidental of the note it
 * was meant to enclose.
 *
 * A HANDLE RATHER THAN GEOMETRY, the lesson this file already learned twice:
 * the analysis layer is filtered by `data-analysis` and not by its ink, and
 * when that ink later changed from sage to lavender nothing downstream broke.
 * An accidental could be matched to its note by "same y, a little to the
 * left", and that would work until the first chord.
 */
function partOfEvent(markup: string, id: string): string {
  return withAttribute(markup, 'data-of-event', id);
}

/** What the walk along the notes carries from one to the next. */
interface NoteWalk {
  frame: StaffFrame;
  lay: SystemLayout;
  beams: Beams;
  carry: AccidentalCarry;
  turningAcc: Record<string, number>;
  /** The left edge of the first note's own accidental: a tie from the system before stops short of it. */
  openAccLeft?: number;
}

/** One sung note, where it stands. */
interface NoteAt extends Placed {
  pitch: Pitch;
  y: number;
  a: AnalyzedEvent | undefined;
}

export interface DrawnNotes {
  /** The words under the notes, placed once the lowest ink is known. */
  underlay: UnderlayEntry[];
  /** The x of every phonation break. */
  breaks: number[];
  openAccLeft?: number;
}

export function drawNotes(frame: StaffFrame, lay: SystemLayout, beams: Beams, melisma: MelismaRuns): DrawnNotes {
  const { parsed, analyzed, options, fifths, yFor, ink } = frame;
  const { placed } = lay;
  /**
   * Seeded with `incomingAccidentals` (N.102 increment 1b), which is NOT this
   * slice's first measure's own state: it is the closing state of the measure
   * before the slice, standing in for a bar this call never draws.
   *
   * Seeding it here rather than `prevMeasureAcc` is what makes the handoff
   * correct without a special case. The first pass through the measure-change
   * block below moves this into `prevMeasureAcc` and resets `measureAcc`, and
   * it does so under the SAME `curMeasure + 1` guard every later measure gets.
   * So a slice that opens on a tacet measure, whose first sung event lands in
   * rebased measure 1, drops the seed exactly as it should: the bar directly
   * before that event is the slice's own silent first bar, not the previous
   * system's last.
   */
  const carry = newAccidentalCarry(fifths, options.incomingAccidentals, (m) => keyInForce(parsed, m));
  const turningAcc: Record<string, number> = {};
  /**
   * N.102. The sung line's accidental state as it stood at the END of the
   * measure immediately before this one, which is what the courtesy
   * accidental across a barline is computed from.
   *
   * It holds only the (step, octave) keys that carried a STATED accidental in
   * that measure, because that is all `measureAcc` ever holds. A pitch the key
   * signature governed and nothing altered is absent, and absent is the right
   * answer: r121 is about a pitch that was altered, not about every pitch.
   *
   * It is carried only from the DIRECTLY preceding measure. A measure of rests
   * between two soundings clears it, because r121's "repeated in the next bar"
   * is not satisfied two bars later, and a tacet run clears it for the same
   * reason.
   */
  /* N.103 moved the two maps, the bar counter, and the barline step into
     `AccidentalCarry` and `carryIntoMeasure`, so `layoutColumns` walks the
     state exactly as this loop walks it and the spacer cannot disagree with the
     page about whether a courtesy draws. They are read off `carry` rather than
     destructured, because the barline step REPLACES `measureAcc` and a local
     binding would go stale at the first bar change. */

  const walk: NoteWalk = { frame, lay, beams, carry, turningAcc };
  // Collision-aware underlay (Dann's ruling, 2026-07-12): the text lines
  // are collected during the draw and placed below the lowest ink of the
  // system, never at a fixed offset that a down-stem beam can crash into.
  const underlay: UnderlayEntry[] = [];
  // Phonation breaks render as [#] ON THE IPA LINE (Dann's ruling,
  // 2026-07-12): the break is a diction event, so it lives with the
  // diction, at the junction between the pair of notes it clips; above
  // the staff it reads as a stray sharp. Square brackets command
  // attention wherever one occurs.
  const breaks: number[] = [];
  /* Midpoints between neighbours (N.55b, path A; Dann's ruling, 2026-08-13). They bound each event's hit target, so the
     targets tile the system without overlapping and a click can never resolve to the wrong note. */
  const midAfter = placed.map((p, i) => (p.x + (placed[i + 1]?.x ?? p.x + 40)) / 2);
  const midBefore = placed.map((p, i) => ((placed[i - 1]?.x ?? p.x - 40) + p.x) / 2);
  /* N.187. The grace notes: drawn before their principal (after it, for an after-grace), judged by the same carry
     in the order they are sung, and held to the next iteration (or the loop's end) for an after-grace, so the
     principal's own accidental has been judged first. */
  const graceMap = graceGroupsOf(parsed.graceNotes);
  const gm = graceMetricsFor(options);
  const graceDraw = graceDrawFor(frame, gm);
  const drawGraces = (list: typeof parsed.graceNotes & object, after: boolean, anchor: number, nx: number, ny: number): void => {
    const marks = list.map((g) => graceAccidentalDrawn(g, carry));
    const drawn = drawGrace(list, marks, after, anchor, { x: nx, y: ny }, graceDraw);
    frame.parts.push(...drawn.markup);
    ink.highest = Math.min(ink.highest, drawn.highest);
    ink.lowest = Math.max(ink.lowest, drawn.lowest);
  };
  let afterGrace: (() => void) | null = null;
  placed.forEach((p, i) => {
    const { ev, x: nx, newMeasure, meter, meterRoom, key, graceLeft, graceRight } = p;
    afterGrace?.();
    afterGrace = null;
    // N.102: the outgoing measure's state becomes the courtesy source, but only
    // for the measure that DIRECTLY follows it. A skipped index is a tacet run,
    // and nothing carries across one. The turning layer resets outright.
    carryIntoMeasure(carry, turningAcc, ev.measureIndex);
    // N.139: a measure that declares a meter pushes its barline left by the room `layoutColumns` reserved,
    // and the digits stand after the barline; N.192: so does a key signature, which stands before them.
    if (newMeasure) barAndChange(frame, lay, round2(nx - BARLINE_TO_COLUMN_PX - meterRoom), meter, key);
    const gg = ev.pitch ? graceMap.get(ev.id) : undefined;
    if (gg?.before.length) drawGraces(gg.before, false, nx - (graceLeft ?? 0), nx, yFor(ev.pitch!));
    if (gg?.after.length) afterGrace = () => drawGraces(gg.after, true, nx + (graceRight ?? 0), nx, yFor(ev.pitch!));

    if (ev.type === 'rest') {
      drawRest(frame, p, midBefore[i], midAfter[i]);
      return;
    }
    const pitch = ev.pitch;
    if (!pitch) return;
    const n: NoteAt = { ...p, pitch, y: yFor(pitch), a: analyzed.events[ev.id] };
    drawNote(walk, n, graceLeft !== undefined ? nx - graceLeft : midBefore[i], midAfter[i]);
    // Phonation break: collected for the IPA line, drawn after the loop.
    if (n.a?.phonationBreak) {
      breaks.push(midAfter[i]);
    }
    const words = underlayOf(frame, n, melisma);
    if (words) underlay.push(words);
  });
  (afterGrace as (() => void) | null)?.(); // N.187: the last note's after-grace, before the words' height is settled
  return { underlay, breaks, openAccLeft: walk.openAccLeft };
}

/** The page's own glyphs and strokes at grace size, for `drawGrace`. */
function graceDrawFor(frame: StaffFrame, gm: GraceMetrics): GraceDraw {
  const { parsed, smufl, ed, sp, yFor, staffTop, staffBottom, glyphAt, parensAt } = frame;
  return {
    m: gm,
    yFor,
    staffTop,
    staffBottom,
    glyph: (name: 'noteheadBlack' | GraceFlag, x: number, y: number, anchorLeft: boolean) => glyphAt(name, x, y, INK, anchorLeft, GRACE_SCALE),
    acc: (alter: number, x: number, y: number, drawn: AccidentalDrawn): string[] => {
      const name = ACCIDENTAL_SMUFL[alter];
      if (smufl && name) return drawn === 'parens' ? parensAt(alter, x, y, GRACE_SCALE) : [glyphAt(name, x, y, INK, true, GRACE_SCALE)];
      const g = smufl ? undefined : ACCIDENTAL_GLYPH[alter];
      return g ? [`<text x="${x}" y="${round2(y + 4 * GRACE_SCALE)}" font-size="${round2(15 * GRACE_SCALE)}" fill="${INK}">${drawn === 'parens' ? `(${g})` : g}</text>`] : [];
    },
    stemT: smufl ? round2(sp(ed!.stemThickness)) : 1.5,
    beamT: smufl ? round2(sp(ed!.beamThickness) * GRACE_SCALE) : 2.8,
    slurT: smufl ? round2(sp(ed!.slurMidpointThickness) * 0.5) : 1.2,
    font: !!smufl,
    slashDefault: isReadScan(parsed),
    round: round2,
    headHalfH: smufl ? sp((smufl.glyph('noteheadBlack').bBoxNE[1] - smufl.glyph('noteheadBlack').bBoxSW[1]) / 2) * GRACE_SCALE : 4.6 * GRACE_SCALE,
  };
}

/**
 * The rectangle that takes a tap on one note or rest, from `left` to `right`.
 *
 * A transparent target (N.55b, path A; Dann's ruling, 2026-08-13), because the inked notehead measures about 7 px across and SVG
 * hit-tests painted geometry only: measured in Chrome on the deployed build, a click 8 px off the glyph resolved to nothing at
 * all. It carries no paint, so it prints nothing, and it is emitted FIRST so every mark in its group draws over it. `ink` is
 * deliberately untouched: the rectangle is clipped to the page like any other element.
 *
 * `cursor: pointer` because a target that gives no sign it is a target is one a singer never presses (N.71).
 */
function hitRect(frame: StaffFrame, id: string, left: number, right: number): string {
  const { o, staffTop, staffBottom } = frame;
  // `loupe-ink.ts` reads this height back to find the stave, and a grace note's area has the same (`grace-draw.ts`).
  const hitTop = staffTop - 3.5 * o.lineGap;
  const hitBottom = staffBottom + 3.5 * o.lineGap;
  return `<rect data-hit="${escAttr(id)}" x="${round2(left)}" y="${round2(hitTop)}" width="${round2(right - left)}" height="${round2(hitBottom - hitTop)}" fill="transparent" pointer-events="all" cursor="pointer"/>`;
}

/**
 * N.92, THE CARETS clause 5: A REST IS A DURATION GLYPH LIKE THE OTHERS,
 * ruled by Dann 2026-09-17, so it takes the SAME hit rectangle the note
 * branch draws, midpoint to midpoint, wrapped in
 * the SAME kind of `pointer-events="none"` group the note branch opens,
 * for the same reason (N.71): the glyph is painted, so without it a
 * click landing on its own few px of ink would resolve to the glyph,
 * not to `closest('[data-hit]')`'s rectangle, and a rest would keep the
 * dead centre notes had before N.71 fixed it. The rectangle is emitted
 * FIRST, so the glyph paints over it, and `ink.highest` is left alone
 * here for the same reason it is left alone there: this rectangle is
 * clipped to the page like any other element rather than resizing the
 * crop around it.
 *
 * NOT `data-event-id`, DELIBERATELY: that attribute is also how
 * `Loupe.svelte`'s own ink-walk (`restOrNoteInk`) tells a rest's glyph
 * from a note's, `!el.closest('[data-event-id]')` being half of its own
 * test for a rest. Naming this group `data-event-id` would fail that
 * test for every rest the moment this ships, so the group here is
 * anonymous: `pointer-events="none"` is all a rest ever borrows from
 * the note branch's wrapper.
 *
 * THE CAUSE OF TWO DEFECTS AT ONCE. Without this, a rest could not be
 * tapped at all, although `entry.ts`'s own `positions` already counted
 * it as a place the cursor can stand; and the loupe's carets either
 * side of a rest had no edge to read, so they read as a bare gap
 * rather than as bracketing a glyph. One rectangle fixes both:
 * `Loupe.svelte`'s caret geometry already falls back to a neighbour's
 * edge when an entry has none, so once a rest has its own, nothing
 * there needed to change.
 */
function drawRest(frame: StaffFrame, { ev, x: nx }: Placed, hitLeft: number, hitRight: number): void {
  const { o, smufl, half, M, glyphAt, parts } = frame;
  parts.push('<g pointer-events="none">', hitRect(frame, ev.id, hitLeft, hitRight));
  if (smufl) {
    const rest = REST_SMUFL[ev.duration.base];
    const ry = rest === 'restWhole' ? o.staffMidY - o.lineGap : o.staffMidY;
    parts.push(glyphAt(rest, nx, ry, STAVE_INK));
  } else {
    parts.push(`<rect x="${nx - 5}" y="${o.staffMidY - 3}" width="10" height="6" rx="1.5" fill="${STAVE_INK}"/>`);
  }
  // A dotted rest prints its dot, in the third space whatever the rest (lane 195: it was left out, so a dotted quarter rest read as a quarter).
  for (const dx of restDotsAt(M, ev.duration).at) {
    const dotY = o.staffMidY - half;
    parts.push(smufl ? glyphAt('augmentationDot', nx + dx, dotY, STAVE_INK, true) : `<circle cx="${round2(nx + dx + M.dotW / 2)}" cy="${round2(dotY)}" r="${round2(M.dotW / 2)}" fill="${STAVE_INK}"/>`);
  }
  parts.push(`</g>`);
}

/** A sung note and every mark that belongs to it. */
function drawNote(walk: NoteWalk, n: NoteAt, hitLeft: number, hitRight: number): void {
  const { frame, beams } = walk;
  const { parts, ink } = frame;
  const { ev, x: nx, y } = n;
  ink.lowest = Math.max(ink.lowest, y + 6);
  ink.highest = Math.min(ink.highest, y - 6);
  parts.push(...ledgerLines(frame, ev.duration.base, nx, y, STAVE_INK));
  drawAccidental(walk, n);
  const dotsRight = drawDots(frame, n);

  // N.71 (Dann, 2026-08-16): the group is `pointer-events="none"` so that
  // NOTHING painted in it can intercept a click, and the hit rectangle below
  // takes them all back with its own explicit `all`. Presentation attributes
  // inherit, and a child's own value wins, so this is the whole fix.
  //
  // WHY IT WAS NEEDED. Path A gave the note a big transparent rectangle
  // because the inked notehead is about 7 px across. But the notehead is
  // still painted ON TOP of that rectangle and was still interactive, so a
  // click on the notehead hit the glyph, `closest('[data-hit]')` found
  // nothing, and the click died. Measured on the deploy: a hit map of one
  // rectangle showed a dead vertical stripe straight down the middle. The one
  // place a musician aims was the one place that did nothing, and it stood
  // that way from 2026-08-13 until Dann walked it.
  parts.push(`<g data-event-id="${escAttr(ev.id)}" pointer-events="none">`);
  parts.push(hitRect(frame, ev.id, hitLeft, hitRight));
  if (n.a) drawTurningUnit(walk, n, n.a, dotsRight);
  drawSungHead(frame, n);
  drawStem(frame, beams, n);
  // The red crossing squircle is drawn by the page from the selection ring's box (QUEUE row 34,
  // `apps/web/src/lib/score/crossing-ring.ts`), so the renderer no longer draws one of its own.
  parts.push(`</g>`);
}

/**
 * The ledger lines a head at `y` needs, centred on `x`.
 *
 * ONE HELPER, TWO CALLERS, and that is the whole point. N.107, ruled by
 * Dann 2026-09-02: a turning head outside the stave had no ledger lines
 * at all, and in his words, "Without ledger lines, the noteheads are
 * meaningless." A head floating in blank air above the stave states no
 * pitch; the reader counts lines, and there was nothing to count. The fix
 * is not a second copy of this arithmetic in the turning block. Two copies
 * of "which stave positions does a head at `y` cross" are two answers
 * waiting to disagree the first time anything here is touched, so the sung
 * line and the turning layer call the same function or neither does.
 *
 * SPANNING THE SAME `ledgerHalf` AS THE SUNG HEAD, which the ruling names: `base`
 * is the sung note's, for both callers. In primitive
 * mode that is 11 px whatever the note; in SMuFL mode the turning head is
 * always `noteheadBlack`, so it differs from the sung head's extension
 * only under a half, whole or breve, where the turning ledger is a hair
 * wider than the head it carries. See the memo's NOT ESTABLISHED section.
 *
 * The lines are returned rather than pushed: the turning caller has to
 * stamp each one with `data-analysis` before it goes on the page, and a
 * helper that wrote straight to `parts` could not be filtered.
 */
function ledgerLines(frame: StaffFrame, base: NoteBase, x: number, headY: number, colour: string): string[] {
  const { o, smufl, ed, sp, M } = frame;
  const ledgerHalf = M.ledgerHalf(base);
  const ledgerT = smufl ? round2(sp(ed!.legerLineThickness)) : 1;
  const out: string[] = [];
  const line = (ly: number): string =>
    `<line x1="${round2(x - ledgerHalf)}" y1="${ly}" x2="${round2(x + ledgerHalf)}" y2="${ly}" stroke="${colour}" stroke-width="${ledgerT}"/>`;
  for (let ly = o.staffMidY - 3 * o.lineGap; ly >= headY - 1; ly -= o.lineGap) out.push(line(ly));
  for (let ly = o.staffMidY + 3 * o.lineGap; ly <= headY + 1; ly += o.lineGap) out.push(line(ly));
  return out;
}

/**
 * Accidental, if the note's alter differs from what's in effect.
 * Measure-opening notes nudge the accidental right so it clears the
 * barline at nx - 18 (Kimi's collision rule, 2026-07-12).
 *
 * WHAT DRAWS IS DECIDED IN `accidentalDrawn` (A7, N.190): the rule
 * (`advanceAccidentalState`, N.102), what a MusicXML score prints, and the
 * singer's brackets, in one call that `columnInk` and `doubleAccidentalsDrawn`
 * also make, so the width, the count, and the page cannot disagree. Everything
 * below decides only what the mark LOOKS like.
 */
function drawAccidental(walk: NoteWalk, { ev, pitch, x: nx, y, newMeasure }: NoteAt): void {
  const { frame, carry } = walk;
  const { smufl, M, glyphAt, parensAt, parts } = frame;
  const headHalfW = M.headHalfW(ev.duration.base);
  const opens = ev === walk.lay.placed[0].ev;
  const drawnAs = accidentalDrawn({ pitch, accidentalDisplay: ev.accidentalDisplay, tied: ev.tied }, carry.fifths, carry.measureAcc, carry.prevMeasureAcc, ev.measureIndex === carry.firstMeasure); // Tied-over notes
  if (drawnAs === 'bare') {
    /* The width is `inkMetrics`'s in both modes since N.103, so the spacer's
       left extent and this placement are the same number. Primitive mode's
       `nx - 20` is now that arithmetic rather than a literal, and lands on
       the same pixel it always did. */
    const accW = M.accidentalW(pitch.alter);
    const gx = Math.max(nx - headHalfW - ACC_GAP_PX - accW, newMeasure ? (smufl ? nx - 16 : nx - 13) : -Infinity);
    if (opens) walk.openAccLeft = gx;
    if (smufl) {
      const name = ACCIDENTAL_SMUFL[pitch.alter];
      if (name) parts.push(partOfEvent(glyphAt(name, gx, y, INK, true), ev.id));
    } else {
      const g = ACCIDENTAL_GLYPH[pitch.alter] ?? '';
      if (g)
        parts.push(
          partOfEvent(
            `<text x="${round2(gx)}" y="${y + 4}" font-size="15" fill="${INK}">${g}</text>`,
            ev.id,
          ),
        );
    }
  } else if (drawnAs === 'parens') {
    /* ── A PARENTHESIZED ACCIDENTAL IS ONE GLYPH (A7; Dann 2026-10-19 15:28) ──
       The rule's courtesy (N.102; Gould v7 rule 121), a sign the score prints in
       parentheses, and the singer's bracket all draw the face's own
       `accidental*Parens` glyph (`PreparedSmuflFont.parens`), hung from the RIGHT:
       its right edge lands where a bare sign's would, so the sign keeps the
       position a required one takes and the brackets grow leftward. A face with
       none (Leland) draws the two registry parentheses and the sign, abutting,
       as one unit of the same width. At a bar's opening it moves right off the
       `nx - 16` floor at once, as a required sign does; Gould v7 rule 124:
       accidentals sit "always entirely to the right of a barline".

       INK, NOT A CONFIDENCE MARK: `${INK}`, as every required accidental. The
       turning layer keeps its own state and draws no courtesy (N.106). */
    const name = ACCIDENTAL_SMUFL[pitch.alter];
    if (smufl && name) {
      const w = M.parensW(pitch.alter);
      const gx = Math.max(nx - headHalfW - ACC_GAP_PX - w, newMeasure ? nx - 16 : -Infinity);
      if (opens) walk.openAccLeft = gx;
      for (const part of parensAt(pitch.alter, gx, y)) parts.push(partOfEvent(part, ev.id));
    } else if (!smufl) {
      // Primitive mode has no font to measure, so it brackets with the
      // ordinary parentheses it already draws text with.
      const g = ACCIDENTAL_GLYPH[pitch.alter] ?? '';
      if (g)
        parts.push(
          partOfEvent(
            `<text x="${newMeasure ? nx - 16 : nx - 25}" y="${y + 4}" font-size="15" fill="${INK}">(${g})</text>`,
            ev.id,
          ),
        );
    }
  }
}

/**
 * Augmentation dots. Returns the last dot's right ink edge as an offset from the note's x, or `-Infinity` where there is no dot:
 * the turning unit clears a dotted note's dots rather than its head (N.106).
 *
 * Added 2026-08-28 on Dann's question: he could assign a dotted quarter
 * and the arithmetic counted it, but nothing drew it. The correction half
 * was complete — the dot cell reaches the stored diff, `durationFraction`
 * gives a dot its 1.5x, and the measure tag counts it — and this file drew
 * no dot at all.
 *
 * PLACEMENT IS GOULD'S, and the project already holds it: **r111, p.54**
 * (`memo-gould-dimensional-priors_r1_2026-08-24.md`) — a duration dot sits
 * about half a stave-space clear of the notehead, CENTRED IN A
 * STAVE-SPACE, so a note sitting on a line takes the space ABOVE. That
 * memo also flags r111's own hazard (its §4): half a space is inside the
 * fill-in danger band, where a dot risks fusing into the notehead's ink at
 * small sizes. The clearance is kept as Gould gives it and the caution is
 * recorded here rather than silently widened.
 *
 * SIZE IS THE FONT'S, not a number of ours: the `augmentationDot` glyph
 * was already in the registry (`smufl-metadata.ts`), so it is drawn and
 * measured like every other glyph on the stave.
 *
 * THE SECOND DOT'S SPACING IS **NOT ESTABLISHED**. The priors memo covers
 * one dot and says nothing about the gap between two, and the source is
 * off this machine. Engraving convention is that a double dot repeats the
 * same clearance, and that is what this does — marked so it can be checked
 * if the book is ever photographed.
 *
 * AND IT CLEARS THE LEDGER LINES. A dot centred in a space can never land
 * ON a ledger line, but outside the stave it would sit between two of
 * them, so it is pushed past their extent rather than nested inside.
 *
 * `data-of-event` FOR THE SAME REASON THE ACCIDENTAL CARRIES IT: this is
 * drawn outside the note's group, and the selection squircle unions by
 * that handle.
 */
function drawDots(frame: StaffFrame, { ev, x: nx, y }: NoteAt): number {
  const { o, smufl, M, glyphAt, parts } = frame;
  const dotCount = ev.type === 'note' ? (ev.duration.dots ?? 0) : 0;
  if (dotCount === 0) return -Infinity;
  /* Placement and extent from one function since N.103, so the dot the
     spacer allows for is the dot this loop draws. */
  const geo = dotGeometry(M, ev.duration.base, dotCount, y, o.staffMidY);
  const dotY = geo.y;
  const clear = M.dotClear;
  const dotX = nx + geo.first;
  const dotW = M.dotW;
  for (let d = 0; d < dotCount; d++) {
    const dx = dotX + d * (dotW + clear);
    parts.push(
      partOfEvent(
        smufl
          ? glyphAt('augmentationDot', dx, dotY, INK, true)
          : `<circle cx="${round2(dx + dotW / 2)}" cy="${round2(dotY)}" r="${round2(dotW / 2)}" fill="${INK}"/>`,
        ev.id,
      ),
    );
  }
  return geo.right;
}

/**
 * The turning pitch: a stemless notehead in the lavender ink, with its own accidental state
 * (standard per-measure carry, independent of the sung line). It draws NO
 * courtesy accidental across a barline: N.102 is the sung line only, this
 * desk's default and Dann's to wave off.
 *
 * THE TURNING UNIT KEEPS TO THE RIGHT OF THE SUNG UNIT.
 * N.106, ruled by Dann at the page on 2026-09-02, and the principle is
 * his, in his words: a sung note's accidental, notehead, and
 * augmentation dots are ONE SEMANTIC UNIT (his term, a "TRIGLYPH"),
 * the turning note's accidental and head are another (a "BIGLYPH"),
 * and NO MARK FROM ONE UNIT MAY SIT INSIDE THE OTHER.
 *
 * GOULD 103'S RISING DIAGONAL IS RETIRED FOR THIS LAYER, on Dann's
 * ruling of 2026-09-02. r103 spaces the two notes of a second inside
 * ONE voice's chord, where the pair is read as a single shape; here
 * the two marks belong to different voices and different alphabets,
 * and the diagonal sent a lower turning note LEFT, through the sung
 * note's own accidental and across the place a singer reads the sung
 * pitch from. That was the rule this file carried from 2026-07-12
 * until today. Nothing below chooses a side any more.
 *
 * THE RULE. At a third or more the turning head aligns with the sung
 * head (`tx = nx`) and its accidental sits to its left, as today. At a
 * unison or a second the WHOLE turning unit is displaced RIGHT, never
 * left: the unit's left ink edge, which is its accidental's left edge
 * when it has one and its head's left edge otherwise, sits at the
 * sung unit's right ink edge + 1.6 + `TURNING_CLEARANCE_SP` x lineGap.
 * The turning
 * accidental is then drawn immediately left of the turning head INSIDE
 * the unit, at the same head-to-accidental clearance the sung line
 * uses. Nothing in the sung unit moves: system alignment was never the
 * melody's to give up, and an offset is a collision device, never a
 * timing statement.
 *
 * THE INTERVAL IS COUNTED IN STAVE STEPS, not in pixels, and that is a
 * correction. Dann's ruling names `gap > o.lineGap` for "a third or
 * more", which is the predicate this file already carried. But a
 * stave STEP is half a stave space, so a third measures exactly one
 * `lineGap` and `gap <= o.lineGap` swept thirds in with the seconds.
 * The old rule therefore displaced a third too, and no fixture ever
 * held one to catch it. `steps` states the interval the ruling names,
 * and the boundary Dann called for, a third aligns, is a test.
 *
 * THE SUNG UNIT'S RIGHT EDGE is the rightmost ink the triglyph owns:
 * the notehead, the augmentation dots where there are any (computed
 * above, ahead of this block, for exactly this reason), and an UP-stem,
 * which stands on the right of the head. A down-stem is on the left and
 * a whole note has none. A FLAG IS NOT COUNTED: it flies from the stem
 * tip, a stave and more from the turning unit's own height, so it can
 * never be ink the biglyph sits inside.
 */
function drawTurningUnit(walk: NoteWalk, { ev, pitch, x: nx, y, newMeasure }: NoteAt, a: AnalyzedEvent, dotsRight: number): void {
  const { frame, carry, turningAcc, beams } = walk;
  const { o, smufl, sp, M, yFor, glyphAt, parts, ink } = frame;
  const tp = a.turningPitch;
  const ty = yFor(tp);
  const tHeadW = M.turningHeadW;
  const accName = smufl ? ACCIDENTAL_SMUFL[tp.alter] : undefined;
  const accChar = smufl ? '' : ACCIDENTAL_GLYPH[tp.alter] ?? '';
  const tAccW = turningAccidentalW(M, tp, carry.fifths, turningAcc);
  const tAccGap = tAccW > 0 ? ACC_GAP_PX : 0; // the sung line's head-to-accidental clearance

  /* THE INTERVAL AND THE PLACEMENT ARE BOTH SHARED SINCE N.103. `staveSteps`
     counts the interval directly instead of dividing pixels by the
     half-space, and `turningUnitAt` seats the displaced unit. `columnInk`
     calls the same two, so the spacer cannot think a unit is aligned that
     this loop displaces. */
  let tx: number;
  if (staveSteps(tp, pitch) > 1) {
    tx = nx; // a third or more: aligned, and the accidental hangs to its left
  } else {
    const sungRight = sungRightEdge(M, ev.duration.base, stemUpFor(frame, beams, ev, y), dotsRight);
    tx = nx + turningUnitAt(M, sungRight, tAccW).tx;
  }

  /* THE TURNING HEAD COUNTS ITS OWN LEDGER LINES, N.107, and they are
     centred on `tx`, not on `nx`. That distinction is the whole reason
     this call sits AFTER the placement above rather than beside the sung
     line's: a displaced unit's head is a unit's width right of the sung
     head, and ledgers drawn under `nx` would sit under the sung note and
     say the wrong pitch about the turning one.

     THEY ARE ANALYSIS MARKS. A ledger line is engraving ink everywhere
     else in this file, but these belong to the lavender layer and vanish
     with it, so they carry `data-analysis` like the head they serve and
     the loupe's filter drops them with the rest (N.71's argument for the
     handle, made again). */
  for (const l of ledgerLines(frame, ev.duration.base, tx, ty, TURNING_COLOUR)) {
    parts.push(placeholderMark(a.placeholder, analysisMark(l, 'turning-ledger'), 'tag'));
  }

  if (tAccW > 0) {
    // The measure-opening floor still holds the mark off the barline at
    // `nx - 18`. It can only bind in the ALIGNED case; a displaced unit is
    // far right of it, so the `Math.max` is a no-op there.
    const gx = Math.max(tx - tHeadW / 2 - tAccGap - tAccW, newMeasure ? (smufl ? nx - 16 : nx - 13) : -Infinity);
    if (smufl) {
      parts.push(placeholderMark(a.placeholder, analysisMark(glyphAt(accName!, gx, ty, TURNING_COLOUR, true), 'turning-accidental'), 'tag'));
    } else {
      parts.push(placeholderMark(a.placeholder, `<text data-analysis="turning-accidental" x="${round2(gx)}" y="${ty + 4}" font-size="14" fill="${TURNING_COLOUR}">${accChar}</text>`, 'tag'));
    }
  }
  if (smufl) {
    parts.push(placeholderMark(a.placeholder, analysisMark(glyphAt('noteheadBlack', tx, ty, TURNING_COLOUR, false, TURNING_HEAD_SCALE), 'turning-notehead'), { cx: tx, cy: ty, d: sp(smufl.glyph('noteheadHalf').bBoxNE[1] - smufl.glyph('noteheadHalf').bBoxSW[1]) * TURNING_HEAD_SCALE, space: o.lineGap }));
  } else {
    parts.push(placeholderMark(a.placeholder, `<ellipse data-analysis="turning-notehead" cx="${round2(tx)}" cy="${ty}" rx="${round2(6 * TURNING_HEAD_SCALE)}" ry="${round2(4.4 * TURNING_HEAD_SCALE)}" fill="${TURNING_COLOUR}" transform="rotate(-18 ${round2(tx)} ${ty})"/>`, { cx: tx, cy: ty, d: rotatedEllipseHeight(6 * TURNING_HEAD_SCALE, 4.4 * TURNING_HEAD_SCALE, 18), space: o.lineGap }));
  }
  ink.lowest = Math.max(ink.lowest, ty + 6);
  ink.highest = Math.min(ink.highest, ty - 6);
}

/** Sung notehead: open for half and longer, filled otherwise. */
function drawSungHead(frame: StaffFrame, { ev, x: nx, y }: NoteAt): void {
  const { smufl, glyphAt, parts } = frame;
  const openHead = ev.duration.base === 'half' || ev.duration.base === 'whole' || ev.duration.base === 'breve';
  if (smufl) {
    parts.push(glyphAt(headNameOf(ev.duration.base), nx, y, INK));
  } else {
    parts.push(openHead
      ? `<ellipse cx="${nx}" cy="${y}" rx="6.2" ry="4.6" fill="none" stroke="${INK}" stroke-width="1.6" transform="rotate(-18 ${nx} ${y})"/>`
      : `<ellipse cx="${nx}" cy="${y}" rx="6.2" ry="4.6" fill="${INK}" transform="rotate(-18 ${nx} ${y})"/>`);
  }
}

/**
 * Stem direction, in precedence order. SEMANTICS FIRST, and the order
 * is the rule, not a convenience (Dann's ruling, 2026-08-05):
 *   1. where a turning pitch shares the stave, the melody's stem MUST
 *      state its timbre — open = down, close = up (`AnalyzedEvent.timbre`).
 *      A beam may never override it. Adjacent notes of opposing timbre
 *      therefore cannot share a beam, which is why the beam pass keys
 *      its groups on timbre and the odd note out takes a flag.
 *   2. no acoustic data, but beamed: the group's direction, settled
 *      positionally at flush. Without it the stem would attach to the
 *      wrong side of the notehead.
 *   3. no acoustic data, unbeamed: Gould's positional default (r84).
 *      Above the middle line takes a down-stem, below takes an up-stem,
 *      on the line takes a down-stem by r85's no-clear-case convention.
 * 1 and 3 never both apply: `a` exists only where a profile does, so
 * Gould's positional rule is active only when no voice data constrains
 * the melody. The stem itself is no longer gated on `a`: an unmeasured
 * page still gets stems, and a stemless notehead stays reserved for a
 * turning pitch. Whole notes and breves excepted.
 */
function drawStem(frame: StaffFrame, beams: Beams, { ev, x: nx, y }: NoteAt): void {
  if (!hasStem(ev.duration.base)) return;
  const { smufl, sp, M, stemLen, beamT, glyphAt, parts, ink } = frame;
  const { stemT } = M;
  const beamed = beams.stems.get(ev.id);
  const stemUp = stemUpFor(frame, beams, ev, y);
  // Stem contact y: from the notehead's anchor in SMuFL mode.
  const anchors = smufl ? smufl.glyph(headNameOf(ev.duration.base)).anchors : undefined;
  const contactY = smufl
    ? y - sp((stemUp ? anchors?.stemUpSE?.[1] : anchors?.stemDownNW?.[1]) ?? 0)
    : stemUp ? y - 1 : y + 1;
  if (beamed) {
    // The stem meets the beam; the beam replaces flags.
    parts.push(`<line x1="${round2(beamed.sx)}" y1="${round2(contactY)}" x2="${round2(beamed.sx)}" y2="${round2(beamed.tipY)}" stroke="${INK}" stroke-width="${stemT}"/>`);
    ink.lowest = Math.max(ink.lowest, beamed.tipY + beamT / 2);
    ink.highest = Math.min(ink.highest, beamed.tipY - beamT / 2);
  } else {
    const sx = nx + (stemUp ? M.stemHalfUp : M.stemHalfDown);
    const sy2 = stemUp ? y - stemLen : y + stemLen;
    ink.lowest = Math.max(ink.lowest, sy2);
    ink.highest = Math.min(ink.highest, sy2);
    parts.push(`<line x1="${round2(sx)}" y1="${round2(contactY)}" x2="${round2(sx)}" y2="${sy2}" stroke="${INK}" stroke-width="${stemT}"/>`);
    // Flags for unbeamed short notes.
    const flags = flagCount(ev.duration.base);
    if (flags > 0) {
      if (smufl) {
        const fg = FLAG_SMUFL[Math.min(flags, 3)];
        parts.push(glyphAt(stemUp ? fg[0] : fg[1], sx - stemT / 2, sy2, INK, true));
      } else {
        for (let f = 0; f < flags; f++) {
          const fy = sy2 + f * 6 * (stemUp ? 1 : -1);
          parts.push(`<path d="M${sx} ${fy} q8 3 7 12" fill="none" stroke="${INK}" stroke-width="1.4"/>`);
        }
      }
    }
  }
}

/** The words one note carries, or null where it carries none. */
function underlayOf(frame: StaffFrame, { ev, x: nx, a }: NoteAt, melisma: MelismaRuns): UnderlayEntry | null {
  const { options, M } = frame;
  // Dual underlay, collected now and placed after the loop, once the
  // lowest ink is known (baseline repositioning, Dann's fix).
  const syl = ev.syllable;
  // `syl.text` is the primary (verse-1 lens) syllable text (§A.35); never
  // read `syl.verses` here, that array is real sung text for OTHER verses
  // (§A.86), not a display convenience, and must not be shown as if it
  // were this note's IPA. `options.ipaPreview` carries the full syllable
  // IPA. IT IS WIRED: `MarkupPane.svelte` (`ipaPreview`) passes it into
  // `paginateScore` from `buildUnderlayResolvers(...).ipa` (N.5, 5 August).
  // This comment claimed otherwise until N.10 corrected it on 8 August;
  // demo and test callers still pass the fixture's placeholder strings.
  // The `a?.vowel` fallback is a degrade path only, for when no full-IPA
  // resolver ran at all; it is a single acoustic vowel, not the real
  // syllable transcription, so it reads as sparser wherever it is taken.
  // N.55b R6: the pairing's Cyrillic outranks the score's. See
  // `cyrPreview` above for why a paired score may have no other source.
  // N.113: a note the singer marked as a melisma continuation draws
  // NOTHING on either line, and this file says so itself rather than
  // trusting the caller to have blanked it. The sound is sustained, not
  // re-articulated, so there is no syllable and no onset to transcribe.
  const marked = options.melismaPreview?.has(ev.id) === true;
  const cyr = marked ? '' : wordUnder(ev, options);
  const { ipa, brk } = splitBreak(marked ? '' : (options.ipaPreview?.[ev.id] ?? a?.vowel ?? ''));
  // N.10b. Withheld ONLY where nothing supplied ink, so the mark can never
  // displace a transcription, not even the degraded single-vowel one. A
  // melisma continuation carries no Cyrillic and is not withheld: it is
  // correctly silent, which is the distinction the mark exists to draw.
  const withheld = !ipa && !brk && !!cyr && options.withheldIpa?.has(ev.id) === true;
  if (!cyr && !ipa && !brk) return null;
  const isMelisma = melisma.endX.has(ev.id);
  return {
    x: isMelisma ? round2(nx - M.headHalfW(ev.duration.base)) : nx,
    cyr,
    ipa, brk,
    withheld,
    align: isMelisma ? 'start' : 'middle',
    /* N.113b item 3: THE WORD DIVISION FOLLOWS THE WORDS. `cyr` two lines
       up takes the singer's pairing over the file's syllable, so the word
       position has to take the same override or the hyphen and extender
       loops reason about a different word than the one on the page. */
    sylType: options.sylTypePreview?.[ev.id] ?? syl?.type,
    evId: ev.id,
  };
}
