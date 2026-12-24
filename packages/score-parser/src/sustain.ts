/**
 * The long-sustain test (§A.117), lifted from apps/web's watch list into the
 * pure score-parser package so the overlay engine can compute it too.
 *
 * A note is a "long sustain" when it carries a fermata, or when its sounding
 * length at the active tempo is at least `SUSTAIN_SECONDS_THRESHOLD` seconds.
 * The overlay engine reads this as one of the three gates of the `[o]→[ɑ]`
 * cover exposure predicate (`AnalyzedEvent.sustainedCeilingExposure`: close
 * timbre + at-or-above ceiling + long sustain); the watch list's own sustain
 * tier (§A.150) reads the same test. This is the single source of truth, so
 * the two cannot drift (the watch list imports it back — a de-duplication).
 *
 * SOURCED §A.117 (Dann): a sustain is `duration.fraction` × the bpm active at
 * the note ≥ 2.5 s, OR a fermata; silent (false) when neither. Pure and
 * dependency-free, so it unit-tests the way the rest of the package does.
 *
 * Tags: SOURCED (a ruling or a value), INFERENCE (derived), JUDGEMENT (a
 * build-time default, Dann rules).
 */

import { fracCompare, fractionToNumber, ZERO } from './fraction';
import { noteLength } from './note-values';
import type { ParsedScore, TempoMarking, VocalLineEvent } from './types';

/** Sustain threshold in seconds. SOURCED §A.117 (≥ 2.5 s OR a fermata). */
export const SUSTAIN_SECONDS_THRESHOLD = 2.5;

/** aPos ≤ bPos over (measureIndex, fraction), fraction by cross-multiply (types.ts). */
function positionLE(
  aMeasure: number,
  aFrac: { numerator: number; denominator: number },
  bMeasure: number,
  bFrac: { numerator: number; denominator: number },
): boolean {
  if (aMeasure !== bMeasure) return aMeasure < bMeasure;
  return fracCompare(aFrac, bFrac) <= 0;
}

/**
 * The tempo marking active AT this note: the latest marking whose position is
 * ≤ the note's own (measureIndex, rhythmicPosition). Null when no marking
 * precedes the note (then a duration-sustain cannot be asserted; only a
 * fermata flags, which is honest — no tempo was given).
 */
function activeTempoAt(tempos: TempoMarking[], ev: VocalLineEvent): TempoMarking | null {
  let best: TempoMarking | null = null;
  for (const t of tempos) {
    if (
      !positionLE(
        t.measureIndex,
        t.rhythmicPosition.fraction,
        ev.measureIndex,
        ev.rhythmicPosition.fraction,
      )
    )
      continue;
    if (
      best === null ||
      positionLE(
        best.measureIndex,
        best.rhythmicPosition.fraction,
        t.measureIndex,
        t.rhythmicPosition.fraction,
      )
    )
      best = t;
  }
  return best;
}

/** The note's sounding length in seconds, or null when no tempo is active. */
function noteSeconds(ev: VocalLineEvent, tempos: TempoMarking[]): number | null {
  const t = activeTempoAt(tempos, ev);
  if (t === null) return null;
  const beatWholeNotes = fractionToNumber(noteLength(t.beatUnit, t.beatUnitDots));
  const durWholeNotes = fractionToNumber(ev.duration.fraction);
  const beats = durWholeNotes / beatWholeNotes;
  return beats * (60 / t.bpm);
}

/**
 * A long sustain: a fermata, or ≥ 2.5 s by the tempo in force (§A.117).
 *
 * THE SINGER'S OWN TEMPO TOPS THE PRINTED MARKS, as it does in the tempo seam
 * (`tempo-seam.ts`, precedence 1): the control tells her "Your tempo. Every
 * figure follows." The whole score is asked for, not its marks alone, so no
 * caller can leave her tempo out (N.204, entry 15, step 2). Until then the cover
 * advice and the watch list read the printed marks, and could be silent about a
 * note INSIGHTS called sustained.
 */
export function isLongSustain(ev: VocalLineEvent, score: Pick<ParsedScore, 'tempoMarkings' | 'singerTempo'>): boolean {
  if (ev.fermata !== undefined) return true;
  const tempos: TempoMarking[] = score.singerTempo
    ? [{ ...score.singerTempo, measureIndex: 0, rhythmicPosition: { fraction: ZERO } }]
    : score.tempoMarkings;
  const s = noteSeconds(ev, tempos);
  return s !== null && s >= SUSTAIN_SECONDS_THRESHOLD;
}
