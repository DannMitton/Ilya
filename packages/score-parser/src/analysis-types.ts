/**
 * The analysis model — the `AnalyzedScore` overlay.
 *
 * Source of record: `shane-analysis-model-spec_2026-07-12.md` (LOCKED with
 * Dann for the §7.2 dimensions and the forecast-not-declaration principle,
 * and Kimi for the overlay architecture). This is a separate, non-destructive
 * layer keyed by `VocalLineEvent.id`; it never mutates `ParsedScore` (the
 * ground truth). Wiping `events` and re-running the overlay engine is free.
 *
 * Founding principle (Dann, 2026-07-12; worded as Insights by Dann,
 * 2026-09-27): **Insights forecasts, it does not declare.** Every field here is a *forecast* derived from the singer's
 * measured resonance profile applied to the score — where the timbre will
 * probably turn, where the passaggio is likely to fall — never a
 * measurement of the singer's larynx or performance. Registration in
 * particular is represented only *positionally* (`inPassaggio` + the global
 * band), because Ilya measures resonance, not the laryngeal source
 * (Roubeau's M0–M3 and Herbst & Švec's register/adduction plane describe a
 * layer Ilya does not observe). The M-schema is taught in the Learn
 * glossary, not asserted per note.
 */

import type { Pitch } from './types';

/**
 * A deep-copied snapshot of the singer's calibrated profile at the moment
 * an overlay is generated (Kimi: never a reference, so a later
 * recalibration cannot retroactively alter an already-analysed score).
 * This is the minimal shape the overlay engine reads; the app adapts its
 * fuller `VoiceProfile` into this.
 *
 * Provenance of the `fR` values (§A.164): these are fry-derived vocal-tract
 * RESONANCE estimates, not measured formants. The calibration captures them via vocal fry
 * (Titze/Walker/Maxfield), whose densely spaced harmonics sample the tract's
 * transfer function with minimal source-filter interaction, so the LTAS peaks
 * read the tract's own resonances. They are `fRn` in the Titze-consensus sense
 * (Titze 2015/2016), kept distinct from the sung formant, which coincides with
 * a resonance only when a harmonic lands on it.
 */
export interface VoiceProfileSnapshot {
  /**
   * Per-vowel first-resonance frequency in Hz, keyed by IPA vowel
   * (`'i'`, `'ɛ'`, `'a'`, `'o'`, `'u'`, …). The singer's measured (or
   * derived) fR1 values; the analysis reads these to place the pitch of
   * turning (an octave below fR1) and the fR1/fo crossing.
   */
  fR1: Record<string, number>;

  /**
   * Per-vowel second-resonance frequency in Hz, keyed by IPA vowel, when
   * the singer's fR2 was measured with usable quality. Absent for a vowel
   * whose fR2 read was `absent` or implausible: genuine absence, so any
   * fR2-based mark degrades to nothing rather than guessing. Higher voices
   * whose fundamental reaches the second resonance read these; a low voice
   * may carry fR2 values no event ever reaches, which is honest and inert.
   */
  fR2?: Record<string, number>;

  /**
   * Where each vowel's fR1 came from, keyed as `fR1` is (QUEUE row 12). Dann,
   * 2026-09-16 (`docs/memory/INBOX.md:179`): Ilya operates on a complete set
   * of Grayson's ten sung vowels; any gap is filled from Bozeman's values,
   * FLAGGED, and placed on a continuum, so the profile is a hybrid of sung,
   * derived, and surrogate values. This is the flag's channel. `'sung'`: the
   * singer's own measured reading. `'derived'`: computed from the singer's
   * anchors (`derivations.ts`). `'surrogate'`: a value from Bozeman's table;
   * written by `analyze-score-adapter.ts` where a vowel has no sung or derived value.
   * Optional, so a snapshot built elsewhere need not carry it.
   */
  fR1Source?: Record<string, 'sung' | 'derived' | 'surrogate'>;

  /** Where each vowel's fR2 came from, keyed as `fR2` is; as `fR1Source`. */
  fR2Source?: Record<string, 'sung' | 'derived' | 'surrogate'>;

  /**
   * The singer's absolute range (lowest and highest singable pitch).
   * Absent when the singer skipped the wizard phase that supplies it:
   * genuine absence, not a permissive default (Dann, 2026-07-15, Option A).
   */
  range?: { lowest: Pitch; highest: Pitch };

  /**
   * The singer's comfortable tessitura. Absent when not provided; see
   * `range` above.
   */
  tessitura?: { low: Pitch; high: Pitch };

