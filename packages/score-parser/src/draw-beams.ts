/**
 * The beams of a system, and the direction of every stem.
 *
 * Groups are derived by beat, not read from the source (Dann's ruling,
 * 2026-07-12): `ParsedScore` carries no beam data, and the semantic stems
 * (open = down, close = up) would force breaks in an engraver's groups
 * wherever the timbre changes, so source beams could not be honoured
 * verbatim regardless.
 */
import { beatIndexOf } from './beam-beats';
import { INK } from './ink';
import { round2 } from './round2';
import { flagCount, type Placed, type StaffFrame } from './staff-frame';
import { isInnerTriplet } from './tuplet-bracket';
import type { VocalLineEvent } from './types';

const BEAM_GAP = 7;      // primitive-mode spacing between beam levels
const BEAM_STUB = 9;     // length of a partial (stub) beam
const MAX_BEAM_SLOPE = 0.18; // px of rise per px of run, clamped

/** The stem of a beamed note. `group` is the same object for every note of one beam. */
interface BeamStem {
  sx: number;
  tipY: number;
  up: boolean;
  group: object;
}

export interface Beams {
  stems: Map<string, BeamStem>;
  /** The beams' markup, drawn after the notes. */
  parts: string[];
}

interface BeamNote {
  id: string;
  x: number;
  noteY: number;
  flags: number;
  inner: boolean;
}

/**
 * Flagged notes, grouped by measure, beat, and timbre.
 *
 * A group needs at least two consecutive members; it breaks at rests,
 * barlines, beat boundaries, unanalysed notes, and timbre changes
 * (semantic stems make mixed-timbre beams impossible).
 */
export function layBeams(frame: StaffFrame, placed: readonly Placed[]): Beams {
  const { parsed, analyzed, o, yFor } = frame;
  const beams: Beams = { stems: new Map(), parts: [] };
  let group: BeamNote[] = [];
  // `undefined` means "no acoustic data, settle the direction positionally
  // at flush"; a boolean is a semantic direction already known per note.
  let groupUp: boolean | undefined = false;
  let groupKey = '';
  const flush = (): void => {
    if (group.length >= 2) layGroup(frame, beams, group, groupUp ?? positionalUp(group, o.staffMidY));
    group = [];
    groupKey = '';
  };

  for (const { ev, x: nx } of placed) {
    const a = ev.type === 'note' && ev.pitch ? analyzed.events[ev.id] : undefined;
    const flags = ev.type === 'note' ? flagCount(ev.duration.base) : 0;
    if (!ev.pitch || flags < 1) { flush(); continue; }
    const ts = parsed.measures[ev.measureIndex]?.timeSignature ?? { beats: 4, beatType: 4 };
    // Timbre stays in the key, so adjacent notes that disagree still break
    // the group and fall back to flags (Dann's ruling, 2026-07-12). An
    // unanalysed note has no timbre to disagree about, so it groups by
    // beat alone and the group's direction is settled at flush.
    const key = `${ev.measureIndex}|${beatIndexOf(ev.rhythmicPosition.fraction, ts)}|${a ? a.timbre : 'positional'}`;
    if (key !== groupKey) flush();
    groupKey = key;
    groupUp = a ? a.timbre === 'close' : undefined;
    group.push({ id: ev.id, x: nx, noteY: yFor(ev.pitch), flags, inner: isInnerTriplet(ev.duration.tuplet) });
  }
  flush();
  return beams;
}

