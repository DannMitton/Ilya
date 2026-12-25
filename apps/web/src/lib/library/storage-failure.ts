import type { FailureReason } from './types';

/** Why the browser refused a write. A full store has its own notice, so it is never flattened into the general one. */
export function storageFailure(err: unknown): FailureReason {
	return err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22) ? 'quota-exceeded' : 'write-failed';
}
