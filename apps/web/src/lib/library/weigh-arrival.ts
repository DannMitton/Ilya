/**
 * What an arriving score means for the song it arrives in, before anything is changed (N.67 step 4a). `+page.svelte`'s `handleArrival` acts
 * on the answer. `song` is the live document, and its source is read after the fingerprint is ready, not before.
 */
import type { PairingMap } from '$lib/score/pairings';
import type { VocalLineEvent } from '@ilya/score-parser';
import { fingerprintVocalLine } from './fingerprint';
import { arrivalDecision } from './library';

export interface ArrivalWeight {
	/** The arriving line's fingerprint, or '' where none could be made. */
	incoming: string;
	/** How many stored pairings sit on a note that the arriving score does not hold, and how many there are in all. */
	orphaned: number;
	total: number;
	decision: ReturnType<typeof arrivalDecision>;
}

/** `words` is the line the song's words are seated on (`score/word-line.ts`); the fingerprint is always the printed line's. */
export async function weighArrival(printed: readonly VocalLineEvent[], words: readonly VocalLineEvent[], song: { readonly pairings: PairingMap; readonly source: { fingerprint: string } | null }): Promise<ArrivalWeight> {
	const present = new Set(words.filter((ev) => ev.type !== 'rest').map((ev) => ev.id));
	const stored = Object.keys(song.pairings);
	const orphaned = stored.filter((id) => !present.has(id)).length;
	// No fingerprint means no evidence, and an unprovable suspicion must not stand between a singer and their score.
	let incoming = '';
	try {
		incoming = await fingerprintVocalLine(printed);
	} catch {
		// As above: '' says so, and the score attaches.
	}
	const decision = incoming ? arrivalDecision({ storedFingerprint: song.source?.fingerprint, incomingFingerprint: incoming, orphanCount: orphaned }) : 'attach';
	return { incoming, orphaned, total: stored.length, decision };
}
