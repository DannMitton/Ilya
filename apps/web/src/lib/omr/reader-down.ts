/**
 * Lane 180: homr's codes for a reader that never ran. `engine_missing` is a model that could not be downloaded,
 * verified, or opened (homr-web's `result.d.ts`); `start_failed` is a recognizer that did not start (`homr-reader.ts`).
 * One question with two askers: the screen, to say the reader could not load (`scan.ts`), and the reader, which does not
 * ask for a page again where the reader itself is what is missing (`homr-reader.ts`). No import.
 */
export const READER_DOWN: ReadonlySet<string> = new Set(['engine_missing', 'start_failed']);

/** A read that failed because the reader could not load: its codes above, or a model fetch that failed mid-read (`engine_failed`, measured 2026-12-21 with the models blocked: "TypeError: Failed to fetch"). */
export function readerDown(result: { error: string; log: string }): boolean {
	return READER_DOWN.has(result.error) || (result.error === 'engine_failed' && /failed to fetch|networkerror|load failed/i.test(result.log));
}
