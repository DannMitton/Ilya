/**
 * Clear placements by scope, and place from here, after Finale's (Dann 2026-10-01: "My instinct is to replicate Finale's
 * functionality inasmuch as this is possible in a scaled-down form for Ilya.").
 *
 * `Placements` owns the presses: it finds the selected note, pushes the undo entry, and writes. The snapshot undo saves the
 * whole pairing map before the write, so one press is one undo entry.
 *
 * Clearing touches `doc.pairings` and nothing else. A cleared note's syllable returns to the tray because the tray is worked
 * out from the queue and the map: a slot is placed when some note carries a pairing from it.
 */

import { firstPass, slotKey, type PairingMap, type Slot } from './pairings';

/** The scopes Clear offers, in the order the pill opens them. */
export type ClearScope = 'measure' | 'toEnd' | 'all';
export const CLEAR_SCOPES: readonly ClearScope[] = ['measure', 'toEnd', 'all'];

/** One sung note in document order: every note but a rest. */
export interface PlacementNote {
	id: string;
	measureIndex: number;
	/** May a syllable begin here? False for a tie's continuation (`syllableTargetIds`). */
	target: boolean;
}

/** The notes a scope covers, from the selected note. Empty where it needs a selection and there is none. */
export function noteIdsInScope(notes: readonly PlacementNote[], selectedId: string | null, scope: ClearScope): string[] {
	if (scope === 'all') return notes.map((n) => n.id);
	const at = selectedId === null ? -1 : notes.findIndex((n) => n.id === selectedId);
	if (at === -1) return [];
	if (scope === 'toEnd') return notes.slice(at).map((n) => n.id);
	const measure = notes[at].measureIndex;
	return notes.filter((n) => n.measureIndex === measure).map((n) => n.id);
}

/**
 * The map with those notes' entries removed, or `null` when nothing was there
 * to remove (so the caller pushes no undo entry for a press that did nothing).
 *
 * Every kind of entry goes: a syllable, a melisma mark, an `empty` mark. A
 * placement is whatever the map holds for the note. THE WHOLE PIECE returns an
 * empty map, which also drops entries whose note no longer exists (an orphan
 * from a re-upload), as the retired Start placement over did.
 */
export function clearPlacements(
	map: PairingMap,
	notes: readonly PlacementNote[],
	selectedId: string | null,
	scope: ClearScope,
): PairingMap | null {
	if (scope === 'all') return Object.keys(map).length > 0 ? {} : null;
	const next: PairingMap = { ...map };
	let removed = 0;
	for (const id of noteIdsInScope(notes, selectedId, scope)) {
		if (id in next) {
			delete next[id];
			removed++;
		}
	}
	return removed > 0 ? next : null;
}

/** The slots that some note's pairing came from, by key: by origin rather than by text, so two identical syllables in one line are two slots. */
export function placedSlotKeys(map: PairingMap): ReadonlySet<string> {
	return new Set(Object.values(map).flatMap((p) => (p.kind === 'syllable' ? [slotKey(p.origin)] : [])));
}

/** The tray's remaining syllables: the slots no note's pairing came from, in the queue's order. */
export function unplacedSlots(slots: readonly Slot[], map: PairingMap): Slot[] {
	const placed = placedSlotKeys(map);
	return slots.filter((s) => !placed.has(slotKey(s.origin)));
}

/**
 * Seat the tray's remaining syllables one per open note, in order, from the
 * selected note to the end. An open note is one that carries no decision at
 * all (`map[id] === undefined`, the test `nextOpenSyllableTarget` applies), so a
 * note that already holds a syllable is skipped, and so is a melisma or an
 * `empty` mark: melismas are left to the singer. It stops at the end rather
 * than wrapping. `null` when nothing would be placed.
 *
 * The pairing is `firstPass`, the same one the retired handler used; the page
 * runs `seatCliticFolds` over the result.
 */
export function placeFromHere(
	map: PairingMap,
	notes: readonly PlacementNote[],
	selectedId: string | null,
	slots: readonly Slot[],
): PairingMap | null {
	const at = selectedId === null ? -1 : notes.findIndex((n) => n.id === selectedId);
	if (at === -1) return null;
	const open = notes
		.slice(at)
		.filter((n) => n.target && map[n.id] === undefined)
		.map((n) => n.id);
	const remaining = unplacedSlots(slots, map);
	if (open.length === 0 || remaining.length === 0) return null;
	return { ...map, ...firstPass(open, remaining) };
}
