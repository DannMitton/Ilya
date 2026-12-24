/**
 * A LETTER THE READER TOOK FOR A VOWEL, OR FOR A CONSONANT, PUT RIGHT WHERE TWO WITNESSES AGREE (N.204, row K-B1; Dann 2026-12-24
 * 17:32: errors are to be resolved inside Ilya "before known errors reach the singer").
 *
 * Most notes that ended with two syllables to share did not have two in the print. The reader had mistaken a letter: «бьющемся» read as
 * «быющемся» counts one vowel more than the bar has notes, and «полет» stood without its note because «Быстрый» had been read as
 * «Быстрыи». Nothing about where the syllables go can repair that. The letters can.
 *
 * THE TWO WITNESSES, both needed:
 * 1. THE DICTIONARY. The word as read is not in it, and with one letter changed it is, in one way only.
 * 2. THE NOTES. The change brings the system's vowels nearer to its free notes. A word that is right but rare, in a system whose count
 *    comes out even, is never touched.
 *
 * THE CHANGES, one to a word: й for и and и for й; ь for ы and ы for ь; о for с and с for о, е for с and с for е. These are pairs of
 * shapes a printed line confuses, and each changes the number of vowels. Where the system has more vowels than notes, a vowel letter
 * that was never printed may be taken out, but only where it stands beside another vowel («по-Обед.» is «побед.»), and only for a word
 * no other letter explains: «Быстрыи» is «Быстрый» and never «быстры», and «пасушихся» is not «пасшихся», because ш for щ explains it.
 * A Е before a whole word is the preposition В: «Етумане» is «В тумане», in two tokens.
 *
 * HALF A WORD PROVES NOTHING, so the halves are sewn first (`sewHalves`): «встре . чал» is «встречал», and never «ветре чал». A word at the
 * edge of a row that a hyphen carries on is left alone.
 *
 * WHAT IT DOES NOT DO: it changes no word the dictionary holds, and no word under four letters. It moves no syllable. A letter keeps
 * its box.
 *
 * Pure. The dictionary comes in as `isWord`, as it does for `underlay-language.ts`.
 */
import { countVowelLetters, VOWEL_LETTER } from '@ilya/dictionary';
import type { Token } from './underlay-seat';
import { rowWordSpans } from './underlay-tokens';
import { wordKnown } from './underlay-language';

const LETTER = /\p{L}/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;
const HYPHEN_AT_START = /^[-–—‐‑]/u;
/** A shorter word is within one letter of too many others to be evidence. */
const MIN_LETTERS = 4;
const LOOKS_LIKE: Readonly<Record<string, readonly string[]>> = { и: ['й'], й: ['и'], ы: ['ь'], ь: ['ы'], с: ['о', 'е'], о: ['с'], е: ['с'] };

/** One letter changed (`to`), or taken out (`to` is ''), in a token of the row. */
export interface LetterRepair {
	from: string;
	to: string;
	token: number;
	/** The place of the letter in the token's text, in characters. */
	char: number;
	letter: string;
	/** The letter is this preposition, run together with the word after it. */
	preposition?: string;
}

interface At {
	token: number;
	char: number;
	c: string;
}

/** The letters of a word's tokens, each with where it stands. */
function lettersAt(tokens: readonly Token[], span: readonly number[]): At[] {
	return span.flatMap((t) => Array.from(tokens[t].text).flatMap((c, char) => (LETTER.test(c) ? [{ token: t, char, c: c.toLowerCase() }] : [])));
}

/** The row's tokens with one letter changed, its box kept; the box goes with a letter that is taken out. */
function withLetter(tokens: readonly Token[], r: LetterRepair): Token[] {
	return tokens.flatMap((t, i) => {
		if (i !== r.token) return [t];
		const chars = Array.from(t.text);
		const nth = chars.slice(0, r.char).filter((c) => LETTER.test(c)).length;
		const upper = chars[r.char] !== chars[r.char].toLowerCase();
		const next = upper ? r.letter.toUpperCase() : r.letter;
		const text = [...chars.slice(0, r.char), next, ...chars.slice(r.char + 1)].join('');
		if (r.preposition) return splitOff(t, r.char, r.preposition);
		if (!t.syms) return [{ ...t, text }];
		let seen = -1;
		const syms = t.syms.flatMap((y) => {
			if (!LETTER.test(y.c) || ++seen !== nth) return [y];
			return next === '' ? [] : [{ ...y, c: next }];
		});
		return [{ ...t, text, syms }];
	});
}