/** One group's stems, and its beams at every level. */
function layGroup(frame: StaffFrame, beams: Beams, notes: BeamNote[], stemUp: boolean): void {
  const { smufl, ed, sp, M, stemLen, beamT } = frame;
  const beamLevelGap = smufl ? sp(ed!.beamThickness + ed!.beamSpacing) : BEAM_GAP;
  const dir = stemUp ? -1 : 1;
  const sxOf = (n: BeamNote): number => n.x + (stemUp ? M.stemHalfUp : M.stemHalfDown);
  const first = notes[0];
  const last = notes[notes.length - 1];
  const x0 = sxOf(first);
  const rawSlope = (last.noteY - first.noteY) / (sxOf(last) - x0);
  const slope = Math.max(-MAX_BEAM_SLOPE, Math.min(MAX_BEAM_SLOPE, rawSlope));
  // Anchor the beam so every stem in the group reaches the standard
  // length (r86); the slope then lengthens the rest.
  let anchor = stemUp ? Infinity : -Infinity;
  for (const n of notes) {
    const cand = n.noteY + dir * stemLen - slope * (sxOf(n) - x0);
    anchor = stemUp ? Math.min(anchor, cand) : Math.max(anchor, cand);
  }
  const beamY = (x: number): number => anchor + slope * (x - x0);
  for (const n of notes) {
    beams.stems.set(n.id, { sx: sxOf(n), tipY: beamY(sxOf(n)), up: stemUp, group: notes });
  }
  // Level 1 is the primary beam; higher levels draw as runs of two or
  // more, or as stubs on singletons (a stub points at its left
  // neighbour when it has one, otherwise right).
  const maxFlags = Math.max(...notes.map((n) => n.flags));
  for (let level = 1; level <= maxFlags; level++) {
    const yOff = (level - 1) * beamLevelGap * -dir; // step toward the noteheads
    let i = 0;
    while (i < notes.length) {
      if (notes[i].flags < level) { i++; continue; }
      let j = i;
      while (j + 1 < notes.length && notes[j + 1].flags >= level && (level === 1 || notes[j].inner === notes[j + 1].inner)) j++; // an inner triplet's own beams stop at its ends
      let xa: number;
      let xb: number;
      if (j > i) {
        xa = sxOf(notes[i]);
        xb = sxOf(notes[j]);
      } else if (level > 1) {
        const sx = sxOf(notes[i]);
        xa = i > 0 ? sx - BEAM_STUB : sx;
        xb = i > 0 ? sx : sx + BEAM_STUB;
      } else {
        i = j + 1;
        continue;
      }
      beams.parts.push(`<line x1="${xa}" y1="${round2(beamY(xa) + yOff)}" x2="${xb}" y2="${round2(beamY(xb) + yOff)}" stroke="${INK}" stroke-width="${beamT}" data-beam-level="${level}"/>`);
      i = j + 1;
    }
  }
}

/**
 * Gould's positional direction for a group with no acoustic data: the
 * note furthest from the middle line decides, and an equidistant group
 * takes down-stems (r84; r85's no-clear-case convention; r91). One
 * direction serves the whole group, so a beat-group never splits for
 * position alone (r92). Semantic direction is the only thing that can
 * disagree within a beat, and that case still breaks the group above.
 *
 * INFERENCE, gap named: Gould's own beamed-group stem page (p. 24) is
 * missing from our extraction, and r102's furthest-from-the-middle-line
 * rule is stated for chords.
 */
function positionalUp(notes: BeamNote[], staffMidY: number): boolean {
  let furthest = notes[0];
  for (const n of notes) {
    if (Math.abs(n.noteY - staffMidY) > Math.abs(furthest.noteY - staffMidY)) furthest = n;
  }
  return furthest.noteY > staffMidY; // below the middle line → up-stem
}

/**
 * Stem direction for one note, and the SINGLE source of truth for it:
 * semantics first, then a beamed note's group direction, then Gould's
 * positional default. Every consumer must call this rather than restate
 * the precedence, or the two copies drift and a stem silently stops
 * meaning what the legend says it means.
 */
export function stemUpFor(frame: StaffFrame, beams: Beams, ev: VocalLineEvent, noteY: number): boolean {
  const a = ev.pitch ? frame.analyzed.events[ev.id] : undefined;
  const beamed = beams.stems.get(ev.id);
  return a ? a.timbre === 'close' : beamed ? beamed.up : noteY > frame.o.staffMidY;
}
