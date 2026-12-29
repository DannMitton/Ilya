/**
 * Tokens from a reader's word boxes (N.135).
 *
 * `splitTokens` is the first harness's `tokens_of`
 * (`docs/sessions/measure-n135-underlay-harness_2026-10-15/score44.py`, lines
 * 21 to 30, with `common2.py`'s `split_internal`): a word box that holds a
 * non-letter between letters, a hyphen or the period or dash a reader gives
 * where the print has a short underscore, is split there into one token for
 * each part, the box shared among the parts by their letters. This is what
 * raised reader (a) from 1,391 to 1,761 of 2,538 syllables right in the
 * harness's own count (`report-code-n135-underlay-harness_r1_2026-10-15.md`,
 * 4.2), so the measured numbers rest on it.
 *
 * Two departures, both so that `sewWords` can read the result:
 *
 * - The harness dropped the non-letter run. Here every part but the last keeps
 *   a hyphen at its end, so that «су-е» gives «су-» and «е» and the two sew
 *   into one word.
 * - A token with no letter is kept (a lone hyphen, an extender, a mark),
 *   because `seatTokens` and `sewWords` read it; the harness dropped it. A lone
 *   long dash, wider than half the row's ink height, is an empty mark, with `longDash: true` and its box unchanged. It ends the
 *   row's words; the page's words join across it where `dashJoins` passes it (`underlay-dash-join.ts`).
 *
 * `rowWordSpans` sews a row's tokens into the words `rowLanguage` judges.
 *
 * Pure.
 */
import { kindOf, type Seat, type Token } from './underlay-seat';
import { letterBoxes, VOWEL, type VowelBoxCounts } from './underlay-units';
import { sewWords } from './underlay-words';
import { endsWord } from './word-ends';

/** A run of non-letters (and no mark) between two letters. */
const INTERNAL = /(?<=[\p{L}\p{M}])[^\p{L}\p{M}]+(?=[\p{L}\p{M}])/u;
const LETTER = /\p{L}/gu;
/** A dash longer than a hyphen, read as part of the syllable before it: «на—», «Ю———». */
const DASH_STUCK = /\s*[–—][-–—‐‑\s]*$/u;

export interface SplitOptions {
	/** The row's ink height in the pixels the boxes are in; absent, no dash is called a long dash. */
	inkHeight?: number;
	/** Where the parts of a split token's boxes came from is added here (`VowelBoxCounts`); absent, not counted. */
	boxes?: VowelBoxCounts;
}

const letters = (s: string): number => (s.match(LETTER) ?? []).length;

/**
 * A syllable, and the dash that the reader wrote on its end as a mark of its own. A hyphen carries the word on. An extender line stands after a
 * word's last syllable, and an em dash stands between two words («Москва — город»), so neither may: `dashJoins` judges the mark, by the
 * dictionary, as it judges a long dash that stands alone. «одна—из» was one word (Mussorgsky, Sunless no. 3). Asked of the row that is
 * seated only, so that the choice among the rows' looks does not change.
 */
export function dashApart(token: Token): Token[] {
	const text = token.text.trim();
	const stuck = DASH_STUCK.exec(text)?.[0] ?? '';
	const own = text.slice(0, text.length - stuck.length);
	if (stuck === '' || letters(own) === 0) return [token];
	const syms = token.syms?.slice(0, -[...stuck].filter((c) => c.trim() !== '').length);
	const end = syms?.at(-1)?.x1 ?? token.x1;
	return [{ ...token, text: own, x1: end, ...(syms ? { syms } : {}) }, { text: '', x0: end, x1: token.x1, longDash: true }];
}

