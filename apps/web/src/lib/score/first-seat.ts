/**
 * Whether a poem that has just had its first transcription over an attached score is seated onto it at once.
 *
 * A text's first run is reported as unchanged (`emptyDiff`), so the re-seat by diff has nothing to do, and a score dropped
 * before any poem would stand beside its transcription with no note holding a syllable. `ScoreArrival` answers the mirror
 * case, a score arriving onto a poem that is already there.
 *
 * Only a map with no syllable in it qualifies. An upload never destroys placements; only the singer does, on purpose
 * (`pairings.ts`): once a note holds a syllable, no later edit comes back through here. A map that holds only `melisma` or
 * `empty` decisions still qualifies, because neither is a syllable this could destroy.
 */

import type { PairingMap } from './pairings';

/**
 * @param pairings the song's current placements
 * @param hasScore whether a score is attached to the open song at all
 */
export function shouldSeatFirstTranscription(pairings: PairingMap, hasScore: boolean): boolean {
	if (!hasScore) return false;
	return !Object.values(pairings).some((p) => p.kind === 'syllable');
}

/**
 * Whether a score's arrival (`ScoreArrival`) runs the clitic fold.
 *
 * The fold runs only where placements are built from nothing. It depends on the score alone (`findCliticFolds`), and it
 * rewrites every syllable from the clitic to the end of the piece: run over a map that holds the singer's placements, it
 * could rewrite dozens of them on a plain reload, because a restore arrives through the same path.
 *
 * It is asked of the map before the merge, and it is the test `shouldSeatFirstTranscription` makes: no syllable placed. A
 * first arrival and a whole-song replace (which clears the map first) both qualify, so a lone clitic with no vowel never
 * reaches the page (Dann 2026-09-04). A restore, or an upload onto placed work, does not.
 *
 * @param before the song's placements as they stood before `mergeOnUpload`
 */
export function shouldFoldOnArrival(before: PairingMap): boolean {
	return shouldSeatFirstTranscription(before, true);
}
