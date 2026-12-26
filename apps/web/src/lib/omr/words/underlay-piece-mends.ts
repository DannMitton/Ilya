/**
 * One letter put right in a word that came back in pieces, or in the one shape that cannot be Russian (2026-12-25).
 *
 * `misread-vowels.ts` asks the count of the notes, and `misread-endings.ts` the ending. These faults leave both silent, because the number of
 * vowels stays as it was:
 *  1. A LETTER DROPPED IN 1918 (ѣ, ѳ, ѵ, і) on a page in today's spelling was never printed there. «ѳе . ле ны-е» is «зе-ле-ны-е».
 *  2. «н» BEFORE «и», read out of the «и» itself: «фи-ал .кни» is «фи-ал-ки». Never in a word that came back whole, as «Мнишек» does.
 *  3. «я» READ AS «яа», which no Russian word has: «те-бяа» is «те-бя».
 *  4. «теба» and «себа», which no word is or begins with: «те-бя», «се-бя».
 *
 * WHAT IT CHECKS. The word as read is not in the dictionary, and with that one letter changed it is, in ONE way only. The word may lie in up to
 * `MOST_PARTS` pieces with nothing between them but hyphens or full stops (a hyphen misread, `word-ends.ts`); the longest word wins, and where
 * two words of that length are possible nothing is changed. A word read whole over the same pieces wins as well: «трост-ни - ку» is «тростнику», and
 * its «трост-ни» is no «трости». Only the letter is mended here: whoever joins the pieces does so after, by its own rules.
 *
 * WHEN IT IS WRONG: a misread word becomes another word. It was no word before.
 *
 * Pure. The dictionary comes in as `isWord`.
 */
import type { Token } from './underlay-seat';
import { rowWordSpans } from './underlay-tokens';
import { wordKnown } from './underlay-language';
import { runsOf } from './underlay-close-set';
import { between } from './word-ends';
import { VOWEL } from './underlay-units';

const LETTER = /\p{L}/u;
const DROPPED = /[ѣѳѵі]/u;
const ALPHABET = Array.from('абвгдежзийклмнопрстуфхцчшщъыьэюя');
const PRONOUN = /^[тс]еба$/u;
/** A letter dropped in 1918 is a misreading only where few of the row's words have one: a row full of them is another language. */
const FEW = 1 / 3;
/** The most pieces, and the fewest letters of the word they make. JUDGEMENT: a short word is one letter from too many others. */
const MOST_PARTS = 5;
const FEWEST_LETTERS = 5;

interface At {
	token: number;
	char: number;
	c: string;
}

/** A letter to put in another's place, or '' to take it out. */
interface Change {
	at: number;
	letter: string;
}

/** One way to make a word: the letter changed, and the pieces, from `first` to `last`, whose letters it has. */
interface Mend {
	from: string;
	to: string;
	change: Change;
	letters: At[];
	first: number;
	last: number;
}

/** The changes a run of letters allows; `today` is a page in today's spelling, and `pieces` a word of two tokens or more. */
function changesOf(letters: readonly string[], today: boolean, pieces: boolean): Change[] {
	const word = letters.join('');
	if (PRONOUN.test(word)) return [{ at: 3, letter: 'я' }];
	return letters.flatMap((c, at): Change[] => {
		if (today && DROPPED.test(c)) return ALPHABET.map((letter) => ({ at, letter }));
		if (pieces && c === 'н' && letters[at + 1] === 'и' && at > 0) return [{ at, letter: '' }];
		if (c === 'а' && letters[at - 1] === 'я') return [{ at, letter: '' }];
		return [];
	});
}

/** The token with the letter at `char` changed, or taken out with its box. */
function changed(t: Token, char: number, letter: string): Token {
	const chars = Array.from(t.text);
	const nth = chars.slice(0, char).filter((c) => LETTER.test(c)).length;
	const text = [...chars.slice(0, char), chars[char] === chars[char].toLowerCase() ? letter : letter.toUpperCase(), ...chars.slice(char + 1)].join('');
	if (!t.syms) return { ...t, text };
	let seen = -1;
	const syms = t.syms.flatMap((y) => (LETTER.test(y.c) && ++seen === nth ? (letter === '' ? [] : [{ ...y, c: letter }]) : [y]));
	return { ...t, text, syms };
}

