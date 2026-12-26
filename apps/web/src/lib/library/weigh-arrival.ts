/**
 * What an arriving score means for the song it arrives in, before anything is changed. `ScoreArrival.receive` acts on the
 * answer. `song` is the live document, and its source is read after the fingerprint is ready, not before.
 */
import type { PairingMap } from '$lib/score/pairings';
import type { VocalLineEvent } from '@ilya/score-parser';
import { fingerprintVocalLine } from './fingerprint';
import { arrivalDecision } from './library';

export interface ArrivalWeight {
	/** The arriving line's fingerprint, or '' where none could be made. */
	incoming: string;
	decision: ReturnType<typeof arrivalDecision>;
}

/** `otherWords`: the score's words are not this song's. `words` is the line the song's words are seated on (`score/word-line.ts`); the fingerprint is always the printed line's. */
export async function weighArrival(printed: readonly VocalLineEvent[], words: readonly VocalLineEvent[], song: { readonly pairings: PairingMap; readonly source: { fingerprint: string } | null }, otherWords: boolean): Promise<ArrivalWeight> {
	const present = new Set(words.filter((ev) => ev.type !== 'rest').map((ev) => ev.id));
	/** Stored pairings on a note that the arriving score does not hold. */
	const orphanCount = Object.keys(song.pairings).filter((id) => !present.has(id)).length;
	// No fingerprint means no evidence, and an unprovable suspicion must not stand between a singer and their score.
	let incoming = '';
	try {
		incoming = await fingerprintVocalLine(printed);
	} catch {
		// As above: '' says so, and the score attaches.
	}
	const decision = incoming ? arrivalDecision({ storedFingerprint: song.source?.fingerprint, incomingFingerprint: incoming, orphanCount, otherWords }) : 'attach';
	return { incoming, decision };
}
