/**
 * Per-note conditions: one record per sung note, for the N.168 frequency run.
 *
 * `noteConditions(parsed, profile, analyzed, options)` walks a `ParsedScore`
 * in vocal-line order and returns, for every pitched note, what the overlay
 * engine already forecasts about it plus five dimensions the engine does not
 * compute (condition map, `condition-map_r1.md`, "NOT YET COMPUTED"):
 *
 *   1. the harmonic rung n·fo against fR1, n in {3, 4, 5}: the micro-turnings
 *      of the ladder (Dann, 2026-07-20, `fit-acoustic-framework` §1). n = 2 is
 *      the existing turn and n = 1 the crossing, both already carried by the
 *      overlay, so neither is repeated here;
 *   2. the harmonic rung n·fo against fR2, n from 1 to `FR2_MAX_HARMONIC`,
 *      only where the profile carries fR2 for the vowel;
 *   3. the approach: semitones from the previous sung note;
 *   4. the phrase: its index, its length, and the note's place in it;
 *   5. the note's position in the piece, as cumulative phonation time.
 *
 * It ADDS. It changes no existing type and no existing output. INSIGHTS reads it
 * (`insights.ts`, and `gates.ts` beside the watch list). Pure and deterministic, like the overlay engine it sits beside.
 *
 * Absence means not assessed, never a negative finding, exactly as
 * `analyzeScore` treats `inPassaggio` and `rangeStatus`: a rung is `undefined`
 * where the vowel or its resonance is unknown, and `null` where it was
 * assessed and no harmonic landed.
 *
 * Tags: SOURCED (a ruling or a value), INFERENCE (derived), JUDGEMENT (a
 * build-time default, Dann rules).
 */

import type { Fraction, ParsedScore, VocalLineEvent } from './types';
import type { AnalyzedEvent, VoiceProfileSnapshot } from './analysis-types';
import { CROSSING_TOLERANCE_CENTS } from './overlay-engine';
import { centsBetween, pitchToHz, pitchToMidi } from './pitch';
import {
  aggregatePhonation,
  secondsFor,
  soundingFromFraction,
  soundingFromNotation,
} from './phonation';
import { addFrac, fractionToNumber, normalizeFraction } from './fraction';
import { resolveTempo, type ResolveTempoOptions } from './tempo-seam';
import { isLongSustain, soundedNotes, SUSTAIN_SECONDS_THRESHOLD } from './sustain';

/** The micro-turnings: n·fo meeting fR1. SOURCED, Dann 2026-07-20 (the ladder). */
const FR1_RUNGS = [3, 4, 5] as const;

/** Highest harmonic tested against fR2. JUDGEMENT (desk default in the N.168 brief). */
const FR2_RUNGS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

/** The four fR1 bands of the condition map. `crossing` owns the 50 cents above fR1. */
type FR1Band = 'open' | 'close' | 'crossing' | 'above';

/**
 * How the note is reached. `tie` is a tied continuation: the same pitch, not
 * re-attacked, so counting it as `repeated` would overstate repeated notes.
 * JUDGEMENT.
 */
type ApproachBand = 'repeated' | 'step' | 'leap-up' | 'leap-down' | 'tie';

type PhrasePosition = 'first' | 'middle' | 'last' | 'only';

/**
 * What ended a phrase. A rest; a silence, meaning a stretch of the vocal line
 * with no event at all, usually an empty interlude bar that carries no rest
 * (JUDGEMENT: silence is a rest the file did not write down); a breath mark;
 * a caesura; or the end of the line.
 */
type PhraseBoundary = 'rest' | 'silence' | 'breath-mark' | 'caesura' | 'end';

/** The tempo the seconds were computed from. */
type TempoState = 'stated' | 'inferred';

export interface NoteCondition {
  eventId: string;
  /** Index among the sung notes, in the order of the score passed. */
  order: number;
  measureIndex: number;
  midi: number;
  /** The operative sung vowel, from the overlay, else from `vowelForEvent`. */
  vowel?: string;

  // ── Carried from the overlay engine. Absent where the overlay omitted the note.
  fR1Band?: FR1Band;
  inPassaggio?: boolean;
  rangeStatus?: AnalyzedEvent['rangeStatus'];
  sustainedCeilingExposure?: boolean;

