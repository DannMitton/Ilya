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

/** The letters of a row that stand in words the dictionary holds. */
function knownLetters(row: RowLayout, read: readonly WordBox[], seams: Seams): number {
	const known = rowWordSpans(pageTokens(row, read)).filter((w) => wordKnown(w.text, seams.isWord) === true);
	return known.reduce((n, w) => n + (w.text.match(/\p{L}/gu)?.length ?? 0), 0);
}

/** A pale row read at both its levels: the reading with more letters in dictionary words, and the first where they are equal. */
export function betterReading(first: { row: RowLayout; read: WordBox[] }, second: { row: RowLayout; read: WordBox[] }, seams: Seams): { row: RowLayout; read: WordBox[] } {
	return knownLetters(second.row, second.read, seams) > knownLetters(first.row, first.read, seams) ? second : first;
}
