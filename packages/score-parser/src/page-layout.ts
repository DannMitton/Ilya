/**
 * Multi-system pagination onto the letter page (Kimi's sequence step after
 * the glyph pass, consensus 2026-07-12).
 *
 * Pure and DOM-free, like the staff renderer it drives. The paginator:
 *   1. slices `ParsedScore` by measure (indices rebased so the renderer's
 *      per-measure state machinery works unchanged on each slice);
 *   2. packs measures into systems greedily against the page's inner
 *      width, using the same x-advance arithmetic as the renderer, so the
 *      estimate and the rendering never disagree;
 *   3. renders each system through `renderAnalyzedStaff` (primitive or
 *      SMuFL mode, per options) and stacks systems onto 816 × 1056 letter
 *      pages (Ilya's `PAGE_DIMENSIONS`), breaking to a new page when a
 *      system would cross the bottom margin.
 *
 * Page furniture (title header, footer, metadata line) is Ilya's Paper
 * system's job and attaches at live wiring; this module owns geometry
 * only. Every system carries its own clef and key signature, standard
 * practice for vocal scores.
 */

import { round2 } from './round2';
import type { ParsedScore } from './types';
import type { AnalyzedScore } from './analysis-types';
import { accidentalStateAtEndOf } from './accidental-carry';
import { headMeterSignature, systemHead } from './system-head';
import { keyCourtesyRoom, layoutColumns } from './staff-columns';
import { renderAnalyzedStaff } from './staff-renderer';
import type { StaffRenderOptions } from './staff-options';
import { tacetRuns, unitEnd } from './tacet-run';
import { keepGraceNotes } from './grace';
import { keyDeclaredAt, outgoingKeyAfter } from './accidental-carry';
import { chooseClef } from './clef-select';
import { slurEndsAcross, slursThrough, tiesAcross } from './printed-marks';
import type { SystemSeam } from './render-seam';

interface PageLayoutOptions extends StaffRenderOptions {
  /** Page size in px at 96 dpi. Defaults: US letter, 816 × 1056. */
  pageWidth?: number;
  pageHeight?: number;
  /**
   * QUEUE row 79: the height of every page after the first, where a page's window differs from page 1's (Markup's
   * page 1 carries the title block, the others a running head). Defaults to `pageHeight`.
   */
  laterPageHeight?: number;
  /** Inner margins in px. */
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
  /** Vertical gap between stacked systems. */
  systemGap?: number;
  /**
   * Strophic lane A (D6, D7). A function applied to each system's markup after it is rendered, in both render
   * calls, and the source of the wrapper's attribute. Absent, the output is byte-identical to what it was.
   */
  seam?: SystemSeam;
}

const PAGE_DEFAULTS = {
  pageWidth: 816,
  pageHeight: 1056,
  marginTop: 96,
  marginRight: 72,
  marginBottom: 96,
  marginLeft: 72,
  systemGap: 28,
};

/**
 * PAGES OF MUSIC SHARE OUT THEIR LEFTOVER SPACE UP TO A MAXIMUM GAP (QUEUE row 79; Dann 2026-10-11 21:50, `PRODUCT.md`
 * "No empty space mid-document", rule 4): the gap between systems on a full page never exceeds this many times the
 * normal `systemGap`, and the rest stays at the foot. JUDGEMENT (the brief's DESK DEFAULT of twice the normal gap):
 * Gould's extraction holds no rule on vertical justification that the desk could find (NOT ESTABLISHED that none
 * exists), so the number is taste, shown to Dann in pictures.
 */
export const MAX_SYSTEM_GAP_FACTOR = 2;

// The advance arithmetic is NOT mirrored here: `layoutColumns` is imported
// from the renderer and produces the columns BOTH modules walk, so the estimate
// and the rendering cannot drift apart at all rather than merely failing a test
// when they do (N.6b-1; widened from two shared constants to the whole walk at
// N.104, when a system gained a second kind of column). N.139 does the same for
// the head: `systemHead` says where the first column stands, and both call it.
/** Vertical justification produces fractional offsets; keep the SVG tidy. */

