/**
 * The note markings and fermatas MELODY draws as the file printed them (N.188):
 * accents, tenuti, staccati and their kin, breath marks, caesuras, and
 * fermatas on a note or a rest.
 *
 * A MARKING IS NOTATION, NOT A CONTROL (`CONTRACT.md` §8). It prints with the
 * page and shows in the loupe because the one renderer draws it. It takes no
 * pointer: every mark is `pointer-events="none"`, so a click still reaches the
 * note's hit rectangle under it.
 *
 * WHICH KINDS ARE DRAWN is `printed-marks.ts`'s one list: every kind on a
 * MusicXML or MNX file, and on a score read from a scan only the kinds whose
 * measured accuracy has earned it.
 *
 * THE WORDS NEVER MOVE LOWER (brief item 6). A mark sits at the notehead on the
 * side away from the stem only when that keeps its bottom at or above the
 * stave's bottom line; otherwise it goes above the stave. Either way it is ink,
 * so it widens the system's ink bounds; at the notehead it cannot lower the
 * underlay, and above the stave it can only raise the top of the viewBox.
 *
 * SOURCES, as the project's Gould extraction (`gould-vocal-engraving-rules_v7`,
 * SNIPPET ONLY, read by the desk as search results) words them: rule 74, an
 * articulation at the notehead or above the stave, moving above whenever it
 * would push the text lower; rule 70, a mark and a slur meeting at a note leave
 * the mark between the notehead and the slur. Every number below that carries no
 * rule is JUDGEMENT, marked so.
 */
import { round2 } from './round2';
import { INK } from './ink';
import type { Articulation, ParsedScore, Pitch, VocalLineEvent } from './types';
import type { PreparedSmuflFont, RequiredGlyphName, SmuflGlyphMetrics } from './smufl-metadata';
import { primitiveMark } from './primitive-marks';
import { drawsOnEvent } from './printed-marks';

/** JUDGEMENT. Clear air between a notehead's edge and the first mark beside it, in stave spaces. */
const MARK_HEAD_GAP_SP = 0.3;
/** JUDGEMENT. Clear air between two marks stacked on one note. */
const MARK_STACK_GAP_SP = 0.25;
/** JUDGEMENT. Clear air between a mark above the stave and the stave, a stem tip, or a head. */
const MARK_ABOVE_STAVE_GAP_SP = 0.5;
/** JUDGEMENT. The same for a fermata. */
const FERMATA_GAP_SP = 0.5;
/** JUDGEMENT. A breath mark or caesura stands this far past its note's right edge. */
const BREATH_AFTER_SP = 0.75;
/** JUDGEMENT. A breath mark or caesura's ink bottom stands this far above the top staff line. */
const BREATH_ABOVE_STAFF_SP = 0.5;
/** Float guard on the space-centre snap and the stave-bottom test, in stave spaces. */
const SNAP_TOL_SP = 0.05;

/**
 * The marks that sit IN A SPACE, never on a line, when they stand beside a
 * notehead. DESK DEFAULT, engravers' convention; not read in Gould this session.
 */
const IN_SPACE: ReadonlySet<Articulation> = new Set<Articulation>(['staccato', 'staccatissimo', 'tenuto']);

/**
 * TWO MARKS ON ONE NOTE (ruled by Dann 2026-12-07, "we follow Gould, we follow Finale, we follow legibility", `OPEN.md`). Sources are the desk's page notes on *Behind Bars*
 * pp. 117 to 122 (`gould-pp108-122-slurs-and-articulation_r1_2026-10-19.md`), a
 * session paraphrase and not the extraction.
 *
 * THE ORDER, nearest the head first. Item 16 (p. 121): "The smallest signs go
 * closest to the notehead." The sort is stable within a rank. It applies to the
 * print's marks and the singer's alike: a file's order of `<articulations>`
 * children is not an engraving instruction.
 */
const RANK: Partial<Record<Articulation, number>> = {
  staccato: 0,
  staccatissimo: 0,
  tenuto: 1,
  stress: 2,
  unstress: 2,
  accent: 3,
  'strong-accent': 4,
};

/**
 * The marks that centre in a space WHERE THEY LAND ON THE STAVE. Items 13 and
 * 14 (pp. 119 and 120): "tenuto lines and staccato dots centred in a space"; "A
 * stave-line never obscures a mark ... > is clearest centred in a space. A
 * second mark takes the next stave-space out; never two marks in one space."
 * The accent joins the three `IN_SPACE` kinds here; off the stave it keeps its
 * unsnapped place.
 */
