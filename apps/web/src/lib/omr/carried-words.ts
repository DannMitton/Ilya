/**
 * The words the reader left out, carried with the reading (lane 1, `brief-code-the-words-the-reader-threw-away_r2`).
 *
 * STEP 0 (the spike): the reader below reads nothing yet. It exists so that the type, the cast in `collectScoreWords`, and the
 * third reader at the ingestion seam are built and type-checked before anything is written into the text. Step 1 writes the field;
 * step 2 gives this reader its body.
 *
 * Pure.
 */
import type { CarriedWord } from '$lib/score/vowel-resolver';

/** The words the file's `ilya-` field carries; none until step 2. */
export function readCarriedWords(_xml: string): readonly CarriedWord[] {
	return [];
}
