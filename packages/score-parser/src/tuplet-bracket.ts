/**
 * The tuplet bracket as a record, and its markup (row 126).
 *
 * `layTupletBrackets` finds each bracket and its place before the notes are drawn;
 * `bracketMarkup` draws it after the printed-slur plan, because a slur wholly inside a bracket's run
 * raises the bracket (`planPrintedSlurs`), so `yBr` is not final until then.
 *
 * The markup is character for character what the pass built in place, so every
 * approved SVG that carries a `data-tuplet` group comes out identical.
 */
import { stemUpFor, type Beams } from './draw-beams';
import { INK } from './ink';
import { NOTE_VALUES, hasStem } from './note-values';
import { round2 } from './round2';
import { accidentalClearance } from './smufl-metadata';
import type { Placed, StaffFrame } from './staff-frame';

export interface BracketRec {
  /** The placed indices of the run's first and last event (a rest inside the run belongs to it). */
  from: number;
  to: number;
  /** The bracket's left and right ends, and the middle the numeral stands on. */
  xa: number;
  xb: number;
  midX: number;
  /** The bracket line's y; a slur drawn under it can raise it. */
  yBr: number;
  /** The numeral printed: the tuplet's `actualNotes`. */
  n: number;
  thickness: number;
  /** Row 129: a beamed triplet is drawn as the publisher draws it, the numeral alone, no line. */
  bare?: boolean;
}

/** The numeral's font size in px, and the half-gap the line leaves around it. */
const NUMERAL_PX = 11;
const NUMERAL_HALF_GAP = 7;
/** How far the numeral's baseline sits below the line. */
const NUMERAL_BASELINE_DROP = 3.5;
/** The two hooks at the bracket's ends, in px. */
const HOOK = 5;
/** How far the line reaches past the run's first and last note, and how far it stands over the ink below it, in px. */
const OVERHANG = 8;
const CLEARANCE = 8;

/**
 * The box the numeral occupies, in px: as wide as the gap
 * the line leaves, the top 0.75 of its font size above its baseline, the bottom
 * at the line. Defined once so the slur planner and the tests agree on it.
 */
export function numeralBox(b: Pick<BracketRec, 'midX' | 'yBr'>): { left: number; right: number; top: number; bottom: number } {
  return { left: b.midX - NUMERAL_HALF_GAP, right: b.midX + NUMERAL_HALF_GAP, top: b.yBr + NUMERAL_BASELINE_DROP - NUMERAL_PX * 0.75, bottom: b.yBr };
}

/**
 * A run's span and the numeral's x (row 129, Dann 2026-10-19 23:21).
 *
 * A run of an odd count whose every note stands on a beam stem of ONE beam group
 * (the group may hold other notes too) is drawn WITHOUT a bracket, as the
 * publisher prints it: the numeral alone, centred on the middle note: over the
 * point where its stem meets the beam when the stems are up, over its notehead
 * when they are down. Its span is then the numeral's own box, so a slur has only
 * the numeral to clear. Any other run keeps the bracket, centred between its ends.
 */
function bracketSpan(
  run: ReadonlyArray<{ x: number; ev: { id: string } }>,
  beamStemById: ReadonlyMap<string, { sx: number; up: boolean; group?: object }>,
): { xa: number; xb: number; midX: number; bare: boolean } {
  const ends = { xa: run[0].x - OVERHANG, xb: run[run.length - 1].x + OVERHANG };
  const stems = run.map((p) => beamStemById.get(p.ev.id));
  const mid = stems[run.length >> 1];
  if (run.length % 2 === 1 && mid && stems.every((st) => st && st.group === mid.group && st.up === mid.up)) {
    const midX = mid.up ? mid.sx : run[run.length >> 1].x;
    return { xa: midX - NUMERAL_HALF_GAP, xb: midX + NUMERAL_HALF_GAP, midX, bare: true };
  }
  return { ...ends, midX: (ends.xa + ends.xb) / 2, bare: false };
}

/** The room from a bracket down to the numeral of a triplet inside it: the numeral's height, and a little air. */
export const OVER_INNER = 14;

/**
 * One group's bracket, over ink that reaches up to `top`. `drawn` holds the brackets already placed: a triplet inside
 * this one comes first (`tupletGroups`), and this one then stands over its numeral with its line, on a beam or not, since
 * two bare 3s would not say which notes each holds (Mussorgsky, «Где ты, звёздочка?», bar 5).
 */
export function bracketOver(
  run: ReadonlyArray<{ x: number; ev: { id: string } }>,
  from: number,
  top: number,
  n: number,
  thickness: number,
  beamStemById: Parameters<typeof bracketSpan>[1],
  drawn: readonly BracketRec[],
): BracketRec {
  const to = from + run.length - 1;
  const inner = drawn.filter((b) => b.from >= from && b.to <= to);
  const span = bracketSpan(run, inner.length > 0 ? new Map() : beamStemById);
  return { from, to, ...span, yBr: Math.min(top - CLEARANCE, ...inner.map((b) => b.yBr - OVER_INNER)), n, thickness };
}

