/**
 * @ilya/phonology — Russian phonological analysis for lyric diction
 *
 * Follows Craig Grayson's 2012 dissertation "Russian Lyric Diction", and
 * names its other sources where that says nothing.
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
  DEFAULT_ENGINE_CONFIG,
} from './engine';

// ⟨и⟩ as [ɨ] after a hard final across a word boundary (Grayson pp. 38, 102-103, 131), and the unstressed conjunction и
export { isUnstressedConjunction } from './cross-word-i';

// The one divider of a printed word into syllables, and the one list of IPA vowels
export { divideSyllables } from './divide-syllables';
export { IPA_VOWELS, isIpaVowel } from './ipa-vowels';

// What a stress index says where it names no syllable
export { UNKNOWN_STRESS } from './stress-values';

// Clitic chain resolution
export { resolveCliticChain } from './clitics';

// Types
export type {
  EngineConfig,
  NotationPreferences,
  TranscriptionResult,
  SyllableData,
  TranscriptionLogEntry,
  StressLookupResult,
  ProcliticPosition,
} from './engine';
export type { BoundarySource, RightBoundary } from './cross-word-voicing';

// Palatalization map with reasons, prefix boundary, lexical exceptions (row 175)
export { softnessOfReason } from './palatalization';
export { prefixBoundary } from './prefix-boundary';
export { renderGeminates, splitLong, isLongPair } from './geminate-notation';
export type { GeminateNotation } from './geminate-notation';
