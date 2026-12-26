/**
 * channel.ts: two tabs on the same song (the socket addendum, §4.1).
 *
 * LAST WRITE WINS, WITH A NOTICE. Not a merge, not a lock. A tab with nothing
 * unsaved reloads the record and stays current; a tab in the middle of a change
 * KEEPS THE SINGER'S WORK and shows one sentence. Records are written whole, so
 * without this two tabs would undo each other's changes in silence.
 */
import type { Outcome } from '../storage-outcome';

export const LIBRARY_CHANNEL = 'ilya-library';

export interface LibraryAnnouncement {
	songId: string;
	updatedAt: string;
}

export interface LibraryChannel {
	/** Say that a record was committed. Called after a write, never before. */
	announce(message: LibraryAnnouncement): void;
	close(): void;
}

/**
 * Say that a song was written by something other than its open document: a rename from the list, or an import.
 * Without it a tab holding that song writes its own older copy back over the change (N.204 unit m, D8).
 */
export function announceWrite(songId: string, updatedAt: string): void {
	const channel = createLibraryChannel(() => {});
	channel.announce({ songId, updatedAt });
	channel.close();
}

/** `announceWrite` for a write still under way: announced once it has landed, and only if it did. */
export async function announced(songId: string, write: Promise<Outcome>): Promise<Outcome> {
	const outcome = await write;
	if (outcome.ok) announceWrite(songId, new Date().toISOString());
	return outcome;
}

const NO_CHANNEL: LibraryChannel = { announce: () => {}, close: () => {} };

export function createLibraryChannel(onRemoteWrite: (message: LibraryAnnouncement) => void): LibraryChannel {
	if (typeof BroadcastChannel === 'undefined') return NO_CHANNEL;
	let channel: BroadcastChannel;
	try {
		channel = new BroadcastChannel(LIBRARY_CHANNEL);
	} catch {
		return NO_CHANNEL;
	}
	channel.onmessage = (event: MessageEvent) => {
		const data = event.data as Partial<LibraryAnnouncement> | null;
		if (!data || typeof data.songId !== 'string' || typeof data.updatedAt !== 'string') return;
		onRemoteWrite({ songId: data.songId, updatedAt: data.updatedAt });
	};
	return {
		announce(message) {
			try {
				channel.postMessage(message);
			} catch {
				// A closed or failed channel costs a notice, never the singer's work.
			}
		},
		close() {
			try {
				channel.close();
			} catch {
				// Already gone.
			}
		},
	};
}
