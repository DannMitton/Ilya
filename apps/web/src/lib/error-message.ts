/**
 * What a caught value says, whatever was thrown: an `Error`'s own message, or the value as text. For the reader Workers of
 * `omr/`, whose libraries reject with bare events, `describeError` (`omr/words/underlay-reader.ts`) also names the event
 * (N.204, entry 31).
 */
export const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));
