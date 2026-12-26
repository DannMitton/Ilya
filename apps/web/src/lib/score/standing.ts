/**
 * Which entry stands in for one that left the line (N.204, entry 8).
 *
 * A singer who deletes a note, or makes it a grace note (N.187), changes the note and not the bar, so a bar mark written on it (its barline,
 * time signature, or key) passes to the next entry still standing. Four layers read that rule; the walk is written here once, and each layer
 * takes from it what its own mark needs.
 */
import type { GraceNote, VocalLineEvent } from '@ilya/score-parser';
import { applyCorrections, madeGrace, type CorrectionMap, type NoteCorrection } from './correction';

/** Whether this record takes its entry out of the line. */
export function leftTheLine(c: NoteCorrection | undefined): c is NoteCorrection {
	return !!c && (!!c.deleted || madeGrace(c));
}

/** One entry standing in the line, and the entries that left it since the one before, in the reading's order. */
export interface Standing {
	id: string;
	left: string[];
}

/** Every entry standing, each with those whose marks pass to it. An entry that left after the last one standing passes its marks to none. */
export function standingEntries(read: VocalLineEvent[], map: CorrectionMap, graceNotes?: readonly GraceNote[]): Standing[] {
	// The line with the deletions and the made-grace notes undone, so each one's place is known.
	const kept: CorrectionMap = {};
	for (const [id, c] of Object.entries(map)) {
		if (leftTheLine(c)) {
			const { deleted: _d, grace: _g, ...rest } = c;
			kept[id] = rest;
		} else kept[id] = c;
	}
	const out: Standing[] = [];
	let left: string[] = [];
	for (const ev of applyCorrections(read, kept, graceNotes)) {
		if (leftTheLine(map[ev.id])) {
			left.push(ev.id);
			continue;
		}
		out.push({ id: ev.id, left });
		left = [];
	}
	return out;
}
