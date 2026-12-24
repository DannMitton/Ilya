/**
 * Overlay engine tests.
 *
 * A hand-built `ParsedScore` with pitches chosen so every acoustic branch
 * is hit with numbers verified by hand (turning pitch = fR1/2; open below /
 * close above; crossing within a semitone of fR1; positional range and
 * passaggio). This is the "one note end-to-end" milestone the plan called
 * for, generalised across a handful of notes.
 *
 * Sandbox note: runs via the node vitest shim; authoritative run is
 * `pnpm --filter @ilya/score-parser test`.
 */

import { describe, expect, it } from 'vitest';
import {
  analyzeScore,
  scoreContentId,
  type VowelResolver,
} from './overlay-engine';
import { hzToPitch, pitchToHz } from './pitch';
import type {
  Fraction,
  Measure,
  ParsedScore,
  Pitch,
  VocalLineEvent,
} from './types';
import type { VoiceProfileSnapshot } from './analysis-types';

// ── Fixture builders ───────────────────────────────────────────────

const QUARTER: Fraction = { numerator: 1, denominator: 4 };

function note(id: string, pitch: Pitch | null, vowel?: string): VocalLineEvent {
  return {
    id,
    type: pitch ? 'note' : 'rest',
    measureIndex: 0,
    rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } },
    duration: { base: 'quarter', dots: 0, fraction: QUARTER },
    ...(pitch ? { pitch } : {}),
    ...(vowel ? { syllable: { id: `s-${id}`, text: vowel, type: 'whole', verseNumber: 1, wordContext: vowel } } : {}),
  };
}

function buildScore(events: VocalLineEvent[]): ParsedScore {
  const measure: Measure = {
    index: 0,
    number: '1',
    timeSignature: { beats: 4, beatType: 4 },
    keySignature: { fifths: -1 },
    expectedDuration: { numerator: 1, denominator: 1 },
  };
  return {
    source: { format: 'mnx', fidelity: 'native', origin: 'mnx-direct', sourceWarnings: [] },
    vocalPart: { partId: 'P1', partName: 'Voice' },
    measures: [measure],
    keySignatures: [{ measureIndex: 0, signature: { fifths: -1 } }],
    timeSignatures: [{ measureIndex: 0, signature: { beats: 4, beatType: 4 } }],
    tempoMarkings: [],
    vocalLine: events,
  };
}

// A low-male-voice-ish profile with round fR1 numbers for hand-checkable math.
const profile: VoiceProfileSnapshot = {
  fR1: { a: 600, i: 300, u: 320 },
  range: { lowest: { step: 'C', octave: 2, alter: 0 }, highest: { step: 'C', octave: 5, alter: 0 } },
  tessitura: { low: { step: 'G', octave: 2, alter: 0 }, high: { step: 'C', octave: 4, alter: 0 } },
  passaggio: { primo: { step: 'D', octave: 3, alter: 0 }, secondo: { step: 'G', octave: 3, alter: 0 } },
  label: 'bass',
};

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });
const bySyllable: VowelResolver = (e) => e.syllable?.text;

// E3=165 Hz, A4=440, D5≈587; profile turning for 'a' = 300 Hz (≈ D4), for 'i' = 150 Hz (≈ D3).
const fixture = buildScore([
  note('n1', P('E', 3), 'a'), // open, in passaggio, in tessitura
  note('n2', P('A', 4), 'i'), // close, above passaggio, in-range (above tessitura)
  note('n3', P('D', 5), 'a'), // close, crossing (≈fR1 600), out-of-range
  note('n4', null), // rest → omitted
  note('n5', P('D', 4), 'e'), // 'e' not in profile fR1 → omitted
]);

describe('overlay engine: pitch/frequency helpers', () => {
  it('converts pitch to Hz (A4 = 440, E3 ≈ 165)', () => {
    expect(pitchToHz(P('A', 4))).toBeCloseTo(440, 3);
    expect(pitchToHz(P('E', 3))).toBeCloseTo(164.81, 1);
  });
  it('finds the nearest pitch to a frequency (300 Hz ≈ D4)', () => {
    expect(hzToPitch(300)).toEqual({ step: 'D', octave: 4, alter: 0 });
    expect(hzToPitch(150)).toEqual({ step: 'D', octave: 3, alter: 0 });
  });
});

