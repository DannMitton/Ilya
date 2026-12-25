/**
 * The notes of one system, each standing after the one sung before it (2026-12-25).
 *
 * homr writes a voice's notes in the order they are sung, and gives each the place on the page where it was looking as it wrote it. The
 * order is right far more often than the place: two notes set close together can come back with their places exchanged (Tchaikovsky op. 38
 * no. 2: 1194, then 1139). The words are seated by place and written in the order of the notes, so «ручьи текли»
 * became «и ручь текли», and «едва» became «ва ед».
 *
 * WHAT IT DOES. Where a note stands left of the note sung before it:
 *  1. and the two would stand in order among their neighbours with their places exchanged, they exchange them;
 *  2. otherwise one of the two is far from where it belongs, and it is put halfway between its neighbours. Which one: the fewest notes are moved.
 * A note in another voice, a cue note, a grace note, and a chord tone begin again at an earlier place by right, so they are neither moved nor asked.
 *
 * WHEN IT IS WRONG: a syllable stands one note away from its own, which is where it stood before.
 *
 * Pure.
 */
import type { NotePlace } from './underlay-seat';

/** The places, by index, that stay where they are: the longest run that only goes to the right. */
function inOrder(xs: readonly number[]): Set<number> {
	const length = xs.map(() => 1);
	const from = xs.map(() => -1);
	xs.forEach((x, i) => {
		for (let j = 0; j < i; j++) {
			if (xs[j] < x && length[j] + 1 > length[i]) {
				length[i] = length[j] + 1;
				from[i] = j;
			}
		}
	});
	const kept = new Set<number>();
	for (let i = length.indexOf(Math.max(0, ...length)); i >= 0; i = from[i]) kept.add(i);
	return kept;
}

/** `notes` are one system's, in the order they are sung; the same list where nothing is out of place. */
export function notesInOrder(notes: readonly NotePlace[]): NotePlace[] {
	const own = notes.flatMap((n, i) => (n.skip || n.wouldSkip ? [] : [i]));
	const xs = own.map((i) => notes[i].x);
	if (xs.every((x, k) => k === 0 || x > xs[k - 1])) return [...notes];
	for (let k = 1; k < xs.length; k++) {
		if (xs[k] < xs[k - 1] && (k < 2 || xs[k - 2] < xs[k]) && (k + 1 >= xs.length || xs[k - 1] < xs[k + 1])) [xs[k - 1], xs[k]] = [xs[k], xs[k - 1]];
	}
	const kept = inOrder(xs);
	for (let k = 0; k < xs.length; k++) {
		if (kept.has(k)) continue;
		let end = k;
		while (end < xs.length && !kept.has(end)) end++;
		const [left, right] = [xs[k - 1], xs[end]];
		// At a system's edge there is one neighbour only, and nothing says how far from it the note belongs.
		if (left !== undefined && right !== undefined) for (let i = k; i < end; i++) xs[i] = left + ((right - left) * (i - k + 1)) / (end - k + 1);
		k = end;
	}
	const now = new Map(own.map((i, k) => [i, xs[k]]));
	return notes.map((n, i) => (now.has(i) && now.get(i) !== n.x ? { ...n, x: now.get(i)! } : n));
}
