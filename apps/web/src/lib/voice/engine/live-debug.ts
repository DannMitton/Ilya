/** The capture pipeline's console log and its number format, for `live.ts` and `mic-graph.ts` (N.204, entry 33). */
import { voiceLogOn } from './voice-log';

/** Whether this page was opened with the capture log on (`voice-log.ts`). Read once: a take is never logged in part. */
const DEBUG = voiceLogOn();
export function dbg(...args: unknown[]): void {
	if (DEBUG) console.info('[voice-live]', ...args);
}
export function fmt(x: number | null, digits = 2): string {
	return x === null || Number.isNaN(x) ? 'n/a' : x.toFixed(digits);
}
