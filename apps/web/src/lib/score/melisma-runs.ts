/**
 * One syllable over several notes: which notes sustain it, and which notes are left with nothing (N.204, entry 33).
 */
import type { Pairing, PairingMap } from './slot-queue';
import { shiftToEndOfLyric } from './shift-lyrics';

/* ── N.113, the melisma ─────────────────────────────────────────── */

/**
 * The notes the singer has marked as a melisma continuation.
 *
 * `{ kind: 'melisma' }` has existed in this map since N.55b (the "third
 * state" `e46-n55b-click-assignment-design_2026-08-13.md` needed) and until
 * N.113 nothing wrote it and nothing drew it. **Ilya still never creates one**
 * (E.46: *"No melisma is ever created"* by the first pass, and `clitic-seat.ts`
 * and `reseat.ts` each say the same in their own comments). Only the singer's
 * press does.
 */
export function melismaIds(map: PairingMap): Set<string> {
	const out = new Set<string>();
	for (const [id, p] of Object.entries(map)) if (p.kind === 'melisma') out.add(id);
	return out;
}

/**
 * Press Melisma on one note.
 *
 * THREE CASES, and the middle one is the only decision in it:
 *
 * - **Undecided** (no entry at all): mark it. Nothing moves.
 * - **Holding a syllable**: the syllable and everything after it move one note
 *   forward (`shiftToEndOfLyric(..., 'forward')`, which is Finale's insert),
 *   then the note is marked. **DESK DEFAULT, 2026-09-07, and the brief names
 *   it as Dann's to wave off**: the alternative is to refuse the press on a
 *   seated note, which would make the control dead exactly where a singer
 *   most wants it, on the note after the syllable they are sustaining. What it
 *   costs is stated rather than hidden: the shift can push the last seat off
 *   the end of the line, and `displaced` carries it.
 * - **Already marked**: clear it back to UNDECIDED, never to `empty`. `empty`
 *   is a decision Ilya may not claim (E.46) and the singer has not made it;
 *   they have only taken the melisma back.
 *
 * NOTHING IS MUTATED. A new map is returned, matching this file's habit.
 *
 * N.142, 2026-09-16: A NOTE NOT IN `eventIds` MAY NOT BE MARKED. `eventIds`
 * is `syllableTargetIds`' output at the call site, so a tie's continuation
 * is not in it; such a note has no new sounded onset of its own to carry a
 * melisma (Dann's own table, `docs/memory/OPEN.md` §N.142: a tie's
 * continuation is one note written twice, a melisma's is a new attack on the
 * same vowel, and a note cannot be both at once). This is checked AFTER the
 * "already marked" case above, not before it, so a mark predating this rule
 * can still be cleared; it is refused only going forward. The loupe may
 * still SELECT such a note (navigation is untouched); only the mark is
 * refused, silently, same as a note already decided some other way.
 */
export function toggleMelisma(
	map: PairingMap,
	eventIds: readonly string[],
	eventId: string,
): { map: PairingMap; set: boolean; displaced: Pairing[] } {
	const current = map[eventId];
	if (current?.kind === 'melisma') {
		const next = { ...map };
		delete next[eventId];
		return { map: next, set: false, displaced: [] };
	}
	if (!eventIds.includes(eventId)) return { map: { ...map }, set: false, displaced: [] };
	let base = map;
	let displaced: Pairing[] = [];
	if (current?.kind === 'syllable') {
		({ map: base, displaced } = shiftToEndOfLyric(map, eventIds, eventIds.indexOf(eventId), 'forward'));
	}
	return { map: { ...base, [eventId]: { kind: 'melisma' } }, set: true, displaced };
}

/** One melisma run: the note holding the syllable, and the notes sustaining it. */
export interface MelismaRun {
	/** The event holding the syllable the run sustains. */
	startId: string;
	/** The marked events, in order. Never empty. */
	continuationIds: string[];
}

/**
 * The melisma runs the map describes, in document order.
 *
 * **THE RULE, and it is the one the renderer draws:** a run is one or more
 * CONSECUTIVE marked notes that follow a note holding a syllable. Consecutive
 * is measured in `eventIds`, which is the page's own note order with rests
 * already excluded, because a melisma cannot cross a rest
 * (`vowel-resolver.ts`) and a rest is not in this list to cross.
 *
 * **A MARKED NOTE WITH NO SYLLABLE BEFORE IT OPENS NO RUN, and that is a state
 * the hand can produce**: press Melisma on the first note of a piece, or on a
 * note whose predecessor is undecided. It draws nothing, which is honest, and
 * the mark stays in the map so a later placement gives it a run to belong to.
 * Reported rather than prevented: refusing the press would need a rule nobody
 * has ruled, and silently placing a syllable to anchor it would be Ilya
 * creating a melisma, which E.46 forbids.
 *
 * THE RENDERER IMPLEMENTS THIS SAME RULE over its own geometry
 * (`staff-renderer.ts`, the extender loop), because it needs notehead
 * positions this function has no way to know. Change both together.
 */
export function melismaRuns(map: PairingMap, eventIds: readonly string[]): MelismaRun[] {
	const runs: MelismaRun[] = [];
	let startId: string | null = null;
	let continuationIds: string[] = [];
	const flush = (): void => {
		if (startId !== null && continuationIds.length > 0) {
			runs.push({ startId, continuationIds });
		}
		continuationIds = [];
	};
	for (const id of eventIds) {
		const p = map[id];
		if (p?.kind === 'melisma') {
			if (startId !== null) continuationIds.push(id);
			continue;
		}
		flush();
		startId = p?.kind === 'syllable' ? id : null;
	}
	flush();
	return runs;
}

/**
 * The notes the singer's own edit emptied, which draw nothing on either line (Dann 2026-09-07): *"it draws nothing, because
 * the singer removed the word."* The renderer would otherwise fall through to the file's old word.
 *
 * There are two regions, and only one is gated:
 *
 * - Inside the run, between the first seated note and the last, an undecided note is always vacated. Nothing can be waiting
 *   to fill it, because the run has already passed it, and a syllable a melisma pushed off the end must not change that.
 * - Outside the run, before the first seat or after the last, an undecided note is vacated only when the queue is exhausted.
 *   With slots still unplaced, a note past the last seat is one the hand has not reached, and blanking it would take away the
 *   file's words while the singer is still working from them.
 *
 * Not covered: with a melisma having displaced a slot, deleting the poem's first word leaves the head notes outside the run
 * with the gate shut, so they keep the file's words. Closing that needs a gate that can tell a seat the singer spent from one
 * that is waiting, and no derived value can see the difference.
 */
export function vacatedNotes(
	map: PairingMap,
	eventIds: readonly string[],
	queueExhausted: boolean,
): Set<string> {
	const out = new Set<string>();
	let first = -1;
	let last = -1;
	for (let i = 0; i < eventIds.length; i++) {
		if (map[eventIds[i]]?.kind === 'syllable') {
			if (first === -1) first = i;
			last = i;
		}
	}
	/* NO SEAT, NO RUN, NOTHING VACATED. On a lyric-bearing score the singer has
	   not started placing on, every note keeps the file's own words, which is
	   what the hand works from. */
	if (first === -1) return out;
	for (let i = 0; i < eventIds.length; i++) {
		if (map[eventIds[i]] !== undefined) continue;
		if (i > first && i < last) {
			out.add(eventIds[i]);
			continue;
		}
		if (queueExhausted) out.add(eventIds[i]);
	}
	return out;
}
