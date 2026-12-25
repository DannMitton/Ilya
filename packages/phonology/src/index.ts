/**
 * @ilya/phonology — Russian phonological analysis for lyric diction
 *
 * Implements Craig Grayson's 2012 dissertation "Russian Lyric Diction"
 * as the sole phonological authority.
 *
 * @example
 * ```ts
 * import { transcribeWord, GraysonEngine } from '@ilya/phonology';
 *
 * const result = transcribeWord('молоко');
 * console.log(result.ipa); // 'mʌɫɑˈko'
 * ```
 *
 * @module @ilya/phonology
 */

// Engine and convenience API
export {
  GraysonEngine,
  transcribeWord,
  applyNotationPreferences,
  setStressDictionary,
  setSingerSupplement,
  DEFAULT_ENGINE_CONFIG,
} from './engine';

// ⟨и⟩ as [ɨ] after a hard final across a word boundary (Grayson pp. 38, 102-103, 131), and the unstressed conjunction и
export { applyCrossWordI, endsInHardConsonant, isUnstressedConjunction } from './cross-word-i';
export type { CrossWordIWord } from './cross-word-i';

// The one divider of a printed word into syllables, and the one list of IPA vowels
export { divideSyllables } from './divide-syllables';
export { IPA_VOWELS, isIpaVowel } from './ipa-vowels';

// What a stress index says where it names no syllable
export { NO_STRESS, UNKNOWN_STRESS } from './stress-values';

// Clitic chain resolution
export { resolveCliticChain } from './clitics';
export type { ChainWord, CliticChainResult } from './clitics';

// Types
export type {
  EngineConfig,
  NotationPreferences,
  TranscriptionResult,
  SyllableData,
  TranscriptionLogEntry,
  StressLookupResult,
  ProcliticPosition,
  SpecialClusterInfo,
} from './engine';
export type { CliticEntry } from './clitic-data';
export type { BoundarySource, BoundaryWord, RightBoundary } from './cross-word-voicing';

// Palatalization map with reasons, prefix boundary, lexical exceptions (row 175)
export { computePalatalization, softAt, softnessOfReason, SOFT_REASONS, HARD_REASONS } from './palatalization';
export type { PalReason, PalEntry, PalMap, PalInput } from './palatalization';
export { prefixBoundary, STOP_PREFIXES, VZS_PREFIXES, LOOK_ALIKE_ROOTS } from './prefix-boundary';
export type { PrefixBoundary, LookAlikeRoot } from './prefix-boundary';
export { lexicalSoftRIndices, LEXICAL_SOFT_R_LEMMAS } from './lexical-r';
export { lexicalExceptionVowelIndex } from './lexical-exception';
export { renderGeminates, splitLong, isLongPair } from './geminate-notation';
export type { GeminateNotation } from './geminate-notation';
