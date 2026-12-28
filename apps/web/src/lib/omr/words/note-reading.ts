/**
 * WHICH OF A SYSTEM'S NOTES TAKE A SYLLABLE. A tied note never does. A note under a slur, or over a printed extender line, does not
 * where the print's own count says so: two gates, asked one system at a time (`readNotes`).
 *
 * Pure.
 */
import type { ExtenderArm, ExtenderCounts } from './underlay-extender';
import { freeNoteXs } from './underlay-counts';
import { isContinuation, type NotePlace } from './underlay-seat';

/** The notes read by ties and extender marks only, which is how every reader read them before a slur was observed. The slur stays as `afterSlurStart`, which weighs and never forbids. */
export const withoutSlurs = (notes: readonly NotePlace[]): NotePlace[] => notes.map((n) => (n.inSlur ? { ...n, inSlur: false, afterSlurStart: true } : n));

/** How many of the notes take a syllable. */
export const singing = (notes: readonly NotePlace[]): number => notes.filter((n) => !isContinuation(n)).length;

/** The notes as a system took them, for every reader after the gates. */
export interface NoteReading {
	/** A system that took the slurs hands on its own notes, whose `inSlur` notes are continuations; any other hands on a copy on which a slur changes nothing. */
	notes: NotePlace[];
	/** The x of every note that takes a syllable, in this reading. */
	free: number[];
	/** The count of such notes with the slurs observed, for the console. */
	slurFree: number;
	slurs: boolean;
	extenders: boolean;
}

/**
 * The two gates. `notes` are the system's, `ext` the same notes with the printed extender lines marked (CANDIDATES until taken here),
 * and `units` the count of syllables the row prints.
 *
 * THE SLUR GATE, per system (row 177; Dann 2026-10-20 03:37, `OPEN.md` "A PRINTED SLUR IS A MELISMA ILYA OBSERVES, NOT ONE IT
 * CREATES"): a slur printed over the voice's notes is evidence of a melisma, and the seating observes it when doing so makes
 * the free notes and the syllable units come out EVEN; where the counts disagree the system seats one syllable per note,
 * as today. The typed path's gate is the same test (`observedTargets`, `score/slur-seat.ts`: strict equality, and at least
 * one observed continuation), taken over the whole song. This path has no whole-song unit count (units are cut per row and
 * seated per system), so the gate is per system: DESK DEFAULT, the ruling names no scope. The "equal or nearer" reading is
 * not the ruling's "even" and is not built.
 *
 * THE EXTENDER GATE, per system, the slur gate's rule: the marks are taken only where the unmarked readings do
 * not already make the free notes and the units equal (the ties-only count, or the slur reading) and the marked ones do.
 * A mark that brings the counts to equal is evidence of a melisma the print draws; a mark that leaves them apart, or
 * takes a count away from a reading that was equal (row 114 song 2, page 2 system 4: ties 16, slur 15, units 15, the slur
 * reading right; with 1 note marked ties 15 and slur 14, the slur reading lost), is not. Where it fails the system is read
 * as if nothing had been marked, and its extender tokens are not seated, so no `sustained` is written for a line not taken.
 */
export function readNotes(notes: readonly NotePlace[], ext: { notes: readonly NotePlace[]; counts: ExtenderCounts }, units: number, arm: ExtenderArm): NoteReading {
	const ties = withoutSlurs(notes);
	const free = freeNoteXs(ties);
	const slurFree = singing(notes);
	/** A slur is observed where it makes the count even, and at least one note of it is no tie's continuation. */
	const slursFit = (own: readonly NotePlace[], tied: readonly NotePlace[]): boolean => singing(own) === units && own.some((n, i) => n.inSlur === true && !isContinuation(tied[i]));
	if (slursFit(notes, ties)) return { notes: [...notes], free: freeNoteXs(notes), slurFree, slurs: true, extenders: false };
	if (arm !== 'off' && ext.counts.marked > 0 && free.length !== units) {
		const extTies = withoutSlurs(ext.notes);
		const taken = freeNoteXs(extTies).length === units ? extTies : slursFit(ext.notes, extTies) ? [...ext.notes] : null;
		if (taken) return { notes: taken, free: freeNoteXs(taken), slurFree, slurs: false, extenders: true };
	}
	return { notes: ties, free, slurFree, slurs: false, extenders: false };
}
