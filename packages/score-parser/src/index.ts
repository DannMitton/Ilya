/**
 * @ilya/score-parser: reads a score file, and says what its vocal line asks of a singer.
 *
 * Public API for the score-parser package.
 *
 * Exports:
 *   - The types the app uses from `./types` (`ParsedScore`, `VocalLineEvent`,
 *     `SyllableInfo`, `Pitch`, `Measure`, `TempoMarking`, etc.).
 *   - `MnxScoreParser` and `MusicXmlScoreParser`, the two `ScoreParser`
 *     implementations.
 *   - The E.20 measurement layer: phonation aggregation, the diction-mark
 *     fold, Pacheco tessitura, and the tempo seam. See the block at the
 *     foot of this file.
 *
 * Consumers (the app's analysis layer, the OMR runners, the rendering
 * layer) import from this barrel and do not reach into the package
 * internals. See `ARCHITECTURE_SPEC_dual_canonical.md` and the Round 9
 * specification for design rationale.
 */

export type {
	Articulation,
	ClefChange,
	Fraction,
	KeySignature,
	KeySignatureChange,
	Measure,
	MetricModulation,
	NoteBase,
	ParsedScore,
	ParseError,
	ParseResult,
	ParseWarning,
	Pitch,
	ScoreInput,
	ScoreParser,
	SlurEnd,
	SourceOrigin,
	SyllableInfo,
	TempoMarking,
	TempoWord,
	TimeSignature,
	TimeSignatureChange,
	TupletInfo,
	VerseSyllable,
	VocalLineEvent,
	WorkMetadata,
} from './types';
export { graceGroupsOf, type GraceNote } from './grace';
export type { AnalyzedEvent, AnalyzedScore, IntakeAnswers, IntakePoint, IntakeTopic, VoiceProfileSnapshot } from './analysis-types';

export { MnxScoreParser } from './mnx-parser';
export { MusicXmlScoreParser } from './musicxml-parser';
export { analyzeScore, CROSSING_TOLERANCE_CENTS, type VowelResolver, type AnalyzeOptions } from './overlay-engine';
export { NUMBER_UNREAD } from './musicxml-directions';
export { isLongSustain, soundedNotes } from './sustain';
export { barNumberOf } from './bar-number';
export { sungVerseNumbers, sungVersesByBar, verseEntryOf, verseView, verseGapBars } from './verses';
export { renderScoreOf, copyIdOf, derivedId, sourceIdOf, versePlaceOf, type RenderScore } from './render-score';
export { systemSeam, VERSE_LABEL } from './render-seam';

export { renderAnalyzedStaff } from './staff-renderer';
export { CYR_FONT_SIZE, HYPHEN_HALF, LINE_END_HYPHEN_OFFSET_PX, IPA_FONT_FAMILY, IPA_FONT_SIZE, IPA_TO_CYR_BASELINE, WITHHELD_SIGLA } from './underlay-metrics';
export { METER_RUN_IN_SP, type StaffRenderOptions } from './staff-options';
export type { UnderlayChannels } from './underlay-channels';
export { INK, IPA_INK, STAVE_INK } from './ink';
export { estimateCyrillicWidthPx } from './underlay-widths';
export { PLACEHOLDER_DASH } from './placeholder-mark';
export { stemLegendDrawing, turningHeadLegendDrawing } from './stem-legend';
export { chooseClef, chooseClefForSpan, clefFromSource, clefInForce, clefKey, mainClef, notesByClef, type RenderClef } from './clef-select';
export { resolveVocalReadingOctave, shiftVocalOctave } from './vocal-octave';
export { scoreInPerformanceOrder } from './performance-order';
export { noteConditions, type NoteCondition } from './conditions';
export {
  suggestTranspositions,
  transposePitch,
  transposeScore,
  engraveInKey,
  doubleAccidentalsDrawn,
  type DoubleAccidentalCount,
  transpositionRulerStops,
  type KeyChoice,
  type KeyStop,
  spellPitch,
  type SpellingContext,
  keyAfterTransposition,
  type TranspositionCandidate,
  type TranspositionSuggestion,
} from './transposition';