interface SystemSlice {
  /** Measure range in ORIGINAL indices, inclusive. */
  fromMeasure: number;
  toMeasure: number;
  /** The rendered system SVG string. */
  svg: string;
  /** Parsed from the system's viewBox. */
  width: number;
  height: number;
  /**
   * The system's viewBox min-y. Non-zero since N.6a: the renderer crops the
   * unoccupied space above the staff rather than reserving a fixed 96 px, so
   * a system's coordinate space no longer starts at 0 and the nested `<svg>`
   * has to carry the offset or the staff is clipped out of view.
   */
  minY: number;
  /** The wrapper's attribute where a seam supplied it (`data-system="a-b"` is the default). */
  attr?: string;
}

export interface PaginatedScore {
  /** One standalone SVG string per letter page. */
  pages: string[];
  systems: SystemSlice[];
  pageCount: number;
  /**
   * Row 142: where the last page's last system ends, in the page SVG's own y
   * (`endY`, below the system's ink, before any gap), the gap that page used
   * (the carried one, not always `systemGap`), and the page's index. Null for a
   * score with no systems. Markup starts its notes below this when they fit.
   */
  lastPage: { index: number; endY: number; gap: number } | null;
}

/** A measure-range slice with rebased indices, renderer-ready. */
export function sliceScore(parsed: ParsedScore, fromMeasure: number, toMeasure: number): ParsedScore {
  const measures = parsed.measures
    .filter((m) => m.index >= fromMeasure && m.index <= toMeasure)
    .map((m) => ({ ...m, index: m.index - fromMeasure }));
  const first = parsed.measures[fromMeasure];
  return {
    ...parsed,
    measures,
    keySignatures: [{ measureIndex: 0, signature: first.keySignature }],
    clefs: first.clef ? [{ measureIndex: 0, clef: first.clef }] : [],
    timeSignatures: [{ measureIndex: 0, signature: first.timeSignature }],
    tempoMarkings: parsed.tempoMarkings
      .filter((t) => t.measureIndex >= fromMeasure && t.measureIndex <= toMeasure)
      .map((t) => ({ ...t, measureIndex: t.measureIndex - fromMeasure })),
    vocalLine: parsed.vocalLine
      .filter((e) => e.measureIndex >= fromMeasure && e.measureIndex <= toMeasure)
      .map((e) => ({ ...e, measureIndex: e.measureIndex - fromMeasure })),
    // N.187: a grace note rides with its principal. It stores no bar of its own.
    ...(parsed.graceNotes ? { graceNotes: keepGraceNotes(parsed, fromMeasure, toMeasure) } : {}),
  };
}

/**
 * Width a measure range would occupy, using the renderer's own arithmetic: the
 * system head from `systemHead`, then the duration-proportional advances with
 * their barline and meter room, then the right pad.
 *
 * N.103 adds `analyzed`, and it is not optional in practice: without it the
 * walk cannot see the turning layer, so a page packed here would hold measures
 * the render then has to stretch past the line. `paginateScore` passes it, and
 * passes the SAME options the render uses, resolved clef included, so the two
 * walks measure the same ink.
 */
export function sliceWidth(
  parsed: ParsedScore,
  fromMeasure: number,
  toMeasure: number,
  options: StaffRenderOptions = {},
  analyzed?: AnalyzedScore,
): number {
  const { columns, trailing } = layoutColumns(parsed, options, fromMeasure, toMeasure, analyzed);
  /* N.139. The head this range's system would draw, asked the way the render
     asks it: the slice's first measure supplies the key and the meter, and the
     bar before it says whether that meter is a change. `renderAnalyzedStaff`
     receives the same bar as `incomingTimeSignature` from `paginateScore`. */
  const from = Number.isFinite(fromMeasure) ? Math.max(0, fromMeasure) : 0;
  const first = parsed.measures[from];
  const head = systemHead(
    options,
    options.clef ?? chooseClef(parsed),
    first?.keySignature.fifths ?? parsed.keySignatures[0]?.signature.fifths ?? 0,
    headMeterSignature(first?.timeSignature, parsed.measures[from - 1]?.timeSignature, from === 0),
  );
  // Nothing past the closing barline: the renderer's `width` is exactly its `contentRight` and the barline's stroke sits inside it (N.6b-2).
  // N.192: a change of key at the break closes this system with a courtesy signature, which is part of its width.
  return head.contentLeft + columns.reduce((total, c) => total + c.advance, 0) + trailing + keyCourtesyRoom(parsed, toMeasure, options);
}