  /**
   * The forecast zona di passaggio band: the primo and secondo passaggio
   * pitches for this voice (from voice-type norms and the profile). A
   * forecast, not a measured boundary. Absent when not provided; see
   * `range` above.
   */
  passaggio?: { primo: Pitch; secondo: Pitch };

  /**
   * N.172: the singer's own answers to the Insights intake. Absent when the
   * singer never opened the panel, and every question inside it is optional
   * too: an absent answer is a skip, which counts as point 3, and "not sure"
   * counts as point 2 (Dann, 2026-09-24 23:22 and 23:37). Stored, because
   * they are the singer's statements; the comments they move are computed.
   */
  intake?: IntakeAnswers;

  /** Optional label carried through for the citation block (e.g. voice type). */
  label?: string;
}

/** One answer on the intake's five-point scale, or "not sure". */
export type IntakePoint = 1 | 2 | 3 | 4 | 5 | 'not-sure';

/**
 * N.172's intake, as ratified by Dann 2026-09-25 (English 14:32 to 14:45,
 * French 14:46 to 14:51). The question numbers are the ratified ones.
 */
export interface IntakeAnswers {
  /** Q1: the top of the voice, around and above the secondo passaggio. */
  top?: IntakePoint;
  /** Q2: the bottom of the range. */
  bottom?: IntakePoint;
  /** Q3: moving through the passaggi. */
  passaggi?: IntakePoint;
  /** Q4: long, sustained notes. */
  sustained?: IntakePoint;
  /** Q5: soft singing up high. */
  softHigh?: IntakePoint;
  /** Q7: comfort with voice acoustics terms; sets the register of the visible line. */
  acoustics?: IntakePoint;
  /**
   * Q6: what Insights comments on. Every topic is on unless it is `false`
   * here, so an absent map means all six are checked (Dann, 14:31).
   */
  topics?: Partial<Record<IntakeTopic, boolean>>;
  /** "How comments appear": two suggestions with the rest a tap away (default), or all of them. */
  suggestions?: 'two' | 'all';
  /** "Include imagery and metaphor cues". On unless `false`. */
  imagery?: boolean;
}

/** Q6's six moments, in the ratified order. */
export type IntakeTopic = 'high' | 'low' | 'passaggi' | 'sustained' | 'softHigh' | 'other';

/** The non-destructive analysis overlay for one parsed score. */
export interface AnalyzedScore {
  /** Content-addressable id of the `ParsedScore` this analyses (stale-detect + cache). */
  sourceScoreId: string;

  /** ISO 8601 timestamp of generation. */
  generatedAt: string;

  /** Deep copy of the profile at generation time. */
  calibrationSnapshot: VoiceProfileSnapshot;

  /** Per-event analysis, keyed by `VocalLineEvent.id`. Rests and vowel-less notes are omitted. */
  events: Record<string, AnalyzedEvent>;

  /** Song-level context. */
  global: AnalyzedGlobal;
}

export interface AnalyzedGlobal {
  /** The song's demands: its lowest and highest sung pitch. */
  range: { lowest: Pitch; highest: Pitch };

  /** Where the melody mostly sits (a percentile band of the sung pitches). */
  tessitura: { low: Pitch; high: Pitch };

  /**
   * The singer's forecast passaggio band, carried from the profile for
   * overlay display. Absent when the profile carried no passaggio.
   */
  passaggio?: { primo: Pitch; secondo: Pitch };

  /** Fifths of the initial key signature (from ParsedScore). */
  keyFifths: number;

  /** Initial time signature, `beats/beatType` (e.g. `'3/4'`). */
  timeSignature: string;
}

/**
 * Per-note forecast. Every field is derived from the profile applied to the
 * score; none is a measurement of the singer.
 */
export interface AnalyzedEvent {
  /** Matches `VocalLineEvent.id`. */
  eventId: string;

  // ── Acoustic marks (values: Mitton 2020 Table 5.3 / §5.3.3; concept: Bozeman vowel migration; demonstrated in Mitton 2020 Appendix B; all from fR1) ──
  /** Likely timbre: `'open'` below the turning pitch, `'close'` above. Stem down = open, up = close. */
  timbre: 'open' | 'close';

  /** The pitch of turning between open and close for this note's vowel: an octave below fR1. Grey stemless notehead. */
  turningPitch: Pitch;

  /** A forecast fR1/fo crossing (the sung fundamental sits within a semitone of fR1). Red squircle. */
  crossing: boolean;