const CENTRES_ON_STAVE: ReadonlySet<Articulation> = new Set<Articulation>(['staccato', 'staccatissimo', 'tenuto', 'accent']);

/**
 * The clear air between a mark and the next mark out, by pair (nearer, further),
 * in stave spaces. SOURCED to Finale Maestro's combined glyphs, measured by Fable
 * from `FinaleMaestro.otf` (`review-fable-combined-marks-critique_r1_2026-12-07.md`,
 * "The glyphs"): the gap between the parts of `articAccentStaccatoAbove` (0.124),
 * `articTenutoStaccatoAbove` (0.312), and `articTenutoAccentAbove` (0.208). The
 * table is Maestro's and is applied under all three fonts (`notation-fonts.ts`);
 * under Bravura and Leland it is JUDGEMENT. Every other pair keeps
 * `MARK_STACK_GAP_SP`, JUDGEMENT.
 */
function pairGapSp(nearer: Articulation, further: Articulation): number {
  const dot = nearer === 'staccato' || nearer === 'staccatissimo';
  if (dot && further === 'accent') return 0.124;
  if (dot && further === 'tenuto') return 0.312;
  if (nearer === 'tenuto' && further === 'accent') return 0.208;
  return MARK_STACK_GAP_SP;
}

/** One mark to lay: the kind whose glyph and rules it takes, and the kind it is tagged with. */
interface Beside { art: Articulation; tag: string }

/**
 * The marks beside a head, in the order they are laid, nearest first. A
 * printed detached-legato is laid as its two parts, a staccato then a tenuto,
 * each tagged `detached-legato`; a part the note also carries as a plain,
 * drawn mark is not drawn twice, and that one glyph keeps the plain kind.
 */
export function besideOrder(drawn: readonly Articulation[]): Beside[] {
  const out: Beside[] = [];
  for (const a of drawn) {
    if (a === 'detached-legato') {
      if (!drawn.includes('staccato')) out.push({ art: 'staccato', tag: 'detached-legato' });
      if (!drawn.includes('tenuto')) out.push({ art: 'tenuto', tag: 'detached-legato' });
    } else out.push({ art: a, tag: a });
  }
  return out.sort((x, y) => (RANK[x.art] ?? 2) - (RANK[y.art] ?? 2));
}

/** The Above and Below glyph of each articulation that has a pair. */
const PAIRS: Partial<Record<Articulation, readonly [RequiredGlyphName, RequiredGlyphName]>> = {
  accent: ['articAccentAbove', 'articAccentBelow'],
  'strong-accent': ['articMarcatoAbove', 'articMarcatoBelow'],
  staccato: ['articStaccatoAbove', 'articStaccatoBelow'],
  tenuto: ['articTenutoAbove', 'articTenutoBelow'],
  'detached-legato': ['articTenutoStaccatoAbove', 'articTenutoStaccatoBelow'],
  staccatissimo: ['articStaccatissimoAbove', 'articStaccatissimoBelow'],
  stress: ['articStressAbove', 'articStressBelow'],
  unstress: ['articUnstressAbove', 'articUnstressBelow'],
};

/** A breath mark and a caesura stand after their note and have one glyph each. */
const AFTER_NOTE: Partial<Record<Articulation, RequiredGlyphName>> = {
  'breath-mark': 'breathMarkComma',
  caesura: 'caesura',
};

interface MarkingsContext {
  parsed: ParsedScore;
  /** The notation font. Without one, `primitive-marks.ts` gives every mark a plain shape. */
  font: PreparedSmuflFont | undefined;
  fontFamily: string;
  /** The glyph size in px (`smuflFontSizePx`). */
  glyphSize: number;
  lineGap: number;
  staffMidY: number;
  placed: ReadonlyArray<{ ev: VocalLineEvent; x: number }>;
  yFor: (p: Pitch) => number;
  /** The notehead's extent at `y`: its top and bottom edges, and half its width. */
  headOf: (ev: VocalLineEvent, y: number) => { top: number; bottom: number; halfW: number };
  /** The stem's direction, and the y of its tip (beam tip when beamed); `tipY` is null on a stemless note. */
  stemOf: (ev: VocalLineEvent, y: number) => { up: boolean; tipY: number | null };
}

export interface MarkingsResult {
  parts: string[];
  /** Per event id, the highest (smallest y) ink of a mark standing over or beside its note. */
  top: Map<string, number>;
  /** Per event id, the lowest (largest y) ink of a mark standing under or beside its note. */
  bottom: Map<string, number>;
  /** The lowest and highest ink of every mark drawn; `-Infinity` and `Infinity` when none. */
  lowest: number;
  highest: number;
}