function viewBoxOf(svg: string): { minY: number; width: number; height: number } {
  const m = svg.match(/viewBox="0 (-?[\d.]+) ([\d.]+) ([\d.]+)"/); // strophic lane A: a label can lift a system above y = 0
  return { minY: Number(m?.[1] ?? 0), width: Number(m?.[2] ?? 0), height: Number(m?.[3] ?? 0) };
}

/**
 * The fill at or below which the piece's last system keeps its natural width
 * (Dann's ruling, 8 August 2026). Above it the system justifies to the line.
 *
 * Exported so it is tunable in one place and visible to a test. The trade it
 * encodes, stated so nobody has to rediscover it: the lower this number, the
 * more short systems get stretched, and a system landing just above the limit
 * takes the largest stretch on the page. At 0.75 a 76 percent system has every
 * gap opened by roughly a third. Dann set it knowing that.
 */
export const LAST_SYSTEM_JUSTIFY_FILL = 0.75;

/**
 * One system's SVG, rendered from the score exactly as `paginateScore` renders
 * it, so a caller that wants the same system again gets the same drawing.
 *
 * N.153 stage 3a. The loupe draws the held measure from this rather than
 * cloning it out of the page. It is `paginateScore`'s own per-system call
 * lifted out, and `paginateScore` calls it, so the two cannot drift: the
 * rebased slice, the measure offset, and the two things a slice cannot see
 * (`incomingAccidentals`, from the bar before it, and `incomingTimeSignature`)
 * are assembled here once.
 *
 * `options` is what `paginateScore` was given, minus the page size. A
 * `targetWidth` in `extra` overrides one in `options`; leaving it out leaves
 * `options` alone, which is how the natural-width last system is drawn.
 */
export function renderSystemSlice(
  parsed: ParsedScore,
  analyzed: AnalyzedScore,
  options: StaffRenderOptions,
  fromMeasure: number,
  toMeasure: number,
  extra: { finalBarline: boolean; targetWidth?: number; courtesy?: boolean },
): string {
  /* N.102 increment 1b. Every system is rendered from a slice whose measure
     indices start at 0, so the renderer cannot see what the measure before the
     slice stated and drew no courtesy accidental on any measure that opens a
     system. This is the missing half: the closing accidental state of the bar
     before the slice, handed in as `incomingAccidentals`.

     It is computed by `accidentalStateAtEndOf`, which walks through the same
     `advanceAccidentalState` call the draw loop makes, so the paginator and the
     renderer cannot answer differently. `fromMeasure - 1` is -1 for the first
     system, which the walk answers with an empty state, and that is the truth:
     nothing precedes the first bar.

     THE KEY IN FORCE, bar by bar (N.192): the walk reads each measure's own
     key, so `fifths` here is only the fallback for a score with no snapshot. */
  const fifths = parsed.keySignatures[0]?.signature.fifths ?? 0;
  const outgoing = outgoingKeyAfter(parsed, toMeasure);
  return renderAnalyzedStaff(sliceScore(parsed, fromMeasure, toMeasure), analyzed, {
    ...options,
    clef: options.clef ?? chooseClef(parsed),
    finalBarline: extra.finalBarline,
    // `sliceScore` rebases this slice's measure indices to 0; the renderer
    // needs the offset back so `data-tacet` prints the score's own scale,
    // the one `data-system` and every event id already print (N.104).
    measureOffset: fromMeasure,
    // N.102 increment 1b: what the bar before this slice left in force.
    // Nothing carries across a change of key (N.192), so a system that opens on one inherits none.
    incomingAccidentals: keyDeclaredAt(parsed, fromMeasure) ? {} : accidentalStateAtEndOf(parsed, fromMeasure - 1, fifths),
    // N.192: a change that falls at this system's end closes it with a courtesy signature.
    ...(outgoing !== undefined && extra.courtesy !== false ? { outgoingKeySignature: outgoing, outgoingDoubleBar: parsed.measures[toMeasure + 1]?.doubleBarBefore === true } : {}),
    // N.139: the meter that bar counted in, so a change on this system's
    // first measure draws at its head.
    incomingTimeSignature: parsed.measures[fromMeasure - 1]?.timeSignature,
    // N.188: what only the whole line can say. Whether the file prints any slur
    // at all, and which of this slice's slur ends have a partner on another system.
    printedSlurs: parsed.carriesPrintedSlurs === true,
    slurAcross: slurEndsAcross(parsed, fromMeasure, toMeasure),
    slurThrough: slursThrough(parsed, fromMeasure, toMeasure),
    // A system draws its half of a tie over a line break; the Loupe's one bar has its own run-on.
    ...(extra.courtesy !== false ? { tieAcross: tiesAcross(parsed, fromMeasure, toMeasure) } : {}),
    ...(extra.targetWidth !== undefined ? { targetWidth: extra.targetWidth } : {}),
  });
}