/** Each note value in whole notes, as a number. */
const WHOLES: Record<string, number> = Object.fromEntries(Object.entries(NOTE_VALUES).map(([base, f]) => [base, f.numerator / f.denominator]));

/** A triplet inside a triplet: nine in the space of four, and the number printed is 3. */
export const isInnerTriplet = (t: { actualNotes: number; normalNotes: number; printed?: number } | undefined): boolean =>
  t?.actualNotes === 9 && t.normalNotes === 4 && t.printed === 3;

interface TupletNote {
  ev: { measureIndex: number; duration: { base: string; dots?: number; tuplet?: { actualNotes: number; normalNotes: number; normalType: string; printed?: number } } };
}

/**
 * The line's tuplet groups, in order, each the notes and rests under one number.
 *
 * A group is full when its written lengths come to `actualNotes` of one value, so a half and a quarter under a 3 are a group
 * as three quarters are (Mussorgsky, *Sunless* 3, bar 20; lane 195: a count of notes gave such a group no number, or drew it
 * over the wrong notes). That value is the one the file names (`normalType` where it is not the note's own). Where the file
 * names none, a bar's run of tuplets is divided by the shortest value that divides all of it (bar 23: a quarter, two eighths,
 * and a quarter are one group beside three quarters), and failing that by the shortest that fits group by group. A run that
 * does not divide keeps what is left as a group of its own.
 *
 * A triplet inside a triplet (`isInnerTriplet`) counts in the outer group for the two notes it stands for, and is a group of
 * its own besides, given before the one around it.
 */
export function tupletGroups<T extends TupletNote>(line: readonly T[]): T[][] {
  const plain = (p: T): number => (WHOLES[p.ev.duration.base] ?? 0) * (2 - 1 / 2 ** (p.ev.duration.dots ?? 0));
  const written = (p: T): number => (isInnerTriplet(p.ev.duration.tuplet) ? (plain(p) * 2) / 3 : plain(p));
  const isOuter = (p: T): boolean => p.ev.duration.tuplet?.actualNotes === 3 && p.ev.duration.tuplet.normalNotes === 2;
  const same = (a: T, b: T): boolean => {
    const [s, t] = [a.ev.duration.tuplet, b.ev.duration.tuplet];
    if (!s || !t || a.ev.measureIndex !== b.ev.measureIndex) return false;
    return s.actualNotes === t.actualNotes && s.normalNotes === t.normalNotes && s.printed === t.printed;
  };
  const out: T[][] = [];
  for (let i = 0; i < line.length; ) {
    let end = i;
    while (end < line.length && same(line[i], line[end])) end++;
    const nested = nestedFrom(line, i, (p) => isOuter(p) || isInnerTriplet(p.ev.duration.tuplet), written);
    if (nested) end = i + nested.length;
    if (nested) out.push(...tupletGroups(nested.filter((p) => isInnerTriplet(p.ev.duration.tuplet))), nested);
    else if (end > i) out.push(...divided(line.slice(i, end), plain));
    i = Math.max(end, i + 1);
  }
  return out;
}

/** The notes from `from` that fill a triplet holding another: three of the value the file names for it; null where there is none. */
function nestedFrom<T extends TupletNote>(line: readonly T[], from: number, belongs: (p: T) => boolean, written: (p: T) => number): T[] | null {
  const t = line[from].ev.duration.tuplet;
  if (!t || isInnerTriplet(t) || !belongs(line[from]) || t.normalType === line[from].ev.duration.base) return null;
  let sum = 0;
  for (let i = from; i < line.length && belongs(line[i]) && line[i].ev.measureIndex === line[from].ev.measureIndex; i++) {
    sum += written(line[i]);
    if (Math.abs(sum - 3 * (WHOLES[t.normalType] ?? 0)) > 1e-9) continue;
    const group = line.slice(from, i + 1);
    return group.some((p) => isInnerTriplet(p.ev.duration.tuplet)) ? group : null;
  }
  return null;
}