  /**
   * Held (a long sustain) or short, read over the whole tie chain the note
   * belongs to. See `heldBasis` for which test decided it.
   */
  held: boolean;
  /**
   * `isLongSustain` where the score states a metronome mark, which is the
   * overlay's own test. `inferred-tempo` where the tempo was read from a word:
   * `isLongSustain` sees only metronome marks and would flag fermatas alone, so
   * the same §A.117 threshold is applied to the seconds below; a tempo
   * estimated from the metre counts here too. `singer-tempo` where the singer
   * set it. JUDGEMENT.
   */
  heldBasis: 'is-long-sustain' | 'inferred-tempo' | 'singer-tempo';

  // ── The five new dimensions.
  /** n in {3, 4, 5} with n·fo within 50 cents of fR1; `null` none; `undefined` not assessed. */
  fR1Rung?: number | null;
  /** n in 1..8 with n·fo within 50 cents of fR2; `null` none; `undefined` not assessed. */
  fR2Rung?: number | null;
  /** Absent on the first sung note of the line. `afterRest` is true after a rest or a silence. */
  approach?: { semitones: number; band: ApproachBand; afterRest: boolean };
  phrase: {
    index: number;
    position: PhrasePosition;
    quavers: number;
    seconds: number;
  };

  /** Sounding length of this event, in quaver-equivalents. */
  quavers: number;
  /** Sounding length in seconds. */
  seconds: number;
  /** Phonation before this note's onset, in quaver-equivalents. */
  onsetPhonationQuavers: number;
  /** Phonation before this note's onset, in seconds. */
  onsetPhonationSeconds: number;
}

interface NoteConditionsResult {
  notes: NoteCondition[];
  tempo: TempoState;
  /** How many phrase boundaries each kind supplied. A mark on a note before a rest counts under both. */
  boundaryCounts: Record<PhraseBoundary, number>;
}

interface NoteConditionsOptions {
  /** Supplies the vowel where the overlay omitted a note (no fR1 for its vowel). */
  vowelForEvent?: (event: VocalLineEvent) => string | undefined;
  /** Threaded to every tempo-consuming call, as `score-metrics.ts` does. */
  tempo?: ResolveTempoOptions;
  /**
   * The score whose bars arbitrate each note's sounding length. Pass the
   * NOTATED score when `parsed` is in performance order: a repeated bar there
   * appears twice and would sum to twice its metre. Defaults to `parsed`.
   */
  barsFrom?: ParsedScore;
}

const QUAVERS_PER_WHOLE = 8;

function rung(foHz: number, targetHz: number | undefined, ns: readonly number[]): number | null | undefined {
  if (typeof targetHz !== 'number' || !(targetHz > 0)) return undefined;
  for (const n of ns) {
    if (Math.abs(centsBetween(n * foHz, targetHz)) <= CROSSING_TOLERANCE_CENTS) return n;
  }
  return null;
}

function fr1Band(a: AnalyzedEvent): FR1Band {
  if (a.crossing) return 'crossing';
  if (a.aboveFirstResonance) return 'above';
  return a.timbre === 'open' ? 'open' : 'close';
}

function approachBand(semitones: number): Exclude<ApproachBand, 'tie'> {
  const size = Math.abs(semitones);
  if (size === 0) return 'repeated';
  if (size <= 2) return 'step';
  return semitones > 0 ? 'leap-up' : 'leap-down';
}

const endsPhraseByMark = (ev: VocalLineEvent): PhraseBoundary[] =>
  (ev.articulations ?? []).filter((a): a is 'breath-mark' | 'caesura' => a === 'breath-mark' || a === 'caesura');

/** One sung note, with the rests, silences, and marks around it. */
interface Sung {
  ev: VocalLineEvent;
  midi: number;
  wholes: Fraction;
  afterRest: boolean;
  tieContinuation: boolean;
  /** The boundaries that end the phrase AFTER this note. Empty inside a phrase. */
  endsWith: PhraseBoundary[];
}

const EPS = 1e-9;

/** Each event's sounding length, its bar read the way `aggregatePhonation` chose. */
function soundingLengths(score: ParsedScore): (ev: VocalLineEvent) => Fraction {
  const byFraction = new Set(aggregatePhonation(score).trust.bars.filter((b) => b.verdict === 'metre-chose-fraction').map((b) => b.measureIndex));
  return (ev) => (byFraction.has(ev.measureIndex) ? soundingFromFraction : soundingFromNotation)(ev.duration);
}

