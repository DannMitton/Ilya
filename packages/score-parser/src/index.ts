/**
 * @ilya/score-parser (working scope; final package name pending scaffolding)
 *
 * Public API for the score-parser package.
 *
 * Exports:
 *   - All canonical types from `./types` (`ParsedScore`, `VocalLineEvent`,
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

export * from './types';
export * from './grace';
export * from './analysis-types';

export { MnxScoreParser } from './mnx-parser';
export { MusicXmlScoreParser } from './musicxml-parser';
export {
  analyzeScore,
  scoreContentId,
  CROSSING_TOLERANCE_CENTS,
  type VowelResolver,
  type AnalyzeOptions,
} from './overlay-engine';
export { modificationTarget, type ModificationTarget } from './modification-engine';
export { isLongSustain, soundedNotes, SUSTAIN_SECONDS_THRESHOLD } from './sustain';
export { barNumberOf } from './bar-number';
export { sungVerseNumbers, verseEntryOf, verseView, verseGapBars } from './verses';
export { renderScoreOf, derivedId, sourceIdOf, versePlaceOf, type RenderScore, type RenderBar } from './render-score';
export { systemSeam, renameLaterPassAttributes, type SystemSeam, type SeamText } from './render-seam';
export {
  resolveTempoTerm,
  TEMPO_TIER_BANDS,
  type TempoTier,
  type TempoTermResolution,
} from './tempo-terms';
export {
	renderAnalyzedStaff,
	BAR_NUMBER,
	CYR_FONT_SIZE,
	CYR_FONT_FAMILY,
	HYPHEN_HALF,
	LINE_END_HYPHEN_OFFSET_PX,
	IPA_FONT_FAMILY,
	IPA_FONT_SIZE,
	IPA_TO_CYR_BASELINE,
	WITHHELD_SIGLA,
	WITHHELD_SIGLA_WIDTH_PX,
	METER_RUN_IN_SP,
	type StaffRenderOptions,
} from './staff-renderer';
export type { UnderlayChannels } from './underlay-channels';
export { INK, IPA_INK, STAVE_INK } from './ink';
export { estimateCyrillicWidthPx } from './underlay-widths';
export { placeholderMark, rotatedEllipseHeight, PLACEHOLDER_DASH, PLACEHOLDER_HOLLOW_STROKE_SP, type HollowHead, type PlaceholderStyle } from './placeholder-mark';
export { stemLegendDrawing, turningHeadLegendDrawing, TURNING_LEGEND_LINE_GAP, type StemLegendDirection, type StemLegendDrawing, type TurningHeadLegendKind } from './stem-legend';
export { chooseClef, chooseClefForSpan, clefFromSource, type RenderClef } from './clef-select';
export { resolveVocalReadingOctave, shiftVocalOctave } from './vocal-octave';
export { scoreInPerformanceOrder, type PerformanceOrderScore } from './performance-order';
export {
  noteConditions,
  FR1_RUNGS,
  FR2_MAX_HARMONIC,
  type NoteCondition,
  type NoteConditionsResult,
  type NoteConditionsOptions,
  type FR1Band,
  type ApproachBand,
  type PhrasePosition,
  type PhraseBoundary,
  type TempoState,
} from './conditions';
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
  intervalName,
  keyAfterTransposition,
  type TranspositionCandidate,
  type TranspositionSuggestion,
  type SuggestTranspositionOptions,
} from './transposition';
export type { UnfoldFlag } from './unfold';
export {
  prepareSmuflFont,
  spToPx,
  smuflFontSizePx,
  REQUIRED_GLYPHS,
  SMUFL_CODEPOINTS,
  PARENS_GLYPHS,
  type PreparedSmuflFont,
  type SmuflGlyphMetrics,
  type SmuflEngravingDefaults,
  type RequiredGlyphName,
} from './smufl-metadata';
export { demoScore, demoProfile, demoResolver, renderDemo, syntheticSmuflFont } from './demo-fixture';
export {
  paginateScore,
  renderSystemSlice,
  sliceScore,
  sliceWidth,
  type PageLayoutOptions,
  type PaginatedScore,
  type SystemSlice,
  MAX_SYSTEM_GAP_FACTOR,
} from './page-layout';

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
 *                  the degeneracy fallback. A DIFFERENT quantity from the
 *                  app's current 15th-to-85th-percentile band over note
 *                  counts; which one ships is open item A5.
 *   tempo-seam     singer's override, then encoded metronome mark, then
 *                  verbal term via Quantz's tiers, then ABSTAIN. Never a
 *                  default bpm. Exact rationals throughout; the decimals are
 *                  display only.
 *
 * `lookupTempoLexicon` must be consulted BEFORE `resolveTempoTerm`, which
 * fuzzy-matches and would resolve "Sehr langsam" through "langsam" alone,
 * losing the "sehr" that makes it adagio. That order is load-bearing.
 */

export { addFrac, frac, fracCompare, fractionToNumber, gcd, mulFrac, normalizeFraction, subFrac, ZERO } from './fraction';
export { centsBetween, diatonicOf, hzOf, hzToPitch, midiOf, nearestMidi, pitchToHz, pitchToMidi, STEP_INDEX, STEPS } from './pitch';
export { isNoteBase, NOTE_VALUES, noteLength } from './note-values';
export {
  aggregatePhonation,
  secondsFor,
  totalFoldCycles,
  nominalOscillations,
  soundingFromNotation,
  soundingFromFraction,
  type PhonationOptions,
  type PhonationTotals,
  type PhonationTrust,
  type PhonationCoverage,
  type BarReading,
  type BarVerdict,
  type VowelForEvent,
  type SecondsResult,
  type FoldCycleResult,
} from './phonation';

export {
  foldDictionMarks,
  vowelResolverAbstentions,
  phonationBreakEventIds,
  PHONATION_BREAK_MARK,
  type DictionMarkFold,
  type DictionBreak,
} from './diction-marks';

export {
  pachecoTessitura,
  optimalRegion,
  thresholdAsNumber,
  DEFAULT_MARGIN,
  type TessituraResult,
  type TessituraOptions,
  type TessituraBasis,
} from './tessitura';

export {
  resolveTempo,
  tempoCaveats,
  estimateBeat,
  dominantTimeSignature,
  ESTIMATE_BAND,
  feltBeat,
  feltBeatInWholes,
  timeSignatureAt,
  readModifiers,
  bandPosition,
  classifyCue,
  classifyGradualCue,
  rampSeconds,
  type TempoResolution,
  type TempoProvenance,
  type ResolveTempoOptions,
  type FeltBeat,
  type GradualCue,
  type ModifierEffect,
} from './tempo-seam';

export {
  lookupTempoLexicon,
  lexiconHeadTerms,
  lexiconSize,
  type LexiconHit,
  type TempoLanguage,
} from './tempo-lexicon';
export * from './ring-geometry';
export { READ_SCAN_ORIGIN, isReadScan, drawsKindOn, drawsOnEvent } from './printed-marks';
export { keySignatureAlter, accidentalDrawn, advanceAccidentalState, carryIntoMeasure, newAccidentalCarry, type AccidentalDrawn } from './accidental-carry';