export { prepareSmuflFont, spToPx, smuflFontSizePx, type PreparedSmuflFont, type RequiredGlyphName } from './smufl-metadata';
export { paginateScore, renderSystemSlice, type PaginatedScore } from './page-layout';
export { hyphenMark } from './draw-underlay';
export { staffDrawing, type StaffDrawing } from './staff-drawing';

/*
 * ── The measurement layer (built E.20, wired E.21) ───────────────────────
 *
 * Four modules, built and tested against the corpus in E.20 and exported
 * here so the app can reach them without touching package internals. Each
 * carries its own abstention discipline:
 *
 *   phonation      sums sounding duration per pitch, per vowel, and per
 *                  pitch-per-vowel. Reads `base`/`dots`/`tuplet`, NOT
 *                  `duration.fraction`, which on `musx2mxl` output omits the
 *                  tuplet adjustment and overstated Sunless 3 by 21 percent.
 *                  Carries `PhonationTrust`, naming the bars that close
 *                  under no metre.
 *   diction-marks  folds `#` out of the syllable slot it should never have
 *                  occupied (Dann's ruling, 2026-07-30: it is a non-syllabic
 *                  boundary, concatenated onto the preceding phoneme).
 *                  `vowelResolverAbstentions` distinguishes a vacated tail
 *                  event from a melisma; the two look identical afterward.
 *   tessitura      Pacheco's half-maximum band over summed durations, with
 *                  the degeneracy fallback. INSIGHTS reads it
 *                  through `score-metrics.ts`.
 *   tempo-seam     singer's override, then encoded metronome mark, then
 *                  verbal term via Quantz's tiers, then an estimate from
 *                  the metre, labelled as one. Exact rationals throughout; the decimals are
 *                  display only.
 *
 * `lookupTempoLexicon` must be consulted BEFORE `resolveTempoTerm`, which
 * fuzzy-matches and would resolve "Sehr langsam" through "langsam" alone,
 * losing the "sehr" that makes it adagio. That order is load-bearing.
 */

export { addFrac, frac, fracCompare, fractionToNumber, gcd, subFrac, ZERO } from './fraction';
export { centsBetween, diatonicOf, hzOf, hzToPitch, midiOf, nearestMidi, pitchToHz, pitchToMidi, STEPS } from './pitch';
export { isNoteBase, NOTE_VALUES, noteLength } from './note-values';
export {
  aggregatePhonation,
  secondsFor,
  totalFoldCycles,
  soundingFromNotation,
  type PhonationTotals,
  type VowelForEvent,
  type SecondsResult,
  type FoldCycleResult,
} from './phonation';

export { foldDictionMarks, vowelResolverAbstentions } from './diction-marks';

export { pachecoTessitura, type TessituraResult, type TessituraOptions, type TessituraBasis } from './tessitura';

export {
  resolveTempo,
  estimateBeat,
  dominantTimeSignature,
  feltBeatInWholes,
  type TempoResolution,
  type ResolveTempoOptions,
} from './tempo-seam';

export {
	CROSSING_INK,
	CROSSING_RING_HEADROOM,
	CROSSING_RING_OFFSET,
	CROSSING_RING_RADIUS,
	CROSSING_RING_REACH,
	CROSSING_STROKE,
	RING_MIN_W,
	RING_PAD_X,
	RING_PAD_Y,
	RING_RADIUS,
	RING_REACH,
	RING_STROKE,
  HIT_REACH,
} from './ring-geometry';
export { READ_SCAN_ORIGIN, isReadScan, drawsKindOn } from './printed-marks';
export { keySignatureAlter, accidentalDrawn, advanceAccidentalState, carryIntoMeasure, newAccidentalCarry, type AccidentalDrawn } from './accidental-carry';