/** Does the line fall silent between `a` and the event after it, `b`? */
function silences(parsed: ParsedScore, wholesOf: (ev: VocalLineEvent) => Fraction): (a: VocalLineEvent, b: VocalLineEvent) => boolean {
  // Each bar's length on the notated timeline, so a silence can be seen.
  const barLength = new Map(parsed.measures.map((m, i) => {
    const e = m.expectedDuration;
    return [Number.isInteger(m.index) ? m.index : i, { wholes: e && e.denominator ? e.numerator / e.denominator : NaN, pickup: m.isPickup === true }] as const;
  }));
  const onsetOf = (ev: VocalLineEvent) => ev.rhythmicPosition.fraction.numerator / ev.rhythmicPosition.fraction.denominator;
  return (a, b) => {
    const aEnd = onsetOf(a) + fractionToNumber(wholesOf(a));
    if (b.measureIndex === a.measureIndex) return onsetOf(b) > aEnd + EPS;
    // A backward jump is performance order repeating a bar, not a silence.
    if (b.measureIndex < a.measureIndex) return false;
    if (b.measureIndex > a.measureIndex + 1) return true; // a whole bar with no event
    if (onsetOf(b) > EPS) return true;
    const bar = barLength.get(a.measureIndex);
    return bar !== undefined && !bar.pickup && Number.isFinite(bar.wholes) && aEnd < bar.wholes - EPS;
  };
}

/** The sung notes in order, each knowing what ends the phrase after it. */
function sungNotes(parsed: ParsedScore, wholesOf: (ev: VocalLineEvent) => Fraction): Sung[] {
  const silenceBetween = silences(parsed, wholesOf);
  const sung: Sung[] = [];
  let restSincePrevious = false;
  let previousEvent: VocalLineEvent | undefined;
  const stop = (boundary: PhraseBoundary): void => {
    restSincePrevious = true;
    const last = sung.at(-1);
    if (last && !last.endsWith.includes(boundary)) last.endsWith.push(boundary);
  };
  for (const ev of parsed.vocalLine) {
    if (previousEvent && silenceBetween(previousEvent, ev)) stop('silence');
    previousEvent = ev;
    if (ev.type === 'rest') {
      stop('rest');
      continue;
    }
    if (!ev.pitch) continue;
    const midi = pitchToMidi(ev.pitch);
    const prev = sung.at(-1);
    const tiedBack = ev.tied?.type === 'stop' || ev.tied?.type === 'continue';
    sung.push({
      ev,
      midi,
      wholes: wholesOf(ev),
      afterRest: restSincePrevious && prev !== undefined,
      tieContinuation: prev !== undefined && !restSincePrevious && tiedBack && prev.midi === midi,
      endsWith: endsPhraseByMark(ev),
    });
    restSincePrevious = false;
  }
  const last = sung.at(-1);
  if (last && last.endsWith.length === 0) last.endsWith.push('end');
  return sung;
}

type Held = Pick<NoteCondition, 'held' | 'heldBasis'>;

/**
 * Whether each sung note is held, read over the whole tie chain it belongs to. Where the score states a metronome mark the test is the
 * overlay's own, over the note at the length it sounds. Where the singer set the tempo (row 48) or a word implies it, the seam's
 * seconds decide, over the length each bar was found to hold.
 */
function heldNotes(sung: Sung[], parsed: ParsedScore, basis: NoteCondition['heldBasis'], secondsOf: (wholes: Fraction) => number): Held[] {
  const sounded = soundedNotes(parsed.vocalLine);
  const out: Held[] = [];
  for (let start = 0; start < sung.length; start = out.length) {
    let end = start + 1;
    while (sung[end]?.tieContinuation) end++;
    const chain = sung.slice(start, end);
    const head = chain[0].ev;
    const held = basis === 'is-long-sustain'
      ? isLongSustain(sounded.get(head.id) ?? head, parsed)
      : chain.some((m) => m.ev.fermata !== undefined) || secondsOf(chain.map((m) => m.wholes).reduce(addFrac)) >= SUSTAIN_SECONDS_THRESHOLD;
    out.push(...chain.map(() => ({ held, heldBasis: basis })));
  }
  return out;
}

