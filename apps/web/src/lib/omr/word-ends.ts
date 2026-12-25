/**
 * The marks between two syllables, and what each says: the ONE place for it, for scans and photographs alike (song trial, 2026-12-24).
 *
 * The print sets a hyphen between the syllables of a word and a mark after its last letter where the word ends. The reader confuses the
 * two: a low or a worn hyphen comes back as a full stop («ук. лоны», «встре . чал») or a colon («Мно : го»), and a hyphen is seen where a
 * word ended («рѣчь,-» + «груст»). So:
 * - A comma, «;», «:», «!», «?», «…», «»», or «)» after a word's letters ENDS it, whatever hyphen was seen. «люблю, как» holds no «люка».
 * - A full stop ends a word where a CAPITAL follows. Before a small letter a sentence does not go on after its full stop, so it is a speck or
 *   a hyphen misread, and the dictionary says whether the syllables are one word (`sewHalves`, `joinGaps`).
 * - A lone COLON, or a lone low quotation mark, in the middle of the gap is a hyphen misread, and is made a full stop (`hyphensAsStops`), so that the rule above judges it.
 *
 * Every reader of these marks asks here: `sewWords`, `sewHalves` (`misread-vowels.ts`), and `joinGaps` (`underlay-gap-join.ts`).
 *
 * Pure. No DOM, no dictionary.
 */
import type { Token } from './underlay-seat';

const ENDS_A_WORD = /[,;:!?…»)]/u;
/** What stands after the last letter. */
const AFTER_LETTERS = /[^\p{L}\p{M}]*$/u;
/** Nothing but a mark, or a hyphen misread, before the first letter. */
const OPENS_CAPITAL = /^[^\p{L}]*\p{Lu}/u;

/** What stands between two syllables: a mark that ends the word, a full stop that may be a hyphen misread, or neither. */
export type Between = 'end' | 'stop' | 'nothing';

/** `before` is the text up to the gap with any mark in the gap, and `after` the text from the next syllable on. */
export function between(before: string, after: string): Between {
	const marks = AFTER_LETTERS.exec(before)?.[0] ?? '';
	if (ENDS_A_WORD.test(marks)) return 'end';
	if (!marks.includes('.')) return 'nothing';
	return OPENS_CAPITAL.test(after) ? 'end' : 'stop';
}

/** Does the print end a word between these two texts, whatever hyphen was seen there? */
export const endsWord = (before: string, after: string): boolean => between(before, after) === 'end';

/** How near the middle of the gap a colon stands to be a hyphen: the narrower side is at least this share of the wider. JUDGEMENT. */
const IN_THE_MIDDLE = 0.6;

/**
 * The row's tokens, in x order, with each lone colon, or lone low quotation mark, that stands in the middle of its gap made the full stop a
 * misread hyphen is. A printed colon stands close to the word it ends; a hyphen stands in the middle of the gap between two syllables (lane 188).
 * A thick hyphen set low comes back as «„», which in print stands against the word it opens: «зе „ ле-ны-е» is «зе-ле-ны-е» (2026-12-25).
 */
export function hyphensAsStops(tokens: readonly Token[]): Token[] {
	return tokens.map((mark, i) => {
		const [before, after] = [tokens[i - 1], tokens[i + 1]];
		if (!/^[:„]$/u.test(mark.text.trim()) || !before || !after || !/\p{L}/u.test(before.text) || !/\p{L}/u.test(after.text)) return mark;
		const [left, right] = [mark.x0 - before.x1, after.x0 - mark.x1];
		const middle = left > mark.x1 - mark.x0 && right > 0 && Math.min(left, right) >= IN_THE_MIDDLE * Math.max(left, right);
		return middle ? { ...mark, text: '.' } : mark;
	});
}