describe('overlay engine: analyzeScore', () => {
  const analyzed = analyzeScore(fixture, profile, bySyllable, { generatedAt: '2026-07-12T00:00:00.000Z' });

  it('omits rests and notes whose vowel has no fR1 in the profile', () => {
    expect(Object.keys(analyzed.events).sort()).toEqual(['n1', 'n2', 'n3']);
  });

  it('places the turning pitch an octave below fR1 for the note\'s vowel', () => {
    // 'a' fR1 600 → turning 300 Hz ≈ D4; 'i' fR1 300 → turning 150 Hz ≈ D3.
    expect(analyzed.events.n1.turningPitch).toEqual({ step: 'D', octave: 4, alter: 0 });
    expect(analyzed.events.n2.turningPitch).toEqual({ step: 'D', octave: 3, alter: 0 });
  });

  it('forecasts open below the turning pitch and close above', () => {
    expect(analyzed.events.n1.timbre).toBe('open'); // E3 165 < 300
    expect(analyzed.events.n2.timbre).toBe('close'); // A4 440 > 150
    expect(analyzed.events.n3.timbre).toBe('close'); // D5 587 > 300
  });

  it('flags a crossing only when fo sits within a semitone of fR1', () => {
    expect(analyzed.events.n1.crossing).toBe(false); // 165 vs 600
    expect(analyzed.events.n2.crossing).toBe(false); // 440 vs 300
    expect(analyzed.events.n3.crossing).toBe(true); // 587 vs 600 (≈ −38 cents)
  });

  it('flags aboveFirstResonance when fo sits above fR1 (the whoop side)', () => {
    expect(analyzed.events.n1.aboveFirstResonance).toBe(false); // E3 165 < fR1 600 ('a')
    expect(analyzed.events.n2.aboveFirstResonance).toBe(true); // A4 440 > fR1 300 ('i')
    expect(analyzed.events.n3.aboveFirstResonance).toBe(false); // D5 587 < fR1 600 ('a')
  });

  it('marks passaggio position (D3–G3 band)', () => {
    expect(analyzed.events.n1.inPassaggio).toBe(true); // E3 165 in [147,196]
    expect(analyzed.events.n2.inPassaggio).toBe(false); // A4 440
    expect(analyzed.events.n3.inPassaggio).toBe(false); // D5 587
  });

  it('forecasts range status against tessitura and absolute range', () => {
    expect(analyzed.events.n1.rangeStatus).toBe('in-tessitura'); // E3 within G2–C4
    expect(analyzed.events.n2.rangeStatus).toBe('in-range'); // A4 above tessitura, within range
    expect(analyzed.events.n3.rangeStatus).toBe('out-of-range'); // D5 above C5
  });

  it('carries the resolved vowel and defaults phonationBreak to false', () => {
    expect(analyzed.events.n1.vowel).toBe('a');
    expect(analyzed.events.n1.phonationBreak).toBe(false);
    expect(analyzed.events.n1.vowelModification).toBeUndefined();
  });

  it('summarises the song globally (range, passaggio carried, key/time)', () => {
    expect(analyzed.global.range).toEqual({
      lowest: { step: 'E', octave: 3, alter: 0 },
      highest: { step: 'D', octave: 5, alter: 0 },
    });
    expect(analyzed.global.passaggio).toEqual(profile.passaggio);
    expect(analyzed.global.keyFifths).toBe(-1);
    expect(analyzed.global.timeSignature).toBe('4/4');
  });

  it('pins generatedAt and produces a stable content id', () => {
    expect(analyzed.generatedAt).toBe('2026-07-12T00:00:00.000Z');
    expect(analyzed.sourceScoreId).toMatch(/^[0-9a-f]{8}$/);
    expect(analyzeScore(fixture, profile, bySyllable).sourceScoreId).toBe(analyzed.sourceScoreId);
  });

  it('changes the content id when the ground truth changes', () => {
    const other = buildScore([note('n1', P('F', 3), 'a')]);
    expect(scoreContentId(other)).not.toBe(scoreContentId(fixture));
  });

  it('deep-copies the calibration snapshot (later profile edits do not leak in)', () => {
    const mutable: VoiceProfileSnapshot = JSON.parse(JSON.stringify(profile));
    const a = analyzeScore(fixture, mutable, bySyllable);
    mutable.fR1.a = 999;
    if (mutable.passaggio) mutable.passaggio.primo.octave = 9; // profile is complete: always defined here
    expect(a.calibrationSnapshot.fR1.a).toBe(600);
    expect(a.calibrationSnapshot.passaggio?.primo.octave).toBe(3);
  });

  it('copies every field of the profile, where each value came from and the intake among them (N204-b-D9)', () => {
    const full: VoiceProfileSnapshot = {
      ...profile, fR2: { a: 1100 }, fR1Source: { a: 'sung' }, fR2Source: { a: 'surrogate' },
      intake: { top: 4, topics: { low: false } }, label: 'bass',
    };
    const a = analyzeScore(fixture, full, bySyllable);
    expect(a.calibrationSnapshot).toEqual(full);
    full.fR1Source!.a = 'derived';
    full.intake!.topics!.low = true;
    expect(a.calibrationSnapshot.fR1Source?.a).toBe('sung');
    expect(a.calibrationSnapshot.intake?.topics?.low).toBe(false);
  });
});