/** The token as two: the preposition its letter at `char` is, and the word after it, each with its own part of the box. */
function splitOff(t: Token, char: number, preposition: string): Token[] {
	const chars = Array.from(t.text);
	const upper = chars[char] !== chars[char].toLowerCase();
	const cut = t.syms?.find((y) => LETTER.test(y.c))?.x1 ?? t.x0 + (t.x1 - t.x0) / chars.length;
	const rest = t.syms ? t.syms.slice(t.syms.findIndex((y) => LETTER.test(y.c)) + 1) : undefined;
	return [
		{ text: chars.slice(0, char).join('') + (upper ? preposition.toUpperCase() : preposition), x0: t.x0, x1: cut },
		{ ...t, text: chars.slice(char + 1).join(''), x0: cut, ...(rest ? { syms: rest } : {}) },
	];
}

/** Every word one letter away, whatever the letter: a word that has one is not a word with a letter too many. */
const ALPHABET = Array.from('абвгдеёжзийклмнопрстуфхцчшщъыьэюя');
const anyLetterExplains = (word: string, isWord: (word: string) => boolean): boolean => {
	const c = Array.from(word);
	return c.some((was, i) => ALPHABET.some((l) => l !== was && wordKnown([...c.slice(0, i), l, ...c.slice(i + 1)].join(''), isWord) === true));
};

/** The word, or the word with one of its look-alike letters changed, is in the dictionary. */
const nearlyKnown = (word: string, isWord: (word: string) => boolean): boolean => {
	if (wordKnown(word, isWord) === true) return true;
	const c = Array.from(word);
	return c.some((was, i) => (LOOKS_LIKE[was] ?? []).some((l) => wordKnown([...c.slice(0, i), l, ...c.slice(i + 1)].join(''), isWord) === true));
};

const lettersOf = (text: string): string => Array.from(text).filter((c) => LETTER.test(c)).join('').toLowerCase();

/**
 * Two halves of one word whose hyphen the reader lost, or took for a period («встре . чал»), with the hyphen given back. Only where the
 * first half is no word, the two make one, and nothing but a mark stands between them. No syllable moves: a hyphen joins the word alone.
 */
function sewHalves(tokens: readonly Token[], isWord: (word: string) => boolean): Token[] {
	const spans = rowWordSpans(tokens);
	const joined = new Map<number, string>();
	for (let i = 0; i + 1 < spans.length; i++) {
		const [a, b] = [lettersOf(spans[i].text), lettersOf(spans[i + 1].text)];
		if (a.length + b.length < MIN_LETTERS || wordKnown(a, isWord) !== false || !nearlyKnown(a + b, isWord)) continue;
		const last = spans[i].tokens[spans[i].tokens.length - 1];
		const head = tokens[spans[i + 1].tokens[0]].text.trim();
		if (head !== head.toLowerCase()) continue; // a capital begins a word
		joined.set(last, `${tokens[last].text.trim().replace(/[^\p{L}]+$/u, '')}-`);
		i++;
	}
	return joined.size === 0 ? [...tokens] : tokens.map((t, i) => (joined.has(i) ? { ...t, text: joined.get(i)! } : t));
}

type Find = (tokens: readonly Token[], at: readonly At[], word: string, excess: number, isWord: (word: string) => boolean) => LetterRepair[];

/** The words one pair of shapes away. */
const lookAlike: Find = (tokens, at, word, excess, isWord) => readings(tokens, at, word, (c) => LOOKS_LIKE[c] ?? [], excess, isWord);