/** One mark where it is laid. */
interface Laid { name: RequiredGlyphName; kind: string; x: number; y: number; top: number; bottom: number }

/** How a mark is measured, laid, and written, in the notation font or in the plain shapes that stand in for it. */
function markPen(c: MarkingsContext) {
  const sp = (v: number): number => v * c.lineGap;
  const staffTop = c.staffMidY - 2 * c.lineGap;
  const staffBottom = c.staffMidY + 2 * c.lineGap;
  const tol = sp(SNAP_TOL_SP);

  const metricsOf = (name: RequiredGlyphName): Pick<SmuflGlyphMetrics, 'bBoxNE' | 'bBoxSW' | 'widthSp'> => c.font?.glyph(name) ?? primitiveMark(name);

  const markup = (l: Laid): string => {
    if (c.font) return `<text data-marking="${l.kind}" x="${l.x}" y="${l.y}" font-size="${c.glyphSize}px" font-family="${c.fontFamily}" fill="${INK}" pointer-events="none">${c.font.glyph(l.name).char}</text>`;
    return `<g data-marking="${l.kind}" transform="translate(${l.x} ${l.y}) scale(${c.lineGap})" color="${INK}" pointer-events="none">${primitiveMark(l.name).markup}</g>`;
  };

  /**
   * One glyph, centred on `cx`, with its INK edge at `edge` and growing away
   * from it in `dir`. A glyph that sits in a space is first moved outward to the
   * nearest space centre, so it never lands on a line.
   */
  const lay = (name: RequiredGlyphName, kind: string, cx: number, edge: number, dir: 'up' | 'down', inSpace: boolean): Laid => {
    const g = metricsOf(name);
    const inkH = sp(g.bBoxNE[1] - g.bBoxSW[1]);
    let bottom = dir === 'up' ? edge : edge + inkH;
    if (inSpace) {
      const centre = bottom - inkH / 2;
      const k = dir === 'up'
        ? Math.floor((centre + tol - c.staffMidY) / c.lineGap - 0.5)
        : Math.ceil((centre - tol - c.staffMidY) / c.lineGap - 0.5);
      bottom = c.staffMidY + (k + 0.5) * c.lineGap + inkH / 2;
    }
    const top = bottom - inkH;
    const baseline = bottom + sp(g.bBoxSW[1]);
    const x = cx - sp((g.bBoxSW[0] + g.bBoxNE[0]) / 2);
    return { name, kind, x: round2(x), y: round2(baseline), top, bottom };
  };

  /** The band from the top line's ink to the bottom line's ink. */
  const lineHalf = (c.font ? sp(c.font.engravingDefaults.staffLineThickness) : 1) / 2;
  const onStave = (l: { top: number; bottom: number }): boolean => l.bottom > staffTop - lineHalf && l.top < staffBottom + lineHalf;

  /** A laid mark moved outward (in `dir`) by `dy` px. */
  const shift = (l: Laid, dy: number): Laid => {
    if (dy === 0) return l;
    return { ...l, y: round2(l.y + dy), top: l.top + dy, bottom: l.bottom + dy };
  };

  /**
   * The space centre a mark's ink centres on: the nearest one outward from
   * where it was laid, as `lay` snaps, never inward; then further out while a
   * mark already laid stands in that space, so two marks never share one.
   */
  const toSpace = (l: Laid, dir: 'up' | 'down', laid: readonly Laid[]): Laid => {
    const h = l.bottom - l.top;
    const centre = l.bottom - h / 2;
    let k = dir === 'up'
      ? Math.floor((centre + tol - c.staffMidY) / c.lineGap - 0.5)
      : Math.ceil((centre - tol - c.staffMidY) / c.lineGap - 0.5);
    const at = (j: number): number => c.staffMidY + (j + 0.5) * c.lineGap;
    while (laid.some((m) => m.top < at(k) + h / 2 && m.bottom > at(k) - h / 2)) k += dir === 'up' ? -1 : 1;
    return shift(l, at(k) - centre);
  };

  /**
   * A stack of marks laid outward from `edge`, first mark nearest.
   * The first mark keeps `lay`'s placement, snap included; an accent that lands
   * on the stave then centres in a space. Each further mark stands at its pair
   * gap from the ink of the mark beneath, unsnapped; if that ink is on the stave
   * and the kind is one of `CENTRES_ON_STAVE`, it moves outward to the next
   * space centre that holds no mark. Stress, unstress, and strong accent stay
   * where the gap puts them.
   */
  const stack = (marks: readonly Beside[], cx: number, edge: number, dir: 'up' | 'down'): Laid[] => {
    const laid: Laid[] = [];
    let e = edge;
    let prev: Articulation | undefined;
    for (const { art, tag } of marks) {
      const pair = PAIRS[art]!;
      if (prev !== undefined) e += (dir === 'up' ? -1 : 1) * sp(pairGapSp(prev, art));
      let l = lay(pair[dir === 'up' ? 0 : 1], tag, cx, e, dir, prev === undefined && IN_SPACE.has(art));
      if (CENTRES_ON_STAVE.has(art) && onStave(l) && (prev !== undefined || !IN_SPACE.has(art))) l = toSpace(l, dir, laid);
      laid.push(l);
      e = dir === 'up' ? l.top : l.bottom;
      prev = art;
    }
    return laid;
  };

  return { sp, staffTop, staffBottom, tol, metricsOf, markup, lay, stack };
}

