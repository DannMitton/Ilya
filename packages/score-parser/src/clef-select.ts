/**
 * Clef selection (v37 §A.17, Dann's ruling 2026-07-13): the process must
 * assess the input and choose reasonably. The printed clef wins when the
 * source carries one; otherwise a tessitura heuristic picks the clef
 * that keeps the sung line nearest the staff (fewest ledger lines).
 *
 * Modern vocal music uses treble and bass clefs only; a tenor part is
 * written in treble sounding an octave lower, ideally treble-with-8,
 * and C clefs appear only to replicate original clefs in early-music
 * editions (Gould extraction v5, rule 76, p. 433). Markup therefore
 * renders three clef passes — treble, treble-8vb, and bass — and maps
 * a source C clef through the heuristic rather than drawing one.
 *
 * v1 scope: ONE clef per rendered score, selected from the source clef that
 * holds the most of the sung notes (or the whole line's median). Mid-score
 * clef changes are captured by the parsers (`ParsedScore.clefs`,
 * `Measure.clef`) and decide each bar's reading octave, but the drawing does
 * not yet change clef by system; that refinement has a data path waiting via
 * `sliceScore`'s measure snapshots.
 */

import type { Clef, ParsedScore, Pitch, VocalLineEvent } from './types';

/** The clef a rendered staff is drawn in. */
export type RenderClef = 'treble' | 'treble-8vb' | 'bass';

const DIATONIC: Record<Pitch['step'], number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
const MIDDLE_C = 4 * 7 + DIATONIC.C; // C4

/**
 * Map a captured source clef to a render pass. Returns null for clefs
 * Markup does not draw (C clefs), routing the caller to the heuristic.
 */
export function clefFromSource(clef: Clef): RenderClef | null {
  if (clef.sign === 'G') return (clef.octaveChange ?? 0) <= -1 ? 'treble-8vb' : 'treble';
  if (clef.sign === 'F') return 'bass';
  return null;
}

/** The clef printed over each bar: the last change at or before it, else the first clef the score names. */
export function clefInForce(parsed: ParsedScore): (measureIndex: number) => Clef | undefined {
  const changes = [...(parsed.clefs ?? [])].sort((a, b) => a.measureIndex - b.measureIndex);
  return (measureIndex) => (changes.filter((c) => c.measureIndex <= measureIndex).at(-1) ?? changes[0])?.clef;
}

/** One printed clef and the sung notes written under it, wherever in the song they stand. */
export interface ClefNotes {
  clef: Clef;
  notes: VocalLineEvent[];
}

/** Two clefs a singer reads alike share a key, whatever line the source names. */
export const clefKey = (clef: Clef): string => `${clef.sign}${clef.sign === 'C' ? clef.line : ''}${clef.octaveChange ?? 0}`;

/**
 * The sung notes, gathered under the clefs they are printed in, the clef with
 * the most notes first (the earlier one on a tie). An opera's vocal score runs
 * from a bass's aria in bass clef into a chorus in treble, and each has its own
 * answer to "at which octave?".
 */
export function notesByClef(parsed: ParsedScore): ClefNotes[] {
  const at = clefInForce(parsed);
  const groups = new Map<string, ClefNotes>();
  for (const event of parsed.vocalLine) {
    if (event.type !== 'note' || !event.pitch) continue;
    const clef = at(event.measureIndex);
    if (!clef) return [];
    const group = groups.get(clefKey(clef)) ?? { clef, notes: [] };
    group.notes.push(event);
    groups.set(clefKey(clef), group);
  }
  return [...groups.values()].sort((a, b) => b.notes.length - a.notes.length);
}

/** The clef the song is mostly printed in: the one over the most sung notes, else the first the source names. */
export const mainClef = (parsed: ParsedScore): Clef | undefined => notesByClef(parsed)[0]?.clef ?? parsed.clefs?.[0]?.clef;

/**
 * Choose the render clef for a parsed score: source clef when present
 * and drawable, else the tessitura heuristic (median written sung pitch
 * against middle C; at or above C4 reads best in treble, below in bass).
 * An empty vocal line takes treble, the modern default.
 */
export function chooseClef(parsed: ParsedScore): RenderClef {
  const source = mainClef(parsed);
  if (source) {
    const mapped = clefFromSource(source);
    if (mapped) return mapped;
  }
  const nums = parsed.vocalLine
    .filter((e) => e.type === 'note' && e.pitch)
    .map((e) => diatonicOf(e.pitch!))
    .sort((a, b) => a - b);
  if (nums.length === 0) return 'treble';
  return clefForMedian(nums[Math.floor(nums.length / 2)]);
}

function diatonicOf(p: Pitch): number {
  return p.octave * 7 + DIATONIC[p.step];
}

/** The heuristic's one rule: at or above middle C reads best in treble. */
function clefForMedian(median: number): 'treble' | 'bass' {
  return median >= MIDDLE_C ? 'treble' : 'bass';
}

/**
 * The same heuristic over a declared span rather than a sung line: the
 * clef for the median of the span's two ends, which is their midpoint,
 * floored to a staff step. Ruled 2026-09-11 (`docs/memory/OPEN.md`, the
 * Insights rulings): the compass stave's clef follows the SINGER, on the
 * declared range's median. Like the heuristic in `chooseClef`, it never
 * returns `treble-8vb`.
 */
export function chooseClefForSpan(low: Pitch, high: Pitch): 'treble' | 'bass' {
  return clefForMedian(Math.floor((diatonicOf(low) + diatonicOf(high)) / 2));
}