type PageSettings = PageLayoutOptions & typeof PAGE_DEFAULTS;

/** A page's inner bottom: page 1's, or every later page's (row 79). */
const bottomOf = (o: PageSettings, pageIndex: number): number => (pageIndex === 0 ? o.pageHeight : (o.laterPageHeight ?? o.pageHeight)) - o.marginBottom;

/** Packs whole measures into systems against the inner width: each system's first and last bar. */
function packSystems(parsed: ParsedScore, analyzed: AnalyzedScore, options: StaffRenderOptions, innerWidth: number): Array<[number, number]> {
  const measureCount = parsed.measures.length;
  const ranges: Array<[number, number]> = [];
  /* A tacet run is one unit and a system never ends inside it (row 141): a run
     of seven empty bars is one multimeasure rest, not six and one. A unit wider
     than a fresh system still goes alone on its own. */
  const runs = tacetRuns(parsed, options.breakRunsAt);
  let from = 0;
  while (from < measureCount) {
    let to = unitEnd(runs, from);
    while (to + 1 < measureCount) {
      const next = unitEnd(runs, to + 1);
      if (sliceWidth(parsed, from, next, options, analyzed) > innerWidth) break;
      to = next;
    }
    // A single measure wider than the page still gets its own system
    // (it will overflow horizontally rather than vanish; the correction
    // UI can surface it).
    ranges.push([from, to]);
    from = to + 1;
  }
  return ranges;
}

/**
 * Assign systems to pages, THEN lay each page out.
 * Two passes, not one, and the reason is N.6c: a page's spare vertical
 * space cannot be distributed between its systems until the page knows
 * which systems it holds. The single-pass version placed each system the
 * moment it arrived, so every page's slack landed in one lump above the
 * footer and the page read top-heavy.
 */
function groupPages(systems: readonly SystemSlice[], o: PageSettings): SystemSlice[][] {
  const pageGroups: SystemSlice[][] = [];
  let group: SystemSlice[] = [];
  let used = 0;
  for (const s of systems) {
    const need = group.length === 0 ? s.height : used + o.systemGap + s.height;
    if (group.length > 0 && o.marginTop + need > bottomOf(o, pageGroups.length)) {
      pageGroups.push(group);
      group = [s];
      used = s.height;
    } else {
      group.push(s);
      used = need;
    }
  }
  if (group.length > 0) pageGroups.push(group);
  return pageGroups;
}