describe('overlay engine: melisma carries the sustained vowel', () => {
  it('analyses a syllable-less note when the resolver supplies the operative vowel', () => {
    const score = buildScore([
      note('m1', P('E', 3), 'a'),
      note('m2', P('F', 3)), // melisma: no syllable of its own
    ]);
    // The app-side resolver carries the sustained vowel across the melisma.
    const carry: VowelResolver = (e) => (e.id === 'm2' ? 'a' : e.syllable?.text);
    const a = analyzeScore(score, profile, carry);
    expect(Object.keys(a.events).sort()).toEqual(['m1', 'm2']);
    expect(a.events.m2.vowel).toBe('a');
    expect(a.events.m2.turningPitch).toEqual({ step: 'D', octave: 4, alter: 0 });
  });
});

// Dann ruled 2026-07-15 (Option A): a dimension the singer never provided is
// genuinely absent, not defaulted to a negative finding. `undefined` means
// "not assessed"; it must never read as `false` or a settled range status.
describe('overlay engine: absent dimensions are not assessed, not negative findings', () => {
  it('omits rangeStatus and inPassaggio entirely when the whole profile has no range, tessitura, or passaggio', () => {
    // fR1 must cover every vowel the fixture sings ('a' and 'i'), or the engine
    // omits those events entirely (no fR1 → no forecast) and there is nothing
    // to assert absence on.
    const bare: VoiceProfileSnapshot = { fR1: profile.fR1 };
    const a = analyzeScore(fixture, bare, bySyllable);
    for (const id of ['n1', 'n2', 'n3']) {
      expect(a.events[id].rangeStatus).toBeUndefined();
      expect(a.events[id].inPassaggio).toBeUndefined();
      expect('rangeStatus' in a.events[id]).toBe(false);
      expect('inPassaggio' in a.events[id]).toBe(false);
    }
  });

  it('assesses range without tessitura: in-tessitura never fires, but out-of-range and in-range still do', () => {
    const rangeOnly: VoiceProfileSnapshot = { fR1: profile.fR1, range: profile.range };
    const a = analyzeScore(fixture, rangeOnly, bySyllable);
    expect(a.events.n1.rangeStatus).toBe('in-range'); // E3: would be in-tessitura with tessitura present
    expect(a.events.n2.rangeStatus).toBe('in-range');
    expect(a.events.n3.rangeStatus).toBe('out-of-range'); // D5 still above C5
    expect(a.events.n1.inPassaggio).toBeUndefined(); // no passaggio supplied
  });

  it('assesses passaggio independently of range and tessitura', () => {
    const passaggioOnly: VoiceProfileSnapshot = { fR1: profile.fR1, passaggio: profile.passaggio };
    const a = analyzeScore(fixture, passaggioOnly, bySyllable);
    expect(a.events.n1.inPassaggio).toBe(true); // E3 165 in [147,196]
    expect(a.events.n2.inPassaggio).toBe(false);
    expect(a.events.n1.rangeStatus).toBeUndefined(); // no range supplied
  });

  it('omits global.passaggio and calibrationSnapshot.passaggio when the profile has none', () => {
    const noPassaggio: VoiceProfileSnapshot = { fR1: { a: 600 }, range: profile.range, tessitura: profile.tessitura };
    const a = analyzeScore(fixture, noPassaggio, bySyllable);
    expect(a.global.passaggio).toBeUndefined();
    expect(a.calibrationSnapshot.passaggio).toBeUndefined();
    expect('passaggio' in a.global).toBe(false);
    expect('passaggio' in a.calibrationSnapshot).toBe(false);
  });

  it('a complete profile is unaffected: the full three-way rangeStatus branch still runs', () => {
    const a = analyzeScore(fixture, profile, bySyllable);
    expect(a.events.n1.rangeStatus).toBe('in-tessitura');
    expect(a.events.n2.rangeStatus).toBe('in-range');
    expect(a.events.n3.rangeStatus).toBe('out-of-range');
  });
});

// ── The [o]→[ɑ] cover exposure predicate (sustainedCeilingExposure) ──
//
// Three gates, all in the pure math: close timbre + at-or-above the declared
// ceiling + a long sustain (§A.117). Ceiling set to E4 (Mitton's measured
// ceiling, §A.180), so the exemplar sits AT it, not above.

