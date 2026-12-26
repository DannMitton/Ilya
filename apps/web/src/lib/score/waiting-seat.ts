/**
 * The waiting seat: a score filled Lyrics while the dictionary was still loading, so its words could not be seated yet.
 * `SeatKeeper` calls this once the text is transcribed.
 *
 * In that window the Loupe's row of syllables already draws the score's own queue, so the singer can place by hand. The
 * words therefore go into empty notes only: `seatScoreWords` never overwrites a decided note and never seats a slot twice.
 *
 * The clitic fold runs only where the map holds no syllable (`first-seat.ts`), and then first. The seat waits only where the
 * map was empty at arrival, so the fold has already run, whole, by the time this is called: running it again over a hand
 * placement would undo the singer's choice, and refusing to seat because "a syllable is placed" would refuse every score
 * with a fold.
 */

import { seatCliticFolds } from './clitic-seat';
import { shouldFoldOnArrival } from './first-seat';
import type { PairingMap } from './pairings';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import type { LineData } from '$lib/types';
import type { ParsedScore } from '@ilya/score-parser';

/**
 * @param parsed the score whose seat was waiting
 * @param pairings the song's placements as they stand when the dictionary lands
 * @param lines the poem's transcription, built from the text the score filled
 */
export function seatWaitingScore(
	parsed: ParsedScore,
	pairings: PairingMap,
	lines: LineData[],
): PairingMap {
	const folded = shouldFoldOnArrival(pairings) ? seatCliticFolds(parsed, pairings) : pairings;
	return rekeySeatsToLines(seatScoreWords(parsed, folded, lines).map, lines).map;
}