/**
 * THE LAST SYSTEM OF THE PIECE IS NOT STRETCHED WHEN IT FALLS SHORT ENOUGH.
 *
 * Dann's ruling, 8 August 2026, in his words: "a final system on the final
 * page of the contiguous musical notation that would not otherwise meet the
 * right margin must not be stretched to meet it; rather, this final system
 * should be spaced properly and allowed to terminate short of the right
 * margin."
 *
 * THIS SUPERSEDES RULING 9 of 6 August, which exempted only a system
 * standing ALONE on the final page. That test asked the wrong question: a
 * short final system sharing its page with four others is just as stretched,
 * and it was, on Kabalevsky Op. 52 No. 9 page 2, which is what prompted this.
 * The old rule survives as a special case of this one.
 *
 * THE THRESHOLD, Dann's ruling of 8 August: "a final system that is > 75
 * percent full will fully justify to the right margin and space accordingly.
 * So 75 percent is our limit for no justification, 76 percent justifies."
 * At or below the limit the system keeps its natural width; above it, the
 * stretch is small enough to be invisible and consistency wins.
 *
 * Measured on the case that prompted the whole rule: Kabalevsky Op. 52 No. 9
 * page 2's last system is 229.58px against a 624px line, 36.8 percent, so it
 * sits far below the limit. Read off the live DOM, 8 August 2026, not
 * estimated.
 *
 * The 40 percent figure that used to attach here is NOT this number. It
 * belongs to C11's rebalance trigger, "rebalance so no page ends with a lone
 * measure", which is still unbuilt; the E.30 handover's summary welded the
 * two together.
 *
 * ALONENESS SURVIVES AS A SEPARATE EXEMPTION, and deliberately. Ruling 9's
 * stated reason was that "a system standing ALONE on the final page has
 * nothing to be consistent with", and that reason is about company rather
 * than about fill: an 80 percent system alone on a page has no neighbour to
 * look ragged beside. So it is a union, not a replacement. One line to drop
 * if Dann rules otherwise.
 *
 * Ruling 8 still binds everywhere else: every other system, final page or
 * not, is justified to the line.
 *
 * Re-rendered rather than decided up front, because the natural width is not
 * known until it is drawn. Safe in this direction: dropping the stretch can
 * only shorten a system (the syllabic slur's lift grows with span), so a
 * system that already fit its page still fits.
 */
function settleLastSystem(systems: SystemSlice[], pageGroups: SystemSlice[][], innerWidth: number, natural: (last: SystemSlice) => string): void {
  const lastGroup = pageGroups[pageGroups.length - 1];
  const lastSystem = systems[systems.length - 1];
  if (lastGroup && lastSystem) {
    const svg = natural(lastSystem);
    const box = viewBoxOf(svg);
    const aloneOnFinalPage = lastGroup.length === 1 && pageGroups.length > 1;
    const fallsShort = box.width < innerWidth;
    if (fallsShort && (box.width <= innerWidth * LAST_SYSTEM_JUSTIFY_FILL || aloneOnFinalPage)) {
      const settled: SystemSlice = {
        ...lastSystem,
        svg,
        width: box.width,
        height: box.height,
        minY: box.minY,
      };
      // The last element of the last page group IS the last system: the groups
      // hold the same objects, pushed in order.
      lastGroup[lastGroup.length - 1] = settled;
      systems[systems.length - 1] = settled;
    }
  }
}

/** One page: its systems from the top margin down, `gap` apart. `endY` is the foot of its last system. */
function drawPage(group: readonly SystemSlice[], pageIndex: number, gap: number, o: PageSettings): { markup: string; endY: number } {
  // NO BACKGROUND, N.133, Dann's ruling of 2026-09-13: every surface
  // provides its own ground. The white page rectangle that stood here was
  // stripped by its only consumer before it ever drew.
  const pageParts: string[] = [
    `<svg viewBox="0 0 ${o.pageWidth} ${bottomOf(o, pageIndex) + o.marginBottom}" xmlns="http://www.w3.org/2000/svg" data-score-page="${pageIndex + 1}">`,
  ];
  let y = o.marginTop;
  for (const s of group) {
    // Nested svg keeps every system's internal coordinate space intact,
    // so data-event-id hit-testing math stays system-local. The viewBox
    // carries the system's own min-y (N.6a) so the cropped headroom is
    // honoured; passing 0 here would scroll the staff off the top.
    pageParts.push(
      `<svg x="${o.marginLeft}" y="${round2(y)}" width="${s.width}" height="${s.height}" viewBox="0 ${s.minY} ${s.width} ${s.height}" ${s.attr ?? `data-system="${s.fromMeasure}-${s.toMeasure}"`}>`,
    );
    pageParts.push(s.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''));
    pageParts.push('</svg>');
    y += s.height + gap;
  }
  pageParts.push('</svg>');
  return { markup: pageParts.join('\n'), endY: y - gap };
}

