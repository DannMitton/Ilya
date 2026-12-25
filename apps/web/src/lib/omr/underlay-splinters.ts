/**
 * Puts a splinter back on its syllable (lane 188, 2026-12-24).
 *
 * Widely set type makes the reader see a space inside a syllable: «м и», «ра з», «те м». The splinter has no vowel, so it
 * takes no note, and `assertVowelPerNote` drops it: «ми-ло-го» was written «и-ло-го». Here a token of consonants alone is joined to the token beside it,
 * before anything else reads the row.
 *
 * WHAT IT CHECKS. The token holds letters only and no vowel letter; it is no word by itself (`OWN_WORDS`: «в», «с», «к», and the particles «ж» and «б», which are
 * `foldClitics`'s to judge); and the token beside it touches it with a letter and stands within `NEAR` of the row's ink height. Where both neighbours do, the nearer takes it. A
 * splinter that ends in «ь» closes a syllable («ди шь»), so it goes to the left, and from further (`NEAR_SOFT`).
 * A capital is never joined to the token on its left.
 *
 * A lone «н» that belongs to no syllable on its left, before a consonant it cannot open a word with, is the word «и», misread: «рѣчь, н грустно» is
 * «рѣчь, и грустно» (Tchaikovsky op. 38 no. 3). It then has its note again, where before it was lost or stuck to the next word.
 *
 * WHAT FOLLOWS when it is wrong: a letter stands on the wrong side of a space. Without it the letter was lost.
 *
 * Pure.
 */
import type { Token } from './underlay-seat';
import { VOWEL } from './underlay-units';

/** The widest space a splinter is joined across, in ink heights of the row. The spaces between words start at about the same width, which is why only a token that is no word is joined. */
export const NEAR = 0.85;
/** The same, for a splinter that ends in a soft sign, which can only close the syllable on its left. */
export const NEAR_SOFT = 1.6;

/** A period in front is the hyphen before the syllable, misread: «мо .р я» is «мо-ря». It stays, for `joinGaps` to judge. */
const LETTERS_ONLY = /^\.?[\p{L}\p{M}]+$/u;
/** The hyphen may be there too, read with the letters: «-кр а» is «-кра». Letters that end in «н» after a hyphen are `SYLLABLE_IN_N`'s. */
const HYPHEN_THEN_LETTERS = /^[-–—‐‑][\p{L}\p{M}]*(?!н)[\p{L}\p{M}]$/u;
const LETTERS_AND_CLOSING = /^[\p{L}\p{M}]+[\p{P}]*$/u;
/** A hard sign closes its word, so nothing is joined after it: «зачѣмъ г» is never «зачѣмъг». */
const ENDS_LETTER = /[\p{L}\p{M}](?<!ъ)$/iu;
const OPENS_LETTER = /^\p{Ll}/u;
const OWN_WORDS = /^(?:[вскжб]|[вск]ъ|[жб]ъ)$/iu;

/** «и» and «н» are one shape on a worn page. No Russian word opens with «н» and another consonant but «р» («нрав»), and none is «н» alone: before one, it is «и». */
const LONE_N = /^н$/iu;
const NO_ONSET = /^[бвгджзйклмнпстфхцчшщ]/iu;

/**
 * A hyphen, then consonants that end in «н», is a syllable of its own whose «и» was read as «н»: «о-чн печально» is «о-чи печально», and never
 * «о чнпе-чально». It is left for `mendCloseSet` (`underlay-close-set.ts`), which asks the dictionary.
 */
const SYLLABLE_IN_N = /^\p{L}+н[\p{P}]*$/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;

function splinter(text: string): boolean {
	const letters = text.replace(/[^\p{L}\p{M}]/gu, '');
	return (LETTERS_AND_CLOSING.test(text) || LETTERS_ONLY.test(text) || HYPHEN_THEN_LETTERS.test(text)) && !VOWEL.test(letters) && !OWN_WORDS.test(letters);
}

function join(a: Token, b: Token): Token {
	return { text: a.text.trim() + b.text.trim(), x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), ...(a.syms && b.syms ? { syms: [...a.syms, ...b.syms] } : {}) };
}

/** The row's tokens, in x order, with each splinter joined to its syllable. `inkHeight` is the row's, in the pixels the boxes are in. */
export function joinSplinters(tokens: readonly Token[], inkHeight: number): Token[] {
	const row = [...tokens].sort((a, b) => a.x0 - b.x0);
	for (let i = 0; i < row.length; i++) {
		const text = row[i].text.trim();
		if (!splinter(text)) continue;
		const soft = text.replace(/[^\p{L}\p{M}]/gu, '').toLowerCase().endsWith('ь');
		const before = row[i - 1];
		const after = row[i + 1];
		if (before && HYPHEN_AT_END.test(before.text.trim()) && SYLLABLE_IN_N.test(text)) continue;
		const left = before && ENDS_LETTER.test(before.text.trim()) && OPENS_LETTER.test(text) ? row[i].x0 - before.x1 : Infinity;
		const right = !soft && after && (LETTERS_ONLY.test(text) || HYPHEN_THEN_LETTERS.test(text)) && OPENS_LETTER.test(after.text.trim()) ? after.x0 - row[i].x1 : Infinity;
		if (left > NEAR * inkHeight && after && LONE_N.test(text) && NO_ONSET.test(after.text.trim())) {
			const read = text === 'Н' ? 'И' : 'и';
			row[i] = { ...row[i], text: read, ...(row[i].syms ? { syms: row[i].syms!.map((y) => ({ ...y, c: read })) } : {}) };
			continue;
		}
		if (Math.min(left, right) > (soft ? NEAR_SOFT : NEAR) * inkHeight) continue;
		if (left <= right) {
			row.splice(i - 1, 2, join(before, row[i]));
			i--;
		} else {
			row.splice(i, 2, join(row[i], after));
			i--;
		}
	}
	return row;
}