/** One run of like tuplets divided into its groups (`tupletGroups`). */
function divided<T extends TupletNote>(run: T[], written: (p: T) => number): T[][] {
  const n = run[0].ev.duration.tuplet!.actualNotes;
  const named = (p: T): number => (p.ev.duration.tuplet!.normalType !== p.ev.duration.base ? (WHOLES[p.ev.duration.tuplet!.normalType] ?? 0) : 0);
  /** How many notes from `from` come to `n` of `unit`, none of them shorter than it unless the file names it; else 0. */
  const filled = (from: number, unit: number): number => {
    let sum = 0;
    let shortest = Infinity;
    for (let i = from; i < run.length; i++) {
      sum += written(run[i]);
      shortest = Math.min(shortest, WHOLES[run[i].ev.duration.base] ?? Infinity);
      if (Math.abs(sum - n * unit) < 1e-9) return i > from && (shortest <= unit || named(run[from]) === unit) ? i - from + 1 : 0;
      if (sum > n * unit) return 0;
    }
    return 0;
  };
  const units = [...new Set(run.flatMap((p) => [WHOLES[p.ev.duration.base] ?? 0, named(p)]))].filter((u) => u > 0).sort((a, b) => a - b);
  const divide = (from: number, by: readonly number[]): T[][] | null => {
    if (from === run.length) return [];
    for (const unit of named(run[from]) ? [named(run[from])] : by) {
      const take = filled(from, unit);
      const rest = take ? divide(from + take, by) : null;
      if (rest) return [run.slice(from, from + take), ...rest];
    }
    return null;
  };
  for (const by of [...units.map((u) => [u]), units]) {
    const whole = divide(0, by);
    if (whole) return whole;
  }
  const first = units.map((u) => filled(0, u)).find((k) => k > 0) ?? run.length;
  return first < run.length ? [run.slice(0, first), ...divided(run.slice(first), written)] : [run];
}

export function bracketMarkup(b: BracketRec): string {
  const { xa, xb, midX, yBr, thickness: tupletT } = b;
  const numeral = `<text x="${midX}" y="${yBr + NUMERAL_BASELINE_DROP}" text-anchor="middle" font-size="${NUMERAL_PX}" font-style="italic" fill="${INK}">${b.n}</text>`;
  if (b.bare) return `<g data-tuplet="${b.n}">${numeral}</g>`;
  return (
    `<g data-tuplet="${b.n}">` +
    `<line x1="${xa}" y1="${yBr + HOOK}" x2="${xa}" y2="${yBr}" stroke="${INK}" stroke-width="${tupletT}"/>` +
    `<line x1="${xa}" y1="${yBr}" x2="${midX - NUMERAL_HALF_GAP}" y2="${yBr}" stroke="${INK}" stroke-width="${tupletT}"/>` +
    `<line x1="${midX + NUMERAL_HALF_GAP}" y1="${yBr}" x2="${xb}" y2="${yBr}" stroke="${INK}" stroke-width="${tupletT}"/>` +
    `<line x1="${xb}" y1="${yBr}" x2="${xb}" y2="${yBr + HOOK}" stroke="${INK}" stroke-width="${tupletT}"/>` +
    numeral +
    `</g>`
  );
}

/**
 * The brackets of a system's tuplets: one over each run of identical tuplet info, grouped by the time under each number
 * (`tupletGroups`), rests inside a tuplet belong to its bracket. Standard black ink: the
 * appendix sample's blue is engraving cosmetics (Dann, 2026-07-12).
 */
export function layTupletBrackets(frame: StaffFrame, placed: readonly Placed[], beams: Beams): BracketRec[] {
  const { analyzed, smufl, ed, sp, yFor, stemLen, staffTop, ink } = frame;
  const brackets: BracketRec[] = [];
  const tupletT = smufl ? round2(sp(ed!.tupletBracketThickness)) : 1;
  for (const run of tupletGroups(placed)) {
    if (run.length >= 2) {
      const t = run[0].ev.duration.tuplet!;
      // The bracket clears ALL ink above the run (Dann's collision fix,
      // 2026-07-12): noteheads, the turning layer AND its accidentals,
      // and up-stem tips (beamed or flagged), not noteheads alone.
      const accClear = accidentalClearance(smufl, sp);
      let minY = staffTop;
      for (const p of run) {
        const ev = p.ev;
        if (!ev.pitch) continue;
        const y = yFor(ev.pitch);
        minY = Math.min(minY, y - 6);
        const a = analyzed.events[ev.id];
        if (a) minY = Math.min(minY, yFor(a.turningPitch) - accClear);
        // Any up-stem rises above the notehead and the bracket must clear
        // it, measured or not. Before N.4 only a close-timbre note could
        // stem up, so this was gated on `a`; unmeasured pages now stem up
        // positionally too and the old gate would let a bracket collide.
        if (hasStem(ev.duration.base) && stemUpFor(frame, beams, ev, y)) {
          const beamed = beams.stems.get(ev.id);
          minY = Math.min(minY, beamed ? beamed.tipY : y - stemLen);
        }
      }
      const bracket = bracketOver(run, placed.indexOf(run[0]), minY, t.printed ?? t.actualNotes, tupletT, beams.stems, brackets);
      ink.highest = Math.min(ink.highest, bracket.yBr);
      brackets.push(bracket);
    }
  }
  return brackets;
}