/** The tokens of a row, in x order: see the header. */
export function splitTokens(tokens: readonly Token[], options: SplitOptions = {}): Token[] {
	const out: Token[] = [];
	for (const token of [...tokens].sort((a, b) => a.x0 - b.x0)) {
		const text = token.text.trim();
		if (letters(text) === 0) {
			const longDash = options.inkHeight !== undefined && kindOf(text) === 'joint' && token.x1 - token.x0 > 0.5 * options.inkHeight;
			// A LONG DASH IS A MARK FOR THE ROW'S WORDS AND A JOINT FOR THE PAGE'S WORDS WHERE THE JOIN TEST PASSES (`docs/sessions/brief-code-long-dash-joins-the-word_r4_2026-12-04.md`). Here it checks nothing and decides one thing: a
			// hyphen-only box wider than half the ink height keeps its box and its `longDash: true` flag, and its text is '' (an empty
			// mark, which `sewWords` drops), so `rowWordSpans` ends a word at it. `seatPage` then hands it to `seatTokens` as a joint,
			// `-`, where the print and the dictionary both witness the join (`dashJoins`, `underlay-dash-join.ts`), so the page's words
			// sew across it there. WHY NOT HERE: a joint here would move seats through `rowWordSpans`. The `longDash` flag also counts the dashes for the
			// console and for `?extender=a|b` (`underlay-extender.ts`), which reads the box and not the text.
			out.push(longDash ? { ...token, text: '', longDash: true } : { ...token, text });
			continue;
		}
		const parts = text.split(INTERNAL).filter((p) => p !== '');
		// A mark that ends a word ends it inside a box too: «рывомъ,какъ» is two words, and no hyphen joins them (`word-ends.ts`).
		const marks = text.match(new RegExp(INTERNAL, 'gu')) ?? [];
		const joint = (i: number): string => (endsWord(marks[i] ?? '', parts[i + 1]) ? marks[i].trim() : '-');
		if (parts.length === 1) {
			out.push({ ...token, text });
			continue;
		}
		const total = parts.reduce((n, p) => n + letters(p), 0);
		// EACH PART IS PLACED WHERE ITS OWN VOWEL'S INK IS (row 181; Dann 2026-11-05 00:32 and 00:35, `OPEN.md`, "THE VOWEL IS THE NUCLEUS"; `CONTRACT.md` §0.2). WHAT IT CHECKS: that the token's letter boxes are its letters (`letterBoxes`); then a part
		// of exactly one vowel letter takes that letter's box, and a part of two vowels or more, or none, takes the span of its own
		// letters' boxes. WHY: the letter share put a part a share of the way along the word's box, not where its vowel is. WHAT FOLLOWS
		// when it fails: the letter share stands and the token is counted (`fallbackNoMatch`). Each part carries its own letter boxes
		// on (`syms`), so `cutUnits` can place the pieces of a part. RELATION: `seatTokens` is unchanged; `VOWEL` is `underlay-units.ts`'s.
		const own = letterBoxes({ ...token, text });
		if (!own && options.boxes) options.boxes.fallbackNoMatch++;
		let x = token.x0;
		let at = 0;
		parts.forEach((p, i) => {
			const label = i < parts.length - 1 ? `${p}${joint(i)}` : p;
			const mine = own ? own.slice(at, at + letters(p)) : [];
			at += letters(p);
			if (own && mine.length > 0) {
				const vowels = mine.filter((b) => VOWEL.test(b.c));
				const [lo, hi] = vowels.length === 1 ? [vowels[0].x0, vowels[0].x1] : [Math.min(...mine.map((b) => b.x0)), Math.max(...mine.map((b) => b.x1))];
				out.push({ text: label, x0: lo, x1: hi, syms: mine });
				if (options.boxes) options.boxes.placed++;
				return;
			}
			const width = ((token.x1 - token.x0) * letters(p)) / total;
			out.push({ text: label, x0: x, x1: x + width });
			x += width;
		});
	}
	return out;
}

/** The token indices in x-centre order: the order `sewWords` reads a row. */
function byCentre(tokens: readonly Token[]): number[] {
	return tokens.map((_, i) => i).sort((a, b) => tokens[a].x0 + tokens[a].x1 - (tokens[b].x0 + tokens[b].x1));
}

/** Seats for words only: each syllable token on a note of its own, as `sewWords` reads a seat. `note` is the token's place in x order. */
function asSeats(tokens: readonly Token[], order: readonly number[]): Seat[] {
	return order.map((at, i) => {
		const t = tokens[at];
		const kind = kindOf(t.text);
		return {
			token: i,
			kind,
			text: t.text,
			x: (t.x0 + t.x1) / 2,
			note: kind === 'syllable' ? i : null,
			offset: null,
			unseated: false,
			runTogether: false,
		};
	});
}

/**
 * The words a row's tokens make, each with the indices (in the list given) of
 * the syllable tokens that make it: a hyphen joins, a lone hyphen joins its
 * neighbours, and the joins' text is the word.
 */
export function rowWordSpans(tokens: readonly Token[]): { text: string; tokens: number[] }[] {
	const order = byCentre(tokens);
	return sewWords(asSeats(tokens, order)).map((w) => ({ text: w.syllables.map((s) => s.text).join(''), tokens: w.syllables.map((s) => order[s.note]) }));
}
