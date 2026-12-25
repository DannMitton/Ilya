/**
 * What the print says that no note holds, carried on the score (N.204): the words the reader left out, and the syllables no note
 * took. The package's `ParsedScore` does not declare them, because a `CarriedWord` holds this app's own `ScoreWord`. So this file
 * alone writes and reads them. They survive every function that derives a score by spread, as `dictionMarks` does.
 */
import type { ParsedScore } from '@ilya/score-parser';
import type { ScoreWord } from './vowel-resolver';

/**
 * A word the reader found on the print and left unseated, brought back to the singer's text (lane 1, `brief-code-the-words-the-reader-threw-away_r2`).
 * `word` is `{ raw, clean, slots: [], cells: [] }`: its letters are in `raw` and `clean` and in NO cell and NO slot, so it seats nothing
 * (a cell with no note would pass `score-seat.ts` and be written under the key `undefined`). `at` is the number of the reading's own words
 * that stand before it, over the whole song: a count, never a note, an event id, or a bar, because `withVowelPerNote` deals syllables onto
 * later notes after the ingestion seam reads the field.
 */
export interface CarriedWord {
	at: number;
	word: ScoreWord & { slots: []; cells: [] };
}

/**
 * A syllable the print has and no note took, in a word whose other syllables are seated (N.204, row K-B1). It stands in its word just
 * `before` the syllable on `eventId`, or just after it. It is in the word's `raw`, holds an empty slot, and has no cell.
 */
export interface NotelessSyllable {
	eventId: string;
	before: boolean;
	text: string;
}

/** The score as the ingestion seam may hand it on. */
export type ScoreWithUnseatedWords = ParsedScore & { unseatedWords?: readonly CarriedWord[]; notelessSyllables?: readonly NotelessSyllable[] };

export const unseatedWordsOf = (score: ScoreWithUnseatedWords): readonly CarriedWord[] => score.unseatedWords ?? [];
export const notelessSyllablesOf = (score: ScoreWithUnseatedWords): readonly NotelessSyllable[] => score.notelessSyllables ?? [];

export const withUnseatedWords = (score: ParsedScore, unseatedWords: readonly CarriedWord[]): ScoreWithUnseatedWords => ({ ...score, unseatedWords });

/** The score with these syllables after any it already carries. */
export const withNotelessSyllables = (score: ParsedScore, more: readonly NotelessSyllable[]): ScoreWithUnseatedWords => ({
	...score,
	notelessSyllables: [...notelessSyllablesOf(score), ...more],
});
