/**
 * The row to seat in a system where no row passes `rowLanguage` (N.135, brief
 * `brief-n135-row-fallback_r3`, Phase 1 "DS", dictionary sewing).
 *
 * A publisher who sets wide-spaced syllables with low marks between them gives
 * a row the reader reads exactly and `rowLanguage` throws away: «ме ло чи» is
 * three tokens, none of them a word. Here the row's words are sewn, left to
 * right, by dynamic programming: from each position, 1 to `MAX_JOIN`
 * consecutive words are tried as one, a join of two or more allowed only where
 * the dictionary holds the joined word. The sewing with the most known letters
 * wins. The row qualifies when its sewn words hold at least `MIN_WORDS` words
 * of `MIN_LETTERS` letters or more and `rowLanguage` calls them Russian.
 *
 * The sewing is for this test only: the caller seats the row's tokens as they
 * are. The first qualifying row, top to bottom, is the one chosen. A row of
 * noise («і», «у», «т т ь») has no word the dictionary holds, so it never
 * qualifies.
 *
 * Whether the page is the piano alone is not known here: `applyUnderlay`
 * (`underlay-song.ts`) already drops a piano-only page's words.
 *
 * Pure.
 */
import { rowLanguage, wordKnown } from './underlay-language';

/** The most words joined into one. */
export const MAX_JOIN = 4;
/** A row qualifies with at least this many sewn words of `MIN_LETTERS` letters or more. */
export const MIN_WORDS = 3;

const letterCount = (word: string): number => [...word.replace(/[^\p{L}]/gu, '')].length;

/**
 * The row's words sewn by the dictionary: the sewing with the most known
 * letters. On equal known letters, `tie` decides: `'more'` (the default, and
 * what `fallbackRow` uses) takes the sewing with more pieces, so a word the
 * reader read whole is never joined to its neighbour for nothing; `'fewer'`
 * takes the one with fewer pieces, so a joined word that is in the dictionary
 * wins even where every piece is a word too. The long-dash join passes
 * `'fewer'` (`underlay-dash-join.ts`, DESK RULING 2026-12-04). `maxJoin` is
 * `MAX_JOIN` by default; the long-dash join passes its own (`DASH_MAX_JOIN`).
 */
export function sewByDictionary(words: readonly string[], isWord: (word: string) => boolean, maxJoin = MAX_JOIN, tie: 'more' | 'fewer' = 'more'): string[] {
	const n = words.length;
	// best[i]: the best (known letters, pieces) for words[i..], and the length of the first piece that gives it.
	const best: { known: number; pieces: number; take: number }[] = Array.from({ length: n + 1 }, () => ({ known: 0, pieces: 0, take: 0 }));
	for (let i = n - 1; i >= 0; i--) {
		let chosen = { known: -1, pieces: -1, take: 1 };
		for (let k = 1; k <= Math.min(maxJoin, n - i); k++) {
			const joined = words.slice(i, i + k).join('');
			const here = wordKnown(joined, isWord);
			if (k >= 2 && here !== true) continue;
			const known = (here === true ? letterCount(joined) : 0) + best[i + k].known;
			const pieces = 1 + best[i + k].pieces;
			if (known > chosen.known || (known === chosen.known && (tie === 'more' ? pieces > chosen.pieces : pieces < chosen.pieces))) chosen = { known, pieces, take: k };
		}
		best[i] = chosen;
	}
	const sewn: string[] = [];
	for (let i = 0; i < n; i += best[i].take) sewn.push(words.slice(i, i + best[i].take).join(''));
	return sewn;
}

/** The index of the first row, top to bottom, that qualifies once sewn; null where none does. */
export function fallbackRow(rows: readonly (readonly string[])[], isWord: (word: string) => boolean): number | null {
	for (const [r, words] of rows.entries()) {
		const sewn = sewByDictionary(words, isWord);
		const counted = sewn.filter((w) => wordKnown(w, isWord) !== null).length;
		if (counted >= MIN_WORDS && rowLanguage(sewn, isWord) === 'russian') return r;
	}
	return null;
}


/** A row taken by its count has at least this many syllables, and a known word at least this long. JUDGEMENT. */
export const COUNTED_SYLLABLES = 4;
export const COUNTED_WORD = 4;
/** And its syllables are as many as the notes that sing, or fewer or more by at most this share of them. */
export const COUNTED_OFF = 0.2;

/**
 * The row to seat where neither `rowLanguage` nor `fallbackRow` finds one (lane 188): a short row whose few words are each
 * read a letter wrong has too few known words for either, and the whole system's words were lost for it. The notes are the other witness. The first row
 * whose syllables match the system's free notes in number, or nearly, and which holds, once sewn, one known word long enough not to be chance, is taken; null where none does.
 * A row of scraps has no such word, and seldom the number.
 */
export function countedRow(rows: readonly (readonly string[])[], syllables: readonly number[], free: number, isWord: (word: string) => boolean): number | null {
	const at = rows.findIndex((words, r) => syllables[r] >= COUNTED_SYLLABLES && Math.abs(syllables[r] - free) <= COUNTED_OFF * free && sewByDictionary(words, isWord, MAX_JOIN, 'fewer').some((w) => letterCount(w) >= COUNTED_WORD && wordKnown(w, isWord) === true));
	return at < 0 ? null : at;
}
