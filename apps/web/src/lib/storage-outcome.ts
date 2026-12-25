/**
 * What a write to the browser's storage came to, and why one was refused. The song library, the personal glossary, and the voice
 * profiles all answer in these words.
 */

/** Why a save or a load did not do what it was asked to. */
export type FailureReason =
	| 'no-storage'
	| 'quota-exceeded'
	| 'write-failed'
	| 'read-failed'
	| 'malformed'
	| 'newer-schema';

export type Outcome = { ok: true } | { ok: false; reason: FailureReason };

/** Why the browser refused a write. A full store has its own notice, so it is never flattened into the general one. */
export function storageFailure(err: unknown): FailureReason {
	return err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22) ? 'quota-exceeded' : 'write-failed';
}
