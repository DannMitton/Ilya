/**
 * One sound of a word, as the engine writes it down for the card and for the steps that follow: the letter it came from, the sound,
 * and what is known of why. Every step that reads or changes the log takes this shape or names the fields it needs from it.
 */
export interface TranscriptionLogEntry {
  char: string;
  ipa: string;
  features: {
    type: 'vowel' | 'consonant' | 'sign' | 'glide' | 'cluster';
    [key: string]: any;
  };
  syllableIndex: number;
  position: number;
}

/** An entry as it stands before its syllable is counted. */
export type PlacedLogEntry = Pick<TranscriptionLogEntry, 'char' | 'ipa' | 'features'> & { position?: number };
