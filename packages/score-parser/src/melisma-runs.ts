/**
 * Which syllables are carried over more than one note, and where each run ends.
 *
 * Melisma detection is ONE rule read from ONE place (Dann, 2026-11-22: what the page draws is what is managed): a run opens on a note that
 * DRAWS a word and continues over notes that draw none. `drawnWord` is the single reading, the pairing's Cyrillic over the file's, as the
 * underlay and the hyphen loop read it, so this loop and the singer's loop below cannot drift. A run's syllable left-aligns at its first
 * notehead; single-note syllables stay centred. (Gould extraction rules 4 to 6.)
 */
import { isReadScan } from './printed-marks';
import type { Placed, StaffFrame } from './staff-frame';
import type { ArcMelismaSpan } from './ties-and-slurs';
import type { VocalLineEvent } from './types';
import { wordUnder } from './underlay-channels';

export interface MelismaRuns {
  /** Each opening note's id, and the x of its run's last notehead. */
  endX: Map<string, number>;
  /** The runs of the file's own words, with whether Ilya's derived slur stands over each. */
  spans: ArcMelismaSpan[];
  /** The placed indices under such a slur. */
  slurredIdx: Set<number>;
}

export function melismaRuns(frame: StaffFrame, placed: readonly Placed[]): MelismaRuns {
  const { parsed, options } = frame;
  const drawnWord = (ev: VocalLineEvent): string => wordUnder(ev, options);
  const runs: MelismaRuns = { endX: new Map(), spans: [], slurredIdx: new Set() };
  /* N.188. The derived melisma slur is Ilya's own rule, and a score that carries
     the print's slurs does not need it. On a score read from a scan it is never
     drawn (Dann, 2026-10-19 20:26: "it is better to replicate a printed error
     than to silently fix it"); on a file it is drawn only where the file prints
     no slur at all. The extender, the hyphens, and the left-aligned syllable are
     unchanged. DESK DEFAULT for the file case, his to overrule. */
  const drawDerivedSlur = !isReadScan(parsed) && !(options.printedSlurs ?? parsed.carriesPrintedSlurs ?? false);
  for (let i = 0; i < placed.length; i++) {
    const e = placed[i].ev;
    if (e.type !== 'note' || !drawnWord(e)) continue;
    let j = i + 1;
    let lastX: number | null = null;
    while (j < placed.length && placed[j].ev.type === 'note' && !drawnWord(placed[j].ev)) {
      lastX = placed[j].x;
      j++;
    }
    if (lastX !== null) {
      runs.endX.set(e.id, lastX);
      // A melisma that is nothing but tied unisons takes no slur: the
      // tie already joins the syllable (extraction r5, r69, r150).
      let needsSlur = false;
      for (let k = i; k < j - 1; k++) {
        const a1 = placed[k].ev;
        const b1 = placed[k + 1].ev;
        const tiedUnison = !!a1.tied && (a1.tied.type === 'start' || a1.tied.type === 'continue')
          && !!a1.pitch && !!b1.pitch
          && a1.pitch.step === b1.pitch.step && a1.pitch.octave === b1.pitch.octave && a1.pitch.alter === b1.pitch.alter;
        if (!tiedUnison) { needsSlur = true; break; }
      }
      runs.spans.push({ startIdx: i, endIdx: j - 1, id: e.id, slur: needsSlur && drawDerivedSlur });
      if (needsSlur && drawDerivedSlur) for (let k = i; k <= j - 1; k++) runs.slurredIdx.add(k);
    }
  }
  // N.113: the runs the SINGER marked, found by the same rule over the same
  // geometry. A run is one or more CONSECUTIVE marked notes following a note
  // that DRAWS a syllable; `pairings.ts`'s `melismaRuns` is the canonical
  // statement of that rule and the one under test on the map.
  //
  // IT RUNS SECOND AND OVERWRITES, on purpose: where a file melisma and a
  // singer's mark describe the same opening note, the singer's is the later
  // decision and the longer reach.
  //
  // A MARKED NOTE CANNOT OPEN A RUN, so pressing Melisma on the first note of
  // a piece draws nothing. That is a state the hand can produce and it is
  // reported rather than prevented: refusing the press needs a rule nobody
  // has ruled, and seating a syllable to anchor it would be Ilya creating a
  // melisma, which E.46 forbids.
  //
  // NO SLUR. `spans` is deliberately not extended: Gould r5 slurs a
  // melisma, but a slur is engraving Ilya would be adding to the singer's
  // score on their behalf, and the brief asks for the extender alone. DESK
  // DEFAULT, 2026-09-07.
  const marks = options.melismaPreview;
  if (marks && marks.size > 0) {
    for (let i = 0; i < placed.length; i++) {
      const e = placed[i].ev;
      if (e.type !== 'note' || marks.has(e.id)) continue;
      if (!drawnWord(e)) continue;
      let j = i + 1;
      let lastX: number | null = null;
      while (j < placed.length && placed[j].ev.type === 'note' && marks.has(placed[j].ev.id)) {
        lastX = placed[j].x;
        j++;
      }
      if (lastX !== null) {
        runs.endX.set(e.id, lastX);
      }
    }
  }
  return runs;
}
