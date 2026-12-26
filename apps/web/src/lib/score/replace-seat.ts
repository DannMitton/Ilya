/**
 * Replacing a score works out the seats again. A singer corrects a score in their engraving program (adds a note, fixes a
 * word) and drops the corrected file onto the song: the added note must draw its word, and MELODY must show the new text.
 * This runs on a replacement, after `rekeyOnArrival` and `mergeOnUpload`.
 *
 * A placement whose note or word is gone from the new file is kept and counted, never deleted.
 *
 * The four rules, in order:
 *
 * 1. Split the map into live and orphaned. Live: the entry's event id is a sung note of the replacement.
 * 2. Refresh the live seats' text with `refreshPairings`. A seat whose `origin.word` still matches the slot at its origin
 *    reads that slot's Cyrillic and IPA, punctuation included. A seat whose word differs stays as stored: a different word at
 *    the same position is a different decision.
 * 3. Seat the notes the new file adds with `seatScoreWords`, which writes only onto notes that hold nothing, and only where
 *    the file's word matches the poem's. The orphans are not in the map it is given, so a slot an orphan held can be seated
 *    on the note the file now names for it: that is how a moved note draws again.
 * 4. Put the orphans back under their old ids, and count them.
 *
 * With no `lines` (the dictionary still loading), rules 2 and 3 do nothing; the split and the count still happen.
 *
 * It returns a new map and changes nothing it is given.
 */

import { buildSlotQueue, refreshPairings, type PairingMap } from './pairings';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import type { LineData } from '$lib/types';
import type { ParsedScore } from '@ilya/score-parser';

export interface ReplaceSeatResult {
	map: PairingMap;
	/** Live seats whose text rule 2 brought forward. */
	refreshed: number;
	/** Slots rule 3 wrote onto a note. */
	seated: number;
	/** Entries whose note the replacement no longer has: kept, and counted. */
	orphaned: number;
}

/**
 * @param map the song's placements, after `rekeyOnArrival` and `mergeOnUpload`
 * @param parsed the replacement score
 * @param lines the poem's transcription, `+page.svelte`'s `lines`
 */
export function reseatOnReplace(
	map: PairingMap,
	parsed: ParsedScore,
	lines: readonly LineData[],
): ReplaceSeatResult {
	const sung = new Set(parsed.vocalLine.filter((ev) => ev.type !== 'rest').map((ev) => ev.id));
	const live: PairingMap = {};
	const orphans: PairingMap = {};
	for (const [id, pairing] of Object.entries(map)) (sung.has(id) ? live : orphans)[id] = pairing;

	const refreshedLive = refreshPairings(live, buildSlotQueue(lines));
	const refreshed = Object.keys(live).filter((id) => refreshedLive[id] !== live[id]).length;
	const { map: seatedLive, seated } = seatScoreWords(parsed, refreshedLive, lines);
	const rekeyedLive = rekeySeatsToLines(seatedLive, lines).map;

	return {
		map: { ...rekeyedLive, ...orphans },
		refreshed,
		seated,
		orphaned: Object.keys(orphans).length,
	};
}
