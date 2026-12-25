/**
 * A printed slur over the voice is a melisma Ilya observes (Dann 2026-10-20).
 *
 * Ilya never creates a melisma. A printed slur is evidence, and the first seating may observe it only where doing so makes
 * the notes and the poem's syllables come out even. Where the counts disagree (a phrasing slur over a syllabic passage), each
 * syllable takes one note.
 *
 * The first seating only: `mergeOnUpload` runs `firstPass` into an empty map for a score with no words of its own. A score
 * with its own words goes to `seatScoreWords`, which copies the file's cells and so keeps its melismas. The other readers of
 * `syllableTargetIds` (`Placements.targets`, `old-reader-seats.ts`, `placement-scope.ts`, `heal.ts`) are not first seatings.
 */
import type { ParseWarning } from '@ilya/score-parser';
import { mergeOnUpload, type MergeResult, type Pairing, type PairingMap, type Slot } from './pairings';
import { syllableTargetIds, slurContinuationIds, type SlurAwareEvent } from './sung-notes';

export interface ObservedTargets {
	/** The notes that may begin a syllable: today's, or today's less the slur continuations. */
	targetIds: string[];
	/** `{ kind: 'melisma' }` for each slur continuation observed; empty where the gate did not pass. */
	marks: Record<string, Pairing>;
}


/**
 * The count gate (Dann's option 1). T is today's syllable targets and C the slur
 * continuations among them; when the poem's slot count equals T minus C, the
 * seating uses T minus C and each continuation is a melisma; otherwise T, as today.
 * The gate is taken over the whole song, once per seating, and reads only the queue
 * handed to `mergeOnUpload`.
 */
export function observedTargets(events: readonly SlurAwareEvent[], queue: readonly Slot[]): ObservedTargets {
	const targets = syllableTargetIds(events);
	const continuations = slurContinuationIds(events);
	const observed = targets.filter((id) => continuations.has(id));
	if (observed.length === 0 || queue.length !== targets.length - observed.length) return { targetIds: targets, marks: {} };
	const marks: Record<string, Pairing> = {};
	for (const id of observed) marks[id] = { kind: 'melisma' };
	return { targetIds: targets.filter((id) => !continuations.has(id)), marks };
}

/** The marks written after `firstPass`, never over a note that already carries a decision. */
function withObservedMelismas(map: PairingMap, marks: Record<string, Pairing>): PairingMap {
	const next: PairingMap = { ...map };
	for (const [id, p] of Object.entries(marks)) if (next[id] === undefined) next[id] = p;
	return next;
}

/**
 * `mergeOnUpload` at the two first seatings (`+page.svelte`), with the observed
 * targets. The marks are written only where `firstPass` ran (`proposed`), so a
 * song that already has placements, or a score that speaks for itself, is untouched.
 */
export function mergeOnUploadObserving(
	existing: PairingMap,
	events: readonly SlurAwareEvent[],
	queue: readonly Slot[],
	scoreCarriesNoLyrics: boolean,
): MergeResult {
	const observed = observedTargets(events, queue);
	const merged = mergeOnUpload(
		existing,
		events.filter((ev) => ev.type !== 'rest').map((ev) => ev.id),
		observed.targetIds,
		queue,
		scoreCarriesNoLyrics,
	);
	return merged.proposed ? { ...merged, map: withObservedMelismas(merged.map, observed.marks) } : merged;
}

/**
 * Row 181 step 1: the notes a scan's printed extender sustains become `{ kind: 'melisma' }` decisions on
 * the typed path, so the print's line is a continuation there as it is on the scan path (`isContinuation`,
 * `omr/words/underlay-seat.ts`). The score parser names the notes in an `extender-notes` warning for ANY MusicXML file that prints an
 * `<extend>` (item 1 of the arrival seam, cloud-lane-88); the page calls this once on the arrival path, after the merge and before any seating, on the
 * map it holds. A note that already carries a decision keeps it (`withObservedMelismas`). The map is returned as it was where the
 * warning is absent, which is every score whose print holds no note on an extension line.
 */
export function withExtenderMelismas(map: PairingMap, warnings: readonly ParseWarning[]): PairingMap {
	const ids = warnings.find((w) => w.code === 'extender-notes')?.eventIds;
	if (!ids || ids.length === 0) return map;
	const marks: Record<string, Pairing> = {};
	for (const id of ids) marks[id] = { kind: 'melisma' };
	return withObservedMelismas(map, marks);
}