/** Each note's phrase: which one, where in it the note stands, and how long the whole phrase sounds. */
function phrasesOf(sung: Sung[], lengths: ReadonlyArray<{ quavers: number; seconds: number }>): NoteCondition['phrase'][] {
  const out: NoteCondition['phrase'][] = [];
  for (let index = 0; out.length < sung.length; index++) {
    const start = out.length;
    let end = start;
    while (sung[end].endsWith.length === 0) end++; // the last note of the line always ends one
    const size = end - start + 1;
    let quavers = 0;
    let seconds = 0;
    for (const l of lengths.slice(start, end + 1)) {
      quavers += l.quavers;
      seconds += l.seconds;
    }
    for (let k = 0; k < size; k++) {
      const position: PhrasePosition = size === 1 ? 'only' : k === 0 ? 'first' : k === size - 1 ? 'last' : 'middle';
      out.push({ index, position, quavers, seconds });
    }
  }
  return out;
}

export function noteConditions(
  parsed: ParsedScore,
  profile: VoiceProfileSnapshot,
  analyzed: Record<string, AnalyzedEvent>,
  options: NoteConditionsOptions = {},
): NoteConditionsResult {
  const tempoOptions = options.tempo ?? {};
  const { provenance } = resolveTempo(parsed, tempoOptions);
  // DESK DEFAULT (row 48): an estimate is a band like a printed word's, so the held-note flags treat it as 'inferred'.
  const tempo: TempoState = provenance === 'inferred' || provenance === 'estimated' ? 'inferred' : 'stated';
  const heldBasis = tempo === 'inferred' ? 'inferred-tempo' : provenance === 'user' ? 'singer-tempo' : 'is-long-sustain';

  // Seconds by `secondsFor`'s arithmetic. An inferred tempo's band gives the
  // midpoint of the band (brief, "The weighting").
  const secondsOf = (wholes: Fraction): number => {
    const quavers = normalizeFraction({ numerator: wholes.numerator * QUAVERS_PER_WHOLE, denominator: wholes.denominator });
    const s = secondsFor(quavers, parsed, tempoOptions);
    return s.secondsRange ? (s.secondsRange[0] + s.secondsRange[1]) / 2 : s.seconds;
  };

  const sung = sungNotes(parsed, soundingLengths(options.barsFrom ?? parsed));
  const boundaryCounts: Record<PhraseBoundary, number> = { rest: 0, silence: 0, 'breath-mark': 0, caesura: 0, end: 0 };
  for (const s of sung) for (const b of s.endsWith) boundaryCounts[b] += 1;

  const lengths = sung.map((s) => ({ quavers: fractionToNumber(s.wholes) * QUAVERS_PER_WHOLE, seconds: secondsOf(s.wholes) }));
  const held = heldNotes(sung, parsed, heldBasis, secondsOf);
  const phrases = phrasesOf(sung, lengths);

  let onsetPhonationQuavers = 0;
  let onsetPhonationSeconds = 0;
  const notes = sung.map((s, i): NoteCondition => {
    const a = analyzed[s.ev.id];
    const vowel = a?.vowel ?? options.vowelForEvent?.(s.ev);
    const fo = pitchToHz(s.ev.pitch!);
    const prev = sung[i - 1];
    const fR1Rung = vowel !== undefined ? rung(fo, profile.fR1[vowel], FR1_RUNGS) : undefined;
    const fR2Rung = vowel !== undefined ? rung(fo, profile.fR2?.[vowel], FR2_RUNGS) : undefined;
    const note: NoteCondition = {
      eventId: s.ev.id,
      order: i,
      measureIndex: s.ev.measureIndex,
      midi: s.midi,
      ...(vowel !== undefined ? { vowel } : {}),
      ...(a ? { fR1Band: fr1Band(a) } : {}),
      ...(a?.inPassaggio !== undefined ? { inPassaggio: a.inPassaggio } : {}),
      ...(a?.rangeStatus !== undefined ? { rangeStatus: a.rangeStatus } : {}),
      ...(a?.sustainedCeilingExposure !== undefined ? { sustainedCeilingExposure: a.sustainedCeilingExposure } : {}),
      ...held[i],
      ...(fR1Rung !== undefined ? { fR1Rung } : {}),
      ...(fR2Rung !== undefined ? { fR2Rung } : {}),
      ...(prev
        ? {
            approach: {
              semitones: s.midi - prev.midi,
              band: s.tieContinuation ? 'tie' : approachBand(s.midi - prev.midi),
              afterRest: s.afterRest,
            },
          }
        : {}),
      phrase: phrases[i],
      ...lengths[i],
      onsetPhonationQuavers,
      onsetPhonationSeconds,
    };
    onsetPhonationQuavers += lengths[i].quavers;
    onsetPhonationSeconds += lengths[i].seconds;
    return note;
  });

  return { notes, tempo, boundaryCounts };
}
