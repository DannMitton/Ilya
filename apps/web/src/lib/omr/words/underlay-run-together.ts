/**
 * Three faults of the reader's own word boxes, put right before anything else reads the row (song trial, 2026-12-24).
 *
 * 1. A BOX THAT RUNS OVER ITS NEIGHBOURS (`boxesApart`). The reader sometimes gives a word's last letter the ink of everything after it:
 *    «ста» of «ста-ту-и» was given a box that reached past «и», so its centre stood after the centre of «ту», and the row was read as
 *    «ту ста и». Words of one row do not lie inside one another, so a box that wholly holds the next word's box is cut where that begins.
 * 2. «Й» RUN TOGETHER WITH THE NEXT WORD (`splitAfterShortI`). «безмятежный островок», set close, came back as «тежныйостро», and «й» was
 *    sung on the next word's first note. After «ы» or «и», «й» closes a Russian word before any vowel: the dictionary holds no word with
 *    «ый» or «ий» and a vowel after it. So the token is two words there.
 * 3. A SYLLABLE WITH THE START OF ITS LINE STUCK TO IT (`lineApart`). A line that sustains «ешь» came back as «ешь—» and a dash nine letters
 *    wide. Read as a hyphen, the first carried the word on into whatever stood past the line: «по-ешь-е» for «по-ешь».
 *
 * Pure. No DOM.
 */
import type { Token } from './underlay-seat';

const LETTER = /\p{L}/u;
const CLOSED_BY_SHORT_I = /^(.*\p{L}[ыиі]й)([аеёиоуыэюяіѣ]\p{L}.*)$/iu;

/**
 * The token with its box ended at `x`. Only the last letter's box may be cut: where another reaches as far, the letters are not where the
 * boxes say, and the token stays as it was.
 */
function endedAt(t: Token, x: number): Token {
	const syms = t.syms?.map((y) => (y.x1 > x ? { ...y, x1: x } : y));
	if (x <= t.x0 || syms?.some((y) => y.x0 >= y.x1)) return t;
	return { ...t, x1: x, ...(syms ? { syms } : {}) };
}

/**
 * The row's tokens, in x order, with no box reaching over the hyphen or the mark after it, and no word's box wholly inside the one before it.
 *
 * The reader draws a word's last letter as wide as the space it found to the word's right, so the box can end past the hyphen that follows.
 * The row is read by the middles of its boxes, and the hyphen then stood BEFORE its syllable: «о, вый - ди» came back as «о-вый ди». The
 * syllable's own middle stood too far right as well, over the next note («лю-бовь», Sokolov op. 27 no. 1).
 */
export function boxesApart(tokens: readonly Token[]): Token[] {
	const row = [...tokens].sort((a, b) => a.x0 - b.x0);
	return row.map((t, i) => {
		if (!LETTER.test(t.text)) return t;
		const mark = row[i + 1];
		const own = mark && !LETTER.test(mark.text) && mark.x0 < t.x1 ? endedAt(t, mark.x0) : t;
		const next = row.slice(i + 1).find((n) => LETTER.test(n.text));
		return !next || next.x0 <= own.x0 || next.x1 > own.x1 ? own : endedAt(own, next.x0);
	});
}

/** The token as two where «ый» or «ий» stands before a vowel; else itself, alone. */
export function splitAfterShortI(token: Token): Token[] {
	const found = CLOSED_BY_SHORT_I.exec(token.text);
	if (!found) return [token];
	const chars = Array.from(found[1]).length;
	const nth = Array.from(found[1]).filter((c) => LETTER.test(c)).length;
	const at = token.syms ? token.syms.findIndex((_, k) => token.syms!.slice(0, k + 1).filter((y) => LETTER.test(y.c)).length === nth + 1) : -1;
	const [end, start] = at > 0 ? [token.syms![at - 1].x1, token.syms![at].x0] : Array(2).fill(token.x0 + ((token.x1 - token.x0) * chars) / Array.from(token.text).length);
	return [
		{ ...token, text: found[1], x1: end, ...(at > 0 ? { syms: token.syms!.slice(0, at) } : {}) },
		{ ...token, text: found[2], x0: start, ...(at > 0 ? { syms: token.syms!.slice(at) } : {}) },
	];
}

/** A dash at least this wide, in ink heights of the row, is a line that sustains a syllable, and no hyphen. JUDGEMENT. */
const LINE = 4;
const LONE_DASH = /^[-–—]+$/u;
const DASH_STUCK = /[–—]+$/u;

/** The row's tokens, in x order, with no dash left on a syllable that a sustaining line follows. */
export function lineApart(tokens: readonly Token[], inkHeight: number): Token[] {
	return tokens.map((t, i) => {
		const next = tokens[i + 1];
		if (!next || !LETTER.test(t.text) || !DASH_STUCK.test(t.text) || !LONE_DASH.test(next.text.trim()) || next.x1 - next.x0 < LINE * inkHeight) return t;
		const text = t.text.replace(DASH_STUCK, '');
		const syms = t.syms?.filter((y) => !LONE_DASH.test(y.c));
		return { ...t, text, ...(syms && syms.length > 0 ? { syms, x1: syms[syms.length - 1].x1 } : {}) };
	});
}