/** The row's tokens, in x order, with these letters mended, and what was mended: see the header. */
export function mendPieces(tokens: readonly Token[], isWord: (word: string) => boolean, today: boolean): { tokens: Token[]; mended: { from: string; to: string }[] } {
	const now = [...tokens];
	const mended: { from: string; to: string }[] = [];
	const spans = rowWordSpans(tokens);
	const at: At[][] = spans.map((s) => s.tokens.flatMap((t) => Array.from(tokens[t].text).flatMap((c, char) => (LETTER.test(c) ? [{ token: t, char, c: c.toLowerCase() }] : []))));
	const wordOf = (i: number): string => at[i].map((l) => l.c).join('');
	/** Nothing but a hyphen or a full stop stands between two pieces. */
	const joined = (i: number): boolean => {
		const [a, b] = [spans[i].tokens[spans[i].tokens.length - 1], spans[i + 1].tokens[0]];
		if (tokens.slice(a + 1, b).some((t) => /[^\s.\-–—‐‑]/u.test(t.text))) return false;
		return between(tokens.slice(a, b).map((t) => t.text).join(''), tokens[b].text) !== 'end' && !/^\p{Lu}/u.test(tokens[b].text.trim());
	};
	const withLetters = tokens.filter((t) => LETTER.test(t.text));
	const few = withLetters.filter((t) => DROPPED.test(t.text.toLowerCase())).length <= FEW * withLetters.length;
	const done = new Set<number>();
	spans.forEach((_, own) => {
		if (done.has(own)) return;
		const known = wordKnown(wordOf(own), isWord) === true;
		/** The longest word so far; empty until there is one. */
		let best: Mend[] = [];
		let rivals = 0;
		/** The letters of the longest word that these pieces make as they were read. */
		let asRead = 0;
		for (let first = own; first >= 0 && own - first < MOST_PARTS && (first === own || joined(first)); first--) {
			for (let last = own; last < spans.length && last - first < MOST_PARTS && (last === own || joined(last - 1)); last++) {
				const letters = at.slice(first, last + 1).flat();
				const from = letters.map((l) => l.c).join('');
				const offset = at.slice(first, own).flat().length;
				const right = wordKnown(from, isWord) === true;
				if (right) asRead = Math.max(asRead, letters.length);
				if (right || (known && !PRONOUN.test(from))) continue; // «ба» of «те-ба» is a word by chance
				for (const change of changesOf(letters.map((l) => l.c), today && few, letters[0].token !== letters[letters.length - 1].token)) {
					// The letter is in this piece, which is no word: the pieces beside it may be words by chance («фиал»).
					if (change.at < offset || change.at >= offset + at[own].length) continue;
					const to = [...letters.slice(0, change.at).map((l) => l.c), change.letter, ...letters.slice(change.at + 1).map((l) => l.c)].join('');
					if ((Array.from(to).length < FEWEST_LETTERS && !/^[тс]ебя$/u.test(to)) || wordKnown(to, isWord) !== true) continue;
					const longer = letters.length - (best[0]?.letters.length ?? 0);
					if (longer < 0 || (longer === 0 && best[0].to === to)) continue;
					if (longer > 0) rivals = 0;
					else rivals++;
					if (longer > 0) best = [{ from, to, change, letters, first, last }];
				}
			}
		}
		const [found] = best;
		if (!found || rivals > 0 || asRead >= found.letters.length) return;
		const l = found.letters[found.change.at];
		now[l.token] = changed(now[l.token], l.char, found.change.letter);
		mended.push({ from: found.from, to: found.to });
		for (let i = found.first; i <= found.last; i++) done.add(i);
	});
	return { tokens: now, mended };
}

/** «ѳ» after a consonant, and before none or more: «лѳй», «ѳшь». */
const FITA = /ѳ/iu;
/** «н» after another consonant, with no «ь» or «ъ» before them, which close a syllable: «лн», «Нн», «внль». */
const N_AFTER_CONSONANT = /^[^ьъ]*?([бвгджзклмнпрстфхцчшщ])н/iu;

/**
 * A syllable that came back with no vowel at all, where one of its letters is a vowel's twin: «ѳ» is a worn «е» («лѳй» is «лей»), or «о» where
 * the dictionary holds the word with that letter and not with «е» («ро-кѳ-вой»); and «н» after a consonant is a worn «и» («Нн-се-та» is
 * «Ни-се-та»). A piece with no vowel is not sung (`assert-vowel-per-note.ts`), so without this its note stayed empty and its word lost a
 * syllable. A word the dictionary lacks is mended too, because the song's names are not in it. A piece with neither twin («бъ», «г», «рь»)
 * stays as it was read, and so does one with «ѳ» twice, since a syllable has one vowel: «Ѳѳ©у» is a smudged «бу», and its «Ѳѳ» made of «лю-бу-ют-ся»
 * two words (Sunless 6).
 */
