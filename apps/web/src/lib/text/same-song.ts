/**
 * Whether two texts are the words of one song, however roughly either was read. Two questions rest on it: what stays when a new score replaces a
 * song (`score/score-arrival.svelte.ts`), and whether a poem belongs to the score it was added to (`poem-question.svelte.ts`).
 *
 * It is the poem library's own measure (`poem-match.ts`): the best stretch that the two texts' letters share, against the shorter text. So a scan
 * of one page still matches the whole song, and a word read in pieces, a misread letter, or an old spelling costs little.
 *
 * MEASURED 2026-12-26. 41 readings of scans and photographs, each against its own poem or a cleaner copy of the same song: the lowest of the
 * 35 pairs scored 0.427. Those readings against each other and against every poem of another song in the library, and 62,000 pairs of different
 * poems: the highest scored 0.115, where both texts had 80 letters. The line, 0.15, is the library's.
 *
 * SHORT TEXTS SHARE LETTERS BY CHANCE. Pieces of different poems reached a stretch of 24, whatever their length, so a stretch under 30 (fifteen
 * letters in a row) proves nothing; and a text under 80 letters cannot show that it is different.
 */
import { alignLetters, foldLetters, letterCodes, MIN_QUERY_LETTERS, MIN_SCORE } from './poem-match';
import { sameWords } from './same-words';

export type SongVerdict = 'same' | 'different' | 'unsure';

/** The least score of a shared stretch that chance does not reach. */
export const MIN_STRETCH = 30;

export function compareSongs(a: string, b: string): SongVerdict {
	if (a.trim() !== '' && sameWords(a, b)) return 'same';
	const [short, long] = [foldLetters(a), foldLetters(b)].sort((x, y) => x.length - y.length);
	if (short === '') return 'unsure';
	const stretch = alignLetters(letterCodes(short), letterCodes(long)).score;
	if (stretch >= MIN_STRETCH && stretch / (2 * short.length) >= MIN_SCORE) return 'same';
	return short.length >= MIN_QUERY_LETTERS ? 'different' : 'unsure';
}
