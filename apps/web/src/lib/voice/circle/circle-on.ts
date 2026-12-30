/**
 * THE BREATHING CIRCLE is the vowel recording screen (RATIFIED by Dann 2026-12-29 18:16 UTC, and ruled into the release at 18:18). The screen it replaces is still here for one
 * release, behind `?recording=earlier`, as a way back should a singer's device need it and so that the two can be compared. After that release, take it out of `VowelCapture.svelte`.
 */
import type { TakePace } from '../capture-ritual.svelte';

export function circleOn(search: string = typeof location === 'undefined' ? '' : location.search): boolean {
	return new URLSearchParams(search).get('recording') !== 'earlier';
}

/**
 * The circle's pace, ratified with it: 2 s for the breath between the frys, which Dann found "too long" at 5 s (2026-12-29 17:49 UTC) and whose cue is one word here; and "a downtime before the
 * completion", 2 s at rest before Ilya says what became of the take. The dwell holds the lock-in and the vowel's way to its place.
 */
export const CIRCLE_PACE: TakePace = { restMs: 2000, settleMs: 2000, dwellMs: 2000 };
