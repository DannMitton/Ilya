/**
 * A tacet run: which bars the voice is silent in, and where such a run meets a
 * measure range (row 141).
 *
 * `layoutColumns` once kept a run only when it lay wholly inside the range
 * (`sliceWidth`'s question), while the render of the same range asks
 * `tacetRuns` of the SLICE, which sees a run the range cuts as a shorter run of
 * its own. A range that ended inside a run was therefore measured without it and
 * drawn with it, up to a whole rest too wide. The run is clipped to the range
 * here, the way the slice sees it, so the two agree.
 */
import { keyDeclaredAt } from './accidental-carry';
import type { ParsedScore, TimeSignature } from './types';

/**
 * N.139. The meter a measure declares, or undefined where it declares none.
 *
 * A DECLARATION IS A CHANGE OF VALUE from the measure before. The parsers' own
 * `timeSignatures` list would be the more literal reading, but `sliceScore`
 * replaces that list with the slice's opening snapshot, so a system could not
 * see a change inside itself. The per-measure snapshot survives slicing, and
 * `layoutColumns` has to give the same answer on a slice and on the whole
 * score or pagination and rendering part company. DESK DEFAULT: a restatement
 * of the meter already in force draws nothing.
 *
 * Measure 0 declares nothing here: the opening signature is a header symbol,
 * laid out by the renderer's head and not by a column.
 */
export function meterDeclaredAt(parsed: ParsedScore, measureIndex: number): TimeSignature | undefined {
  const here = parsed.measures[measureIndex]?.timeSignature;
  const before = parsed.measures[measureIndex - 1]?.timeSignature;
  if (!here || !before) return undefined;
  return here.beats !== before.beats || here.beatType !== before.beatType ? here : undefined;
}

/** A run of consecutive measures the vocal part is silent in. */
export interface TacetRun {
  /** First and last measure index of the run, inclusive. */
  fromMeasure: number;
  toMeasure: number;
  /** How many measures are tacet, which is what the numeral prints. */
  count: number;
}

/**
 * The measures the singer counts and does not sing in, grouped into runs.
 *
 * A measure is tacet when the score declares it and the vocal line puts no
 * event in it. That is the whole test, and it is why the piano-only opening
 * bar of Without Sun song 1 counts: `<measure number="1">` of the Bass part
 * carries 0 notes, 0 rests and 0 lyrics while the piano's carries 5.
 *
 * A score whose `measures` array is empty yields no runs, so a caller that
 * renders a bare vocal line gets exactly the layout it got before N.104.
 */
export function tacetRuns(parsed: ParsedScore, breakAt?: ReadonlySet<number>, offset = 0): TacetRun[] {
  if (parsed.measures.length === 0) return [];
  const sung = new Set<number>();
  for (const ev of parsed.vocalLine) sung.add(ev.measureIndex);
  const runs: TacetRun[] = [];
  for (const m of parsed.measures) {
    if (sung.has(m.index)) continue;
    const open = runs[runs.length - 1];
    // N.139: a change of meter opens a new run, so the change draws at its own
    // barline rather than vanishing inside a consolidated rest. DESK DEFAULT. N.192: so does a change of key.
    if (open && open.toMeasure === m.index - 1 && !meterDeclaredAt(parsed, m.index) && !keyDeclaredAt(parsed, m.index) && !breakAt?.has(m.index + offset)) { // strophic lane A, D7: a pass boundary ends the run
      open.toMeasure = m.index;
      open.count += 1;
    } else {
      runs.push({ fromMeasure: m.index, toMeasure: m.index, count: 1 });
    }
  }
  return runs;
}

export function clipRun(run: TacetRun, fromMeasure: number, toMeasure: number): TacetRun {
  const from = Math.max(run.fromMeasure, fromMeasure);
  const to = Math.min(run.toMeasure, toMeasure);
  return from === run.fromMeasure && to === run.toMeasure ? run : { fromMeasure: from, toMeasure: to, count: to - from + 1 };
}

/** The last measure of the packing unit that holds `measure`: a whole tacet run, or the measure itself. */
export function unitEnd(runs: readonly TacetRun[], measure: number): number {
  return runs.find((r) => r.fromMeasure <= measure && measure <= r.toMeasure)?.toMeasure ?? measure;
}