  /**
   * Content-free ladder fact: the sung fundamental fo sits ABOVE the vowel's
   * first resonance fR1 (fo > fR1), the whoop side of the crossing. Distinct
   * from `crossing` (fo within a semitone of fR1) and from `timbre` (which
   * turns an octave lower, at 2·fo = fR1). Names no vowel and prescribes
   * nothing; the advice resolver reads it to separate the whoop regime (open
   * and let fR1 track fo) from the turned-over-but-below-crossing regime, so
   * `OPEN_TRACKING` fires only on the former and the male turnover case only on
   * the latter (§A.190). Always assessed (an event exists only where fR1 is
   * known), so non-optional, like `timbre`/`crossing`.
   */
  aboveFirstResonance: boolean;

  /**
   * This note's vowel's fR1 is a placeholder (`fR1Source` reads `'surrogate'`,
   * QUEUE row 17), so its timbre, turning pitch, and crossing rest on a value
   * the singer never sang. Set only when true. The renderer draws the marks
   * that rest on it dashed (QUEUE row 69; Dann 2026-10-11, `OPEN.md` "STAND-INS
   * ARE LABELLED"). Lane 162: a synthetic vowel (`'derived'`, [ɨ ɪ ʌ] once the
   * seven core vowels are recorded) is drawn dashed too.
   */
  placeholder?: true;

  // ── Diction mark (Grayson; Dann's '#') ──
  /**
   * Intentional legato interruption on the first note of the pair, for
   * emphasis or comprehension. Interpretive and user-editable; the overlay
   * engine defaults it to `false` and the diction layer / correction UI
   * sets it. Not derived from fR1.
   */
  phonationBreak: boolean;

  // ── Position relative to the singer's voice (forecast) ──
  /**
   * The note's pitch falls within the forecast zona di passaggio band.
   * `undefined` means the singer's profile carried no passaggio, so the
   * note was never assessed: not the same as `false`, which would claim
   * the note was checked and cleared.
   */
  inPassaggio?: boolean;

  /**
   * Where the note sits relative to the singer's tessitura and absolute
   * range. `undefined` means the singer's profile carried no range, so the
   * note was never assessed.
   */
  rangeStatus?: 'in-tessitura' | 'in-range' | 'out-of-range';

  /**
   * The three-gate exposure forecast the `[o]→[ɑ]` cover trigger reads
   * (§A.179, RULED Option B): this note is in `close` timbre AND carried at or
   * above the singer's declared range ceiling (top-N with N = 0, Dann
   * 2026-07-21) AND a long sustain (§A.117, `isLongSustain`). Content-free — it
   * names no vowel and prescribes nothing; the sourced `[o]→[ɑ]` content and
   * copy live in the advice resolver, which ANDs this with `vowel === 'o'`.
   *
   * `undefined` when the singer's profile carried no range, so the ceiling gate
   * could not be assessed: genuine absence, not `false` (Option A, §A.56), the
   * same discipline as `rangeStatus`/`inPassaggio` above.
   *
   * Deliberately NOT `rangeStatus === 'out-of-range'`, which is strict-above:
   * that would miss a note sitting exactly AT the ceiling, and the documented
   * exemplar (Kabalevsky 5 mm. 69–70) sits at Mitton's E4 ceiling, not above
   * it. "At or above" is the load-bearing distinction (§A.180).
   */
  sustainedCeilingExposure?: boolean;

  // ── Diction target + advice ──
  /** The operative sung vowel (IPA), from Ilya via the vowel resolver. */
  vowel: string;

  /**
   * Cover / vowel-migration advice, with a source and a machine-readable
   * register tag (§A.159). Populated by the analysis-application layer's advice
   * resolver (a pure post-pass in `apps/web`, §A.158), NOT the overlay engine,
   * which leaves this `undefined` so the pure engine stays content-free
   * (`overlay-engine.test.ts` asserts as much). `register` lets downstream code
   * branch without parsing prose: `'hazard'` = a fix is offered (the v1
   * `[i]→[ɪ]` crossing advice), `'opportunity'` = a colour is available (names
   * provisional, §A.159). `citation` is an INTERNAL provenance record, verified
   * on the source before it ships; it is never printed on the paper apparatus
   * (attribution lives in Learn/Guide, Dann 2026-07-21). `action` names the
   * advice (the app's i18n composes its words, N.82) and `target` is the IPA
   * vowel it leans toward, when the case names one.
   */
  vowelModification?: { action: string; target?: string; citation: string; register: 'hazard' | 'opportunity' };

  // ── Provenance ──
  /** User corrections overlay the forecast; a non-empty array raises the "user-corrected" tier. */
  userCorrections?: UserCorrection[];
}

export interface UserCorrection {
  field: 'timbre' | 'turningPitch' | 'crossing' | 'phonationBreak' | 'vowel' | 'syllableAssignment';
  originalValue: unknown;
  correctedValue: unknown;
  correctedAt: string;
  correctedBy: 'user';
}