export function mendVowelless(tokens: readonly Token[], isWord: (word: string) => boolean): Token[] {
	const changed = new Map<number, number>();
	const now = tokens.map((token, i) => {
		if (!LETTER.test(token.text) || VOWEL.test(token.text)) return token;
		if ((token.text.match(/ѳ/giu)?.length ?? 0) > 1) return token;
		const found = FITA.exec(token.text) ?? N_AFTER_CONSONANT.exec(token.text);
		if (!found) return token;
		const at = Array.from(token.text.slice(0, found.index + found[0].length)).length - 1;
		const fita = FITA.test(Array.from(token.text)[at]);
		if (fita) changed.set(i, at);
		return withLetter(token, at, fita ? 'е' : 'и');
	});
	if (changed.size === 0) return now;
	const spans = rowWordSpans(now).map((span) => span.tokens);
	// A word goes on past a wide hyphen, which comes as a long dash: «ѳ — гонь» is «огонь» (Glazunov op. 27 no. 2). A line that sustains a vowel comes as
	// one too, so the piece is asked for alone, and then with the piece after it.
	const goesOn = runsOf(now);
	spans.forEach((own, i) => {
		const mine = own.filter((t) => changed.has(t));
		if (mine.length !== 1) return;
		const next = spans[i + 1];
		const words = next && goesOn.some((run) => run.includes(own[0]) && run.includes(next[0])) ? [own, [...own, ...next]] : [own];
		const read = (word: number[], put?: Token): boolean => wordKnown(word.map((t) => (put && t === mine[0] ? put : now[t]).text).join(''), isWord) === true;
		if (words.some((word) => read(word))) return;
		const withO = withLetter(now[mine[0]], changed.get(mine[0])!, 'о');
		if (words.some((word) => read(word, withO))) now[mine[0]] = withO;
	});
	return now;
}

/** The token with `letter` in place of its character `at`, in its own case, in its letter boxes too. */
function withLetter(token: Token, at: number, letter: string): Token {
	const chars = Array.from(token.text);
	chars[at] = chars[at] === chars[at].toLowerCase() ? letter : letter.toUpperCase();
	const nth = chars.slice(0, at + 1).filter((c) => LETTER.test(c)).length;
	let seen = 0;
	const syms = token.syms?.map((y) => (LETTER.test(y.c) && ++seen === nth ? { ...y, c: chars[at] } : y));
	return { ...token, text: chars.join(''), ...(syms ? { syms } : {}) };
}

const YAT_AND_HARD_SIGN = /ѣъ(?=\P{L}*$)/iu;

/**
 * «ѣъ» at a word's end, which no Russian word has: the reader wrote one letter as both. Where the word is one without its «ъ» («гдѣъ»), or has no other
 * vowel, the letter was «ѣ». Else it was «ъ»: «ритѣъ» is «ритъ», the end of «горитъ» (Glazunov op. 27 no. 2). The row's first word may have begun in
 * the row before, so it is not asked for as a word: «Ритѣ» is a name.
 */
export function mendYatAndHardSign(tokens: readonly Token[], isWord: (word: string) => boolean): Token[] {
	const first = tokens.findIndex((t) => LETTER.test(t.text));
	return tokens.map((token, i) => {
		const found = YAT_AND_HARD_SIGN.exec(token.text);
		if (!found) return token;
		const at = Array.from(token.text.slice(0, found.index)).length;
		const isYat = !VOWEL.test(token.text.slice(0, found.index)) || (i !== first && wordKnown(token.text.slice(0, found.index + 1), isWord) === true);
		return changed(token, isYat ? at + 1 : at, '');
	});
}

/** The consonants that are also words, and so are not taken for a scrap of the syllable beside them (`underlay-splinters.ts`). */
const LONE_CONSONANT = /^[вскжб]$/iu;
const HYPHEN_AT_END = /[-–—‐‑]$/u;

/**
 * A word printed with its letters spaced out for stress: «К а - жет - с я» is «Ка-жет-ся» (Glière op. 12 no. 6). «К» and «с» are words too, so
 * they stood apart, before a word that was none. One is joined to the letters after it where those open with a vowel, and either a hyphen stands
 * before it, since no word begins inside another, or the word after it is none, and is one with it. A long dash comes as a token with no text,
 * and may be the hyphen of the word after it: «в о — дин» is «в о-дин», and not «во» (seen on a scan).
 */
export function joinSpacedLetters(tokens: readonly Token[], isWord: (word: string) => boolean): Token[] {
	const row = [...tokens].sort((a, b) => a.x0 - b.x0);
	const join = (i: number) => {
		const [a, b] = [row[i], row[i + 1]];
		row.splice(i, 2, { text: a.text + b.text, x0: a.x0, x1: b.x1, ...(a.syms && b.syms ? { syms: [...a.syms, ...b.syms] } : {}) });
	};
	const opens = (i: number) => LONE_CONSONANT.test(row[i].text.trim()) && row[i + 1] !== undefined && VOWEL.test(row[i + 1].text[0]) && /^\p{Ll}/u.test(row[i + 1].text);
	for (let i = 1; i < row.length; i++) if (opens(i) && HYPHEN_AT_END.test(row[i - 1].text.trim())) join(i);
	for (let i = 0; i < row.length; i++) {
		if (!opens(i)) continue;
		const spans = rowWordSpans(row);
		const next = spans.find((span) => span.tokens[0] === i + 1);
		const dash = next ? next.tokens[next.tokens.length - 1] + 1 : -1;
		const past = row[dash]?.text.trim() === '' ? spans.find((span) => span.tokens[0] === dash + 1) : undefined;
		if (next && past && wordKnown(next.text + past.text, isWord) === true) continue;
		if (next && wordKnown(next.text, isWord) !== true && wordKnown(row[i].text + next.text, isWord) === true) join(i);
	}
	return row;
}
