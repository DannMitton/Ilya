/**
 * Sustain-test tests. `isLongSustain` was lifted here from apps/web's watch
 * list (§A.117) so the overlay engine and the watch list share one source of
 * truth. These cover the fermata path, the tempo/duration path, the ≥ 2.5 s
 * boundary, and the honest-silence cases (no tempo, tempo only after the note).
 */

import { describe, expect, it } from 'vitest';
import { isLongSustain, soundedNotes, SUSTAIN_SECONDS_THRESHOLD } from './sustain';
import type { NoteBase, TempoMarking, VocalLineEvent } from './types';

function note(opts: {
  measureIndex?: number;
  base?: NoteBase;
  dots?: number;
  fermata?: boolean;
}): VocalLineEvent {
  const base = opts.base ?? 'quarter';
  const dots = opts.dots ?? 0;
  // Whole-note fraction for the base (dots ignored for the fixture's simple cases).
  const denom: Record<NoteBase, number> = {
    breve: 1, whole: 1, half: 2, quarter: 4, eighth: 8,
    '16th': 16, '32nd': 32, '64th': 64, '128th': 128,
  };
  const num = base === 'breve' ? 2 : 1;
  return {
    id: 'n',
    type: 'note',
    measureIndex: opts.measureIndex ?? 0,
    rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } },
    duration: { base, dots, fraction: { numerator: num, denominator: denom[base] } },
    pitch: { step: 'A', octave: 4, alter: 0 },
    ...(opts.fermata ? { fermata: { shape: 'normal' } } : {}),
  };
}

function tempo(bpm: number, beatUnit: NoteBase = 'quarter', measureIndex = 0): TempoMarking {
  return { measureIndex, rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } }, bpm, beatUnit, beatUnitDots: 0 };
}

describe('isLongSustain', () => {
  it('a fermata is a long sustain regardless of tempo (even with no tempo)', () => {
    expect(isLongSustain(note({ fermata: true }), { tempoMarkings: [] })).toBe(true);
  });

  it('no fermata and no active tempo is not a sustain (honest silence, not a guess)', () => {
    expect(isLongSustain(note({}), { tempoMarkings: [] })).toBe(false);
  });

  it('a whole note at quarter = 60 is 4 s → a long sustain', () => {
    // whole = 4 quarter-beats; 4 beats × (60/60 s) = 4 s ≥ 2.5.
    expect(isLongSustain(note({ base: 'whole' }), { tempoMarkings: [tempo(60)] })).toBe(true);
  });

  it('a quarter note at quarter = 120 is 0.5 s → not a long sustain', () => {
    expect(isLongSustain(note({ base: 'quarter' }), { tempoMarkings: [tempo(120)] })).toBe(false);
  });

  it('exactly the 2.5 s threshold counts (>=): a half note at quarter = 48 is 2.5 s', () => {
    // half = 2 quarter-beats; 2 × (60/48) = 2.5 s.
    expect(isLongSustain(note({ base: 'half' }), { tempoMarkings: [tempo(48)] })).toBe(true);
    expect(SUSTAIN_SECONDS_THRESHOLD).toBe(2.5);
  });

  it('a tempo that begins AFTER the note is not active → not a sustain', () => {
    const later = tempo(60, 'quarter', 1); // measure 1, after the note in measure 0
    expect(isLongSustain(note({ measureIndex: 0, base: 'whole' }), { tempoMarkings: [later] })).toBe(false);
  });

  it("the singer's own tempo decides, over a printed mark and where nothing is printed", () => {
    // half = 2 quarter-beats: 1 s at 120, 3 s at 40.
    const half = note({ base: 'half' });
    const slow = { bpm: 40, beatUnit: 'quarter' as const, beatUnitDots: 0 };
    const fast = { bpm: 120, beatUnit: 'quarter' as const, beatUnitDots: 0 };
    expect(isLongSustain(half, { tempoMarkings: [tempo(120)] })).toBe(false);
    expect(isLongSustain(half, { tempoMarkings: [tempo(120)], singerTempo: slow })).toBe(true);
    expect(isLongSustain(half, { tempoMarkings: [], singerTempo: slow })).toBe(true);
    expect(isLongSustain(half, { tempoMarkings: [tempo(40)], singerTempo: fast })).toBe(false);
  });
});

describe('a note tied over a barline (N204-b-D6)', () => {
  const half = (id: string, measureIndex: number, type?: 'start' | 'continue' | 'stop', over: Partial<VocalLineEvent> = {}): VocalLineEvent =>
    ({ ...note({ base: 'half', measureIndex }), id, ...(type ? { tied: { type } } : {}), ...over });
  const at80 = { tempoMarkings: [tempo(80)] }; // a half note lasts 1.5 s
  const long = (line: VocalLineEvent[]) => [...soundedNotes(line).values()].map((ev) => isLongSustain(ev, at80));

  it('is as long as it sounds: two tied halves of 1.5 s are one note of 3 s', () => {
    expect(long([half('a', 0, 'start'), half('b', 1, 'stop')])).toEqual([true, true]);
    expect(long([half('a', 0), half('b', 1)])).toEqual([false, false]);
  });
  it('takes the fermata of any note in the chain', () => {
    const line = [half('a', 0, 'start'), half('b', 1, 'stop', { fermata: { shape: 'normal' } })];
    expect([...soundedNotes(line).values()].every((ev) => isLongSustain(ev, { tempoMarkings: [] }))).toBe(true);
  });
  it('ends at a rest, at another pitch, and at a new note', () => {
    const rest = half('r', 0, undefined, { type: 'rest', pitch: undefined });
    expect(long([half('a', 0, 'start'), rest, half('b', 1, 'stop')])).toEqual([false, false]);
    expect(long([half('a', 0, 'start'), half('b', 1, 'stop', { pitch: { step: 'B', octave: 4, alter: 0 } })])).toEqual([false, false]);
    expect(long([half('a', 0, 'start'), half('b', 1, 'stop'), half('c', 2)])).toEqual([true, true, false]);
  });
});
