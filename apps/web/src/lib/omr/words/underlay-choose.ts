/**
 * Which second look to keep (row 181).
 *
 * Each look (`underlay-looks.ts`) of a system gives rows and the reader's answer for them. A look passes where one of its
 * rows is Russian by the same test as the first look (`cyrillicRows`, `rowLanguage`). Of those that pass, the one
 * whose Russian row holds the most dictionary words is kept; on a tie, the earlier look. `seatPage` seats a system from its
 * FIRST Russian row, so a look is scored by that row, the one that would be seated. None passes: the system stays unread.
 *
 * Pure. The dictionary is the page's (`Seams`).
 */
import type { Look } from './underlay-looks';
import { rowLanguage, wordKnown } from './underlay-language';
import type { FrameTransform } from './underlay-frame';
import { pageTokens, type RowLayout, type Seams, type WordBox } from './underlay-page';
import { cyrillicRows } from './underlay-script';
import { rowWordSpans } from './underlay-tokens';

/** One look's rows and the reader's answer for each, keyed by the row's place in `layoutRows`. */
export interface LookRead {
	look: Look;
	layoutRows: readonly RowLayout[];
	reads: readonly (readonly WordBox[])[];
}

/** What a look came to: whether a row of it is Russian, and the dictionary words in the first such row. */
export interface LookScore {
	russian: boolean;
	known: number;
}

export function scoreLook(candidate: LookRead, seams: Seams): LookScore {
	const cyrillic = cyrillicRows(candidate.layoutRows.map((_, i) => candidate.reads[i] ?? []));
	for (const [i, row] of candidate.layoutRows.entries()) {
		if (!cyrillic[i]) continue;
		const words = rowWordSpans(pageTokens(row, candidate.reads[i] ?? [])).map((w) => w.text);
		if (rowLanguage(words, seams.isWord) !== 'russian') continue;
		return { russian: true, known: words.filter((w) => wordKnown(w, seams.isWord) === true).length };
	}
	return { russian: false, known: 0 };
}

/** The index of the look to keep, by its score, or null where none passes. */
export function chooseLook(scores: readonly LookScore[]): number | null {
	let best: number | null = null;
	let most = -1;
	scores.forEach((score, i) => {
		if (score.russian && score.known > most) {
			best = i;
			most = score.known;
		}
	});
	return best;
}

/** A pale row framed at its second level (`rowLevels`): `id` is the row's own, and `row` the crop, or its image. */
export interface PaleRow<Row> {
	id: number;
	row: Row;
	transform: FrameTransform;
}

/**
 * How well a row was read, in the order the measures are asked: its letters in dictionary words; those in words of the same row as whole as they can be
 * (each word's letters squared, so «туда» is more than «ту» and «да»); and, below zero, its letters in words the dictionary lacks («Яя»).
 */
function readingScore(row: RowLayout, read: readonly WordBox[], seams: Seams): readonly [number, number, number] {
	const score: [number, number, number] = [0, 0, 0];
	for (const word of rowWordSpans(pageTokens(row, read))) {
		const letters = word.text.match(/\p{L}/gu)?.length ?? 0;
		const known = wordKnown(word.text, seams.isWord);
		if (known === true) {
			score[0] += letters;
			score[1] += letters * letters;
		} else if (known === false) score[2] -= letters;
	}
	return score;
}

/** A pale row read at both its levels: the reading with the better `readingScore`, and the first where they are equal. */
export function betterReading(first: { row: RowLayout; read: WordBox[] }, second: { row: RowLayout; read: WordBox[] }, seams: Seams): { row: RowLayout; read: WordBox[] } {
	const [a, b] = [first, second].map((r) => readingScore(r.row, r.read, seams));
	const at = a.findIndex((n, i) => n !== b[i]);
	return at >= 0 && b[at] > a[at] ? second : first;
}
