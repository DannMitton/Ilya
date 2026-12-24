/** The capture pipeline's console log and its number format, for `live.ts` and `mic-graph.ts` (N.204, entry 33). */

/**
 * TEMPORARY diagnostic switch (2026-07-02): logs the capture pipeline to the
 * browser console so the gate's behaviour can be read on real devices and
 * rooms. Flip to false (or strip the dbg calls) once the gate is tuned.
 */
const DEBUG = true;
export function dbg(...args: unknown[]): void {
	if (DEBUG) console.info('[voice-live]', ...args);
}
export function fmt(x: number | null, digits = 2): string {
	return x === null || Number.isNaN(x) ? 'n/a' : x.toFixed(digits);
}