/** Paginate an analysed score onto letter pages. */
export function paginateScore(
  parsed: ParsedScore,
  analyzed: AnalyzedScore,
  options: PageLayoutOptions = {},
): PaginatedScore {
  const o = { ...PAGE_DEFAULTS, ...options };
  const innerWidth = o.pageWidth - o.marginLeft - o.marginRight;

  // Resolve the clef ONCE for the whole score (v37 §A.17): a slice-level
  // heuristic could flip clefs between systems on a wide-range melody.
  const renderOptions: StaffRenderOptions = { ...options, clef: options.clef ?? chooseClef(parsed) };

  const ranges = packSystems(parsed, analyzed, renderOptions, innerWidth);

  // ── Render each system ──
  const systems: SystemSlice[] = ranges.map(([a, b], i) => {
    // Only the slice that ends the piece gets Gould r96's final barline; every
    // other system closes with an ordinary one (Dann's ruling, 2026-08-06).
    //
    // Every system fills the line, so they all come out the same width and
    // all reach both margins (Dann's ruling, 2026-08-06). `sliceWidth` above
    // still packs on NATURAL widths, which is what decides how many measures
    // a line can hold; `targetWidth` only spends the leftover.
    const drawn = renderSystemSlice(parsed, analyzed, renderOptions, a, b, {
      finalBarline: i === ranges.length - 1,
      targetWidth: innerWidth,
    });
    const seamed = options.seam?.(drawn, a, b);
    const svg = seamed ? seamed.svg : drawn;
    const { minY, width, height } = viewBoxOf(svg);
    return { fromMeasure: a, toMeasure: b, svg, width, height, minY, ...(seamed ? { attr: seamed.attr } : {}) };
  });

  const pageGroups = groupPages(systems, o);
  settleLastSystem(systems, pageGroups, innerWidth, ({ fromMeasure: a, toMeasure: b }) => {
    const drawn = renderSystemSlice(parsed, analyzed, renderOptions, a, b, { finalBarline: true });
    return options.seam ? options.seam(drawn, a, b).svg : drawn;
  });

  const pages: string[] = [];
  let lastPage: PaginatedScore['lastPage'] = null;
  // The spacing the full pages settled on, carried forward to the short one.
  let establishedGap = o.systemGap;
  pageGroups.forEach((group, pageIndex) => {
    // Dann's rulings, 2026-08-06, in two parts.
    //
    // FIRST: fill full pages, leave the LAST page short. Justifying the final
    // sheet would give a closing page of two systems absurd gaps.
    //
    // SECOND: the short page is still not free-form. It repeats the spacing
    // the pages before it established, so the document reads as one
    // deliberate rhythm instead of a filled run followed by a remainder
    // slapped at the top. `o.systemGap` is therefore a FLOOR, never the
    // value, except on a document short enough to have no earlier page to be
    // consistent with.
    //
    // The slack goes BETWEEN systems only, so the first system still sits on
    // the top margin. Gould r184 supplies the floor, a gap is sized by what
    // must live inside it; distributing the remainder above that floor is
    // INFERENCE from r235's evenness principle applied vertically, and it is
    // NOT something Gould states anywhere we hold. p. 491 continues her
    // vertical-alignment discussion and has never been photographed.
    const isLast = pageIndex === pageGroups.length - 1;
    const inkHeight = group.reduce((total, s) => total + s.height, 0);
    const gapCount = group.length - 1;
    let gap = establishedGap;
    const pageBottom = bottomOf(o, pageIndex);
    if (!isLast && gapCount > 0) {
      // Row 79, rule 4: shared out up to `MAX_SYSTEM_GAP_FACTOR` times the normal gap; beyond it the rest stays at the foot.
      gap = Math.max(o.systemGap, Math.min(o.systemGap * MAX_SYSTEM_GAP_FACTOR, (pageBottom - o.marginTop - inkHeight) / gapCount));
      establishedGap = gap;
    } else if (gapCount > 0) {
      // QUEUE row 72: the carried spacing never pushes the last page's systems past its bottom. The
      // groups were packed at `o.systemGap`, so that floor always fits; a wider carried gap may not.
      gap = Math.max(o.systemGap, Math.min(establishedGap, (pageBottom - o.marginTop - inkHeight) / gapCount));
    }

    const page = drawPage(group, pageIndex, gap, o);
    if (isLast) lastPage = { index: pageIndex, endY: round2(page.endY), gap: round2(gap) };
    pages.push(page.markup);
  });

  return { pages, systems, pageCount: pages.length, lastPage };
}