describe('overlay engine: [o] cover exposure (sustainedCeilingExposure)', () => {
  // 'o' fR1 489 → turning ≈ 244.5 Hz (B3), so a ceiling-region note is close.
  // 'ɛ' fR1 900 → turning 450 Hz (above E4), so E4 on 'ɛ' is OPEN (fails gate 1).
  const coverProfile: VoiceProfileSnapshot = {
    fR1: { o: 489, ɛ: 900 },
    range: { lowest: P('C', 2), highest: P('E', 4) }, // ceiling E4 ≈ 329.6 Hz
    tessitura: { low: P('G', 2), high: P('C', 4) }, // so E4 reads in-range, not in-tessitura
    label: 'bass',
  };
  const fermata = (e: VocalLineEvent): VocalLineEvent => ({ ...e, fermata: { shape: 'normal' } });
  const analyze = (e: VocalLineEvent, profile = coverProfile) =>
    analyzeScore(buildScore([e]), profile, bySyllable, { generatedAt: 'T' }).events[e.id];

  it('fires when all three gates hold: close [o] sustained at the ceiling (E4)', () => {
    const a = analyze(fermata(note('x', P('E', 4), 'o')));
    expect(a.timbre).toBe('close');
    expect(a.sustainedCeilingExposure).toBe(true);
    // Load-bearing: it fires AT the ceiling, where rangeStatus is NOT out-of-range.
    expect(a.rangeStatus).toBe('in-range');
    expect(a.rangeStatus).not.toBe('out-of-range');
  });

  it('does NOT fire without the sustain gate: close [o] at the ceiling but a plain quarter (no tempo, no fermata)', () => {
    const a = analyze(note('x', P('E', 4), 'o'));
    expect(a.timbre).toBe('close');
    expect(a.sustainedCeilingExposure).toBe(false);
  });

  it('does NOT fire below the ceiling: a sustained close [o] at C4 (under E4)', () => {
    const a = analyze(fermata(note('x', P('C', 4), 'o')));
    expect(a.timbre).toBe('close'); // C4 262 > turning 244.5
    expect(a.sustainedCeilingExposure).toBe(false);
  });

  it('does NOT fire in open timbre: a sustained [ɛ] at the ceiling reads open, so gate 1 fails', () => {
    const a = analyze(fermata(note('x', P('E', 4), 'ɛ')));
    expect(a.timbre).toBe('open'); // E4 329.6 < turning 450
    expect(a.sustainedCeilingExposure).toBe(false);
  });

  it('also fires ABOVE the ceiling (at-or-above): a sustained close [o] at F4, and rangeStatus is out-of-range there', () => {
    const a = analyze(fermata(note('x', P('F', 4), 'o')));
    expect(a.sustainedCeilingExposure).toBe(true);
    expect(a.rangeStatus).toBe('out-of-range');
  });

  it('is omitted entirely when the profile carried no range (ceiling gate unassessable, Option A)', () => {
    const noRange: VoiceProfileSnapshot = { fR1: { o: 489 } };
    const a = analyze(fermata(note('x', P('E', 4), 'o')), noRange);
    expect(a.sustainedCeilingExposure).toBeUndefined();
    expect('sustainedCeilingExposure' in a).toBe(false);
  });
});

describe('overlay engine: a tied note at the ceiling (N204-b-D6)', () => {
  it('counts as one long note, on both sides of the barline', () => {
    const E4: Pitch = { step: 'E', octave: 4, alter: 0 };
    const half = { base: 'half' as const, dots: 0, fraction: { numerator: 1, denominator: 2 } };
    const voice: VoiceProfileSnapshot = { fR1: { o: 451 }, range: { lowest: { step: 'E', octave: 2, alter: 0 }, highest: E4 } };
    const exposed = (tied: boolean) => {
      const score = buildScore([
        { ...note('a', E4, 'o'), duration: half, ...(tied ? { tied: { type: 'start' as const } } : {}) },
        { ...note('b', E4), duration: half, ...(tied ? { tied: { type: 'stop' as const } } : {}) },
      ]);
      score.tempoMarkings = [{ measureIndex: 0, rhythmicPosition: { fraction: { numerator: 0, denominator: 1 } }, bpm: 80, beatUnit: 'quarter', beatUnitDots: 0 }];
      const { events } = analyzeScore(score, voice, () => 'o');
      return [events.a.sustainedCeilingExposure, events.b.sustainedCeilingExposure];
    };
    expect(exposed(true)).toEqual([true, true]);
    expect(exposed(false)).toEqual([false, false]);
  });
});
