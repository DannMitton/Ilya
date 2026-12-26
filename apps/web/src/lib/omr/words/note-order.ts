/**
 * The notes of one voice stand left to right in the order the file writes them. The score reader sometimes gives a note a place to
 * the left of the note before it, or on it (one note in about 120, measured on 20 scans, 2026-12-25), and a syllable then goes to
 * the wrong note: in Musorgsky's Sunless 2, bar 3, «че» was seated between «ска» and «зал».
 *
 * Two neighbours can come back with their places exchanged (Tchaikovsky op. 38 no. 2: «ручьи текли» was seated as «и ручь текли»). Where the
 * two would stand in order among the notes beside them, they exchange places, since each place is where a note is printed.
 *
 * Of the rest, `inPrintedOrder` keeps the longest run of places that go left to right, and spaces every other note evenly between the kept
 * notes on its two sides. Before the first kept note, or after the last, a note keeps the place it was given. A cue note or a second
 * voice (`wouldSkip`) starts the bar again, so its place stands and is not read.
 */
import type { NotePlace } from './underlay-seat';

/** The indices of the longest strictly rising run of `xs`; of two as long, the one that ends furthest left. */
function rising(xs: readonly number[]): number[] {
	const length = xs.map(() => 1);
	const before = xs.map(() => -1);
	let last = -1;
	for (let i = 0; i < xs.length; i++) {
		for (let j = 0; j < i; j++) if (xs[j] < xs[i] && length[j] + 1 > length[i]) [length[i], before[i]] = [length[j] + 1, j];
		if (last < 0 || length[i] > length[last] || (length[i] === length[last] && xs[i] < xs[last])) last = i;
	}
	const run: number[] = [];
	for (let i = last; i >= 0; i = before[i]) run.unshift(i);
	return run;
}

export function inPrintedOrder(notes: readonly NotePlace[]): NotePlace[] {
	const own = notes.flatMap((n, i) => (n.wouldSkip ? [] : [i]));
	const xs = own.map((i) => notes[i].x);
	for (let k = 1; k < xs.length; k++) {
		if (xs[k] < xs[k - 1] && (k < 2 || xs[k - 2] < xs[k]) && (k + 1 === xs.length || xs[k - 1] < xs[k + 1])) [xs[k - 1], xs[k]] = [xs[k], xs[k - 1]];
	}
	const kept = rising(xs);
	for (let k = 0; k + 1 < kept.length; k++) {
		const [from, to] = [kept[k], kept[k + 1]];
		for (let i = from + 1; i < to; i++) xs[i] = xs[from] + ((xs[to] - xs[from]) * (i - from)) / (to - from);
	}
	const now = new Map(own.map((i, k) => [i, xs[k]]));
	return notes.map((n, i) => (now.has(i) && now.get(i) !== n.x ? { ...n, x: now.get(i)! } : n));
}
