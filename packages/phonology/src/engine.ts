/**
 * GraysonEngine — Phonological analysis engine for Russian lyric diction
 *
 * Implements the phonological rules from Craig Grayson's 2012 dissertation
 * "Russian Lyric Diction" — the sole phonological authority for Ilya.
 *
 * Extracted from prototype v6.0.114 (index.html, lines 6169–8202). The rules live in modules of their own, one subject each;
 * this file gathers them under one name for the rest of the app. `transcribe.ts` reads a word.
 *
 * @module @ilya/phonology
 */
import { stripMarks } from '@ilya/dictionary';
import { applyCasePattern } from './case-pattern';
import { CLITIC_DATA, ENCLITICS, PROCLITICS } from './clitic-data';
import { applyCrossWordAssimilation, getFinalConsonant, getInitialConsonant } from './cross-word-voicing';
import type { EngineConfig, TranscriptionResult } from './engine-types';
import { findSpecialClusters, SPECIAL_CLUSTERS } from './special-clusters';
import { lookupStress } from './stress-lookup';
import { UNKNOWN_STRESS } from './stress-values';
import { findYoSyllable, syllabify } from './syllabify';
import { transcribe } from './transcribe';
import { parseIPASegments, voicedToVoiceless, voicelessToVoiced } from './word-voicing';

export * from './engine-types';
export type { TranscriptionLogEntry } from './log-entry';
export { applyNotationPreferences, type NotationPreferences } from './notation-preferences';
export type { SpecialClusterInfo } from './special-clusters';
export { setSingerSupplement, setStressDictionary, type StressLookupResult } from './stress-lookup';
export type { VowelPosition } from './letter-sounds';

export const GraysonEngine = {
  cliticData: CLITIC_DATA,
  proclitics: PROCLITICS,
  enclitics: ENCLITICS,
  specialClusters: SPECIAL_CLUSTERS,
  findSpecialClusters,
  lookupStress,
  applyCasePattern,
  syllabify,
  findYoSyllable,
  transcribe,
  voicedToVoiceless,
  voicelessToVoiced,
  parseIPASegments,
  getFinalConsonant,
  getInitialConsonant,
  applyCrossWordAssimilation,
};


export function transcribeWord(word: string, config?: EngineConfig): TranscriptionResult {
  const cleanWord = stripMarks(word).toLowerCase();
  const isClitic = PROCLITICS.has(cleanWord) || ENCLITICS.has(cleanWord);

  // Look up stress from dictionary
  const lookup = lookupStress(cleanWord);
  const stressIndex = lookup ? lookup.stress : UNKNOWN_STRESS; // VERIFY cascade

  return transcribe(cleanWord, stressIndex, isClitic, null, config);
}
