/**
 * WHICH ROWS OF WORDS ARE PRINTED IN CYRILLIC (QUEUE row 227; Dann 2026-11-25 02:16 and 2026-11-27 10:37, `docs/memory/OPEN.md`: rows in
 * English, French, German, or Italian under the notes are "safely IGNORED, not misrepresented").
 *
 * The reader's model holds Cyrillic letters only, so a German row comes back in Cyrillic letters too («Хасй ѣѣдай» for «Nachtigall»), and
 * neither its letters nor its share of dictionary words tells the two apart: short scraps are words. What does is how SURE the reader was
 * of the shapes it was shown. Each word comes with that (tesseract's confidence, 0 to 100), at no cost in time or bytes, and it is a
 * judgment of the ink, made before the letters are written down.
 *
 * MEASURED 2026-12-24 on 23 pages of 14 editions at 400 dpi, with English, French, German, or Italian under or over the Russian: in all but
 * two systems the Russian row was read with the most confidence of its system (most of them 45 to 90, the others under 30), and in those two the Russian row is cut
 * or broken and was read as noise (2 and 3). A second model, for Latin letters, was measured beside it (tesseract's `deu`): it agrees, and
 * mends neither system, so it is not shipped.
 *
 * A row is left out, never chosen: which of the rows that stay is seated is `seatPage`'s, the first Russian one, a song's first verse.
 *
 * Pure.
 */
import type { WordBox } from './underlay-page';

/** A row read with less than this share of the confidence of its system's best row is not in Cyrillic. */
export const ROW_SHARE = 0.5;
/** Nor is a row read with less than this, whatever stands beside it: it is another script, or ink that cannot be read. */
export const ROW_FLOOR = 20;

/** The reader's confidence in a row, its words weighed by their letters; null where it gave none, or the row has no letter. */
export function rowConfidence(words: readonly WordBox[]): number | null {
	let sum = 0;
	let letters = 0;
	for (const w of words) {
		const n = (w.text.match(/\p{L}/gu) ?? []).length;
		if (w.conf === undefined || n === 0) continue;
		sum += w.conf * n;
		letters += n;
	}
	return letters === 0 ? null : sum / letters;
}

/** For each row of one system, whether it may be read as Cyrillic. A row the reader gave no confidence for may. */
export function cyrillicRows(rows: readonly (readonly WordBox[])[]): boolean[] {
	const sure = rows.map(rowConfidence);
	const best = Math.max(0, ...sure.filter((c): c is number => c !== null));
	return sure.map((c) => c === null || (c >= ROW_FLOOR && c >= ROW_SHARE * best));
}
