/** The id a note read from MusicXML is known by, and that corrections and placements are saved under. */
import type { Fraction, VocalLineEvent } from './types';

/**
 * A supplied `<note id>` wins (N.97b); otherwise the id is the bar and the onset, as every source without ids has
 * always produced, so work saved on a score still lands when it is read again. A second voice (after `<backup>`) can
 * start where the first has a note: it takes the next free suffix, so no two events of a score share an id.
 */
export function freeEventId(measureIndex: number, onset: Fraction, supplied: string | null, line: readonly VocalLineEvent[]): string {
	const base = supplied || `m${measureIndex}-${onset.numerator}-${onset.denominator}`;
	let id = base;
	for (let n = 2; line.some((e) => e.id === id); n++) id = `${base}~v${n}`;
	return id;
}