/**
 * The printed articulations and fermatas, stacked clear of each note's own ink, the
 * tuplet numerals, and one another. Returns the markup, and the ink the lines
 * outside the stave must clear.
 */
export function drawMarkings(c: MarkingsContext): MarkingsResult {
  const out: MarkingsResult = { parts: [], top: new Map(), bottom: new Map(), lowest: -Infinity, highest: Infinity };
  const { sp, staffTop, staffBottom, tol, metricsOf, markup, lay, stack } = markPen(c);

  const record = (id: string, laid: readonly Laid[]): void => {
    for (const l of laid) {
      out.parts.push(markup(l));
      out.top.set(id, Math.min(out.top.get(id) ?? Infinity, l.top));
      out.bottom.set(id, Math.max(out.bottom.get(id) ?? -Infinity, l.bottom));
      out.highest = Math.min(out.highest, l.top);
      out.lowest = Math.max(out.lowest, l.bottom);
    }
  };

  for (const { ev, x } of c.placed) {
    const isNote = ev.type === 'note' && !!ev.pitch;
    const y = isNote ? c.yFor(ev.pitch!) : c.staffMidY;
    const head = isNote ? c.headOf(ev, y) : { top: staffTop, bottom: staffBottom, halfW: 0 };
    const stem = isNote ? c.stemOf(ev, y) : { up: false, tipY: null };
    let top = Math.min(staffTop, head.top, stem.up && stem.tipY !== null ? stem.tipY : Infinity);
    let bottom = Math.max(staffBottom, head.bottom, !stem.up && stem.tipY !== null ? stem.tipY : -Infinity);

    // Articulations beside the notehead, or above the stave when beside it would hang below the stave.
    if (isNote) {
      const beside = besideOrder((ev.articulations ?? []).filter((a) => PAIRS[a] && drawsOnEvent(c.parsed, ev, a)));
      if (beside.length > 0) {
        const away = stem.up ? 'down' : 'up';
        let laid = stack(beside, x, away === 'up' ? head.top - sp(MARK_HEAD_GAP_SP) : head.bottom + sp(MARK_HEAD_GAP_SP), away);
        if (Math.max(...laid.map((l) => l.bottom)) > staffBottom + tol) {
          laid = stack(beside, x, Math.min(staffTop, head.top, stem.up && stem.tipY !== null ? stem.tipY : Infinity) - sp(MARK_ABOVE_STAVE_GAP_SP), 'up');
        }
        record(ev.id, laid);
        top = Math.min(top, ...laid.map((l) => l.top));
        bottom = Math.max(bottom, ...laid.map((l) => l.bottom));
      }
      // A breath mark or a caesura: above the stave, after its note.
      for (const a of ev.articulations ?? []) {
        const name = AFTER_NOTE[a];
        if (!name || !drawsOnEvent(c.parsed, ev, a)) continue;
        const g = metricsOf(name);
        const cx = x + head.halfW + sp(BREATH_AFTER_SP) + sp(g.widthSp) / 2;
        const l = lay(name, a, cx, staffTop - sp(BREATH_ABOVE_STAFF_SP), 'up', false);
        out.parts.push(markup(l));
        out.highest = Math.min(out.highest, l.top);
        out.lowest = Math.max(out.lowest, l.bottom);
      }
    }

    // A fermata, on a note or on a rest. Above unless the file inverted it.
    if (ev.fermata && drawsOnEvent(c.parsed, ev, 'fermata')) {
      const below = ev.fermata.placement === 'below';
      const l = below
        ? lay('fermataBelow', 'fermata', x, bottom + sp(FERMATA_GAP_SP), 'down', false)
        : lay('fermataAbove', 'fermata', x, top - sp(FERMATA_GAP_SP), 'up', false);
      record(ev.id, [l]);
    }
  }
  return out;
}