/** The words with a letter fewer, where the print cannot have had it; and В read as Е before a whole word. */
const neverPrinted: Find = (tokens, at, word, excess, isWord) => {
	if (excess <= 0 || lookAlike(tokens, at, word, excess, isWord).length > 0) return [];
	const rest = word.slice(1);
	if (word.startsWith('е') && rest.length >= MIN_LETTERS && wordKnown(rest, isWord) === true) return [{ from: word, to: `в ${rest}`, token: at[0].token, char: at[0].char, letter: '', preposition: 'в' }];
	const beside = (i: number) => [at[i - 1], at[i + 1]].some((l) => l && VOWEL_LETTER.test(l.c));
	const found = readings(tokens, at, word, (c, i) => (i > 0 && VOWEL_LETTER.test(c) && beside(i) ? [''] : []), excess, isWord);
	return found.length > 0 && anyLetterExplains(word, isWord) ? [] : found;
};

/** The one change to this word that both witnesses accept, or null. */
function repairOf(tokens: readonly Token[], span: readonly number[], excess: number, isWord: (word: string) => boolean, find: Find): LetterRepair | null {
	const at = lettersAt(tokens, span);
	const word = at.map((l) => l.c).join('');
	if (at.length < MIN_LETTERS || wordKnown(word, isWord) !== false || hidesClitic(word, isWord)) return null;
	const found = find(tokens, at, word, excess, isWord);
	return found.length === 1 ? found[0] : null;
}

/** «богс» is «бог с»: a word and a preposition the reader ran together, whose letters are right. */
const hidesClitic = (word: string, isWord: (word: string) => boolean): boolean => /[вкс]$/u.test(word) && wordKnown(word.slice(0, -1), isWord) === true;

/** Every word of the dictionary one change away, among the changes `options` gives for a letter, that the count of notes accepts. */
function readings(tokens: readonly Token[], at: readonly At[], word: string, options: (c: string, i: number) => readonly string[], excess: number, isWord: (word: string) => boolean): LetterRepair[] {
	const found = new Map<string, LetterRepair>();
	at.forEach((l, i) => {
		for (const letter of options(l.c, i)) {
			const change = countVowelLetters(letter) - countVowelLetters(l.c);
			// The second witness: too many vowels asks for one fewer, and too few for one more.
			if (change === 0 || Math.sign(change) === Math.sign(excess)) continue;
			const to = [...at.slice(0, i).map((x) => x.c), letter, ...at.slice(i + 1).map((x) => x.c)].join('');
			if (Array.from(to).length < MIN_LETTERS || !wordKnown(to, isWord)) continue;
			// Of two equal letters side by side («по-Обед»), the one to change is in the token that has a vowel to spare.
			const spare = countVowelLetters(tokens[l.token].text);
			const earlier = found.get(to);
			if (!earlier || spare > countVowelLetters(tokens[earlier.token].text)) found.set(to, { from: word, to, token: l.token, char: l.char, letter });
		}
	});
	return [...found.values()];
}

/**
 * The row's tokens with its misread vowels put right, and what was changed. `free` is the number of notes of the system that can begin a
 * syllable. The row comes back as it was where its vowels and the notes agree.
 */
export function repairMisreadVowels(tokens: readonly Token[], free: number, isWord: (word: string) => boolean): { tokens: Token[]; repairs: LetterRepair[] } {
	let now: Token[] = sewHalves(tokens, isWord);
	const repairs: LetterRepair[] = [];
	const marks = now.map((t) => t.text.trim());
	const startsMid = HYPHEN_AT_START.test(marks[0] ?? '') || now[0]?.longDash === true;
	const endsMid = HYPHEN_AT_END.test(marks[marks.length - 1] ?? '') || now[now.length - 1]?.longDash === true;
	// The surer witness first: every pair of shapes in the row, and then the letters that were never printed.
	for (const find of [lookAlike, neverPrinted]) {
		for (let i = 0, spans = rowWordSpans(now); i < spans.length; i++) {
			const excess = now.reduce((n, t) => n + countVowelLetters(t.text), 0) - free;
			if (excess === 0) return { tokens: now, repairs };
			if ((i === 0 && startsMid) || (i === spans.length - 1 && endsMid)) continue;
			const repair = repairOf(now, spans[i].tokens, excess, isWord, find);
			if (!repair) continue;
			now = withLetter(now, repair);
			spans = rowWordSpans(now);
			if (repair.preposition) i++;
			repairs.push(repair);
		}
	}
	return { tokens: now, repairs };
}
