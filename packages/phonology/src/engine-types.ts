/** What the engine is asked with and what it answers: the settings, one syllable, and one word transcribed (out of `engine.ts`). */
import type { TranscriptionLogEntry } from './log-entry';

/** Multi-authority engine configuration (Grayson default, supports Belov, Richter, etc. later) */
export interface EngineConfig {
  /** Velar adjectival suffix treatment: 'stage' = Old Muscovite [ɨj], 'modern' = [ij], 'literary' = [ʌj], where the poem rhymes it with -ой (Grayson p. 302) */
  adjectival: 'stage' | 'modern' | 'literary';
}

/** Default engine configuration: Old Muscovite / Grayson */
export const DEFAULT_ENGINE_CONFIG: EngineConfig = {
  adjectival: 'stage',
};

/** Per-syllable transcription data */
export interface SyllableData {
  cyrillic: string;
  ipa: string;
  isStressed: boolean;
}

/** Full transcription result from the engine */
export interface TranscriptionResult {
  ipa: string;
  ipaUnderlying: string;
  syllables: SyllableData[];
  transcriptionLog: TranscriptionLogEntry[];
  source?: string;
}


export type ProcliticPosition =
  | null                    // Not a proclitic, or no host found
  | { type: 'pretonic' }    // Adjacent to host stress (first pretonic)
  | { type: 'remote' };     // Not adjacent to host stress
  // Future: | { type: 'distance'; syllables: number }
