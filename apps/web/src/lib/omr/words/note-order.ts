/**
 * The notes of one voice stand left to right in the order the file writes them. The score reader sometimes gives a note a place to
 * the left of the note before it, or on it (one note in about 120, measured on 20 scans, 2026-12-25), and a syllable then goes to
 * the wrong note: in Musorgsky's Sunless 2, bar 3, «че» was seated between «ска» and «зал».
 *
 * `inPrintedOrder` keeps the longest run of places that go left to right, and spaces every other note evenly between the kept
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
	const kept = rising(own.map((i) => notes[i].x));
	const out = [...notes];
	for (let k = 0; k + 1 < kept.length; k++) {
		const [from, to] = [kept[k], kept[k + 1]];
		const [a, b] = [notes[own[from]].x, notes[own[to]].x];
		for (let i = from + 1; i < to; i++) out[own[i]] = { ...notes[own[i]], x: a + ((b - a) * (i - from)) / (to - from) };
	}
	return out;
}
