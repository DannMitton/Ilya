/**
 * A LETTER THE READER TOOK FOR A VOWEL, OR FOR A CONSONANT, PUT RIGHT WHERE THE CHANGE IS CERTAIN (N.204, row K-B1; Dann 2026-12-24
 * 17:32: errors are to be resolved inside Ilya "before known errors reach the singer").
 *
 * Most notes that ended with two syllables to share did not have two in the print. The reader had mistaken a letter: «бьющемся» read as
 * «быющемся» counts one vowel more than the bar has notes, and «полет» stood without its note because «Быстрый» had been read as
 * «Быстрыи». Nothing about where the syllables go can repair that. The letters can.
 *
 * AN UNCERTAIN REPAIR CHANGES NO WORD. A right word the dictionary lacks («темь», «крепь») is one letter from another word too («темы»,
 * «крепы»), so four things must hold together:
 * 1. THE SPELLING. The word as read has a run of three letters that Russian words do not have, at the letter to be changed
 *    (`letter-runs.json`, counted over the whole dictionary): «быю», «тьй», «всж». «темь» has none, and is left as it is.
 * 2. THE DICTIONARY. The word as read is not in it, and with one letter changed it is, in one way only. Between с, о, and е, which stand
 *    in for other letters too, NO word may be one letter away by any other change: «теое» is «тебе» in the print, and never «тесе».
 * 3. THE NOTES. No reading of the system's notes, with its slurs and its extender lines or without them, comes out even with the vowels
 *    as read, and the change brings them nearer. A row whose count comes out even in any reading is never touched.
 * 4. NO NAME. A word with a capital that does not begin the row is left alone.
 *
 * THE CHANGES, one to a word: й for и and и for й; ь for ы and ы for ь; о for с and с for о, е for с and с for е. These are pairs of
 * shapes a printed line confuses, and each changes the number of vowels. A б whose arm was lost reads as a capital «О» (`lostArm`). A Е before a whole word is the preposition В: «Етумане» is
 * «В тумане», in two tokens. A capital vowel inside a word («по-Обед.») was never printed, and is taken out where that makes the word.
 *
 * HALF A WORD PROVES NOTHING, so the halves are sewn first (`sewHalves`): «встре . чал» is «встречал», and never «ветре чал». A word at the
 * edge of a row that a hyphen carries on, and a word beside a long dash, are left alone. A comma ends a word: «люблю, как» holds no «люка».
 *
 * A LONG WORD needs no wrong spelling (`roundInWhole`): it is one letter from no other word, and the change makes the count come out exactly.
 *
 * A WORD IN PIECES WITH A LETTER WRONG is no word when it is sewn, so neither step reaches it: `roundRepair` does both at once, for a long word.
 *
 * WHAT IT DOES NOT DO: it moves no syllable, and a letter keeps its box. What it cannot settle stays as it was read, and the check on
 * the page counts it (`stats.counted`).
 *
 * Pure. The dictionary comes in as `isWord`, as it does for `underlay-language.ts`.
 */
import { countVowelLetters, VOWEL_LETTER } from '@ilya/dictionary';
import type { Token } from './underlay-seat';
import { rowWordSpans } from './underlay-tokens';
import { wordKnown } from './underlay-language';
import { hyphensAsStops, endsWord } from './word-ends';
import { misreadEnding } from './misread-endings';
import { runsOf } from './underlay-close-set';
import RUNS from './letter-runs.json';

const LETTER = /\p{L}/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;
const HYPHEN_AT_START = /^[-–—‐‑]/u;
/** A shorter word is within one letter of too many others to be evidence. */
const MIN_LETTERS = 4;
const LOOKS_LIKE: Readonly<Record<string, readonly string[]>> = { и: ['й'], й: ['и'], ы: ['ь'], ь: ['ы'], с: ['о', 'е'], о: ['с'], е: ['с'] };

const RUN_BITS = Uint8Array.from(atob(RUNS.runs), (c) => c.charCodeAt(0));

/** True where a run of three letters that holds the letter at `i` is one that Russian words do not have. `^` and `$` are the word's ends. */
function notRussianAt(word: string, i: number): boolean {
	const at = Array.from(`^${word.replaceAll('ё', 'е')}$`, (c) => RUNS.letters.indexOf(c));
	const n = RUNS.letters.length;
	for (let k = Math.max(0, i - 1); k <= i + 1 && k + 2 < at.length; k++) {
		if (at[k] < 0 || at[k + 1] < 0 || at[k + 2] < 0) return false; // a letter of the old spelling: not counted, so no evidence
		const run = (at[k] * n + at[k + 1]) * n + at[k + 2];
		if ((RUN_BITS[run >> 3] & (1 << (run & 7))) === 0) return true;
	}
	return false;
}

/** One letter changed (`to`), or taken out (`to` is ''), in a token of the row. */
interface LetterRepair {
	from: string;
	to: string;
	token: number;
	/** The place of the letter in the token's text, in characters. */
	char: number;
	letter: string;
	/** The letter was read as a capital for its height alone, and is small. */
	small?: boolean;
	/** The letter is this preposition, run together with the word after it. */
	preposition?: string;
}

interface At {
	token: number;
	char: number;
	/** The letter, small. */
	c: string;
	/** The letter as it was read. */
	shown: string;
}

/** The letters of a word's tokens, each with where it stands. */
function lettersAt(tokens: readonly Token[], span: readonly number[]): At[] {
	return span.flatMap((t) => Array.from(tokens[t].text).flatMap((c, char) => (LETTER.test(c) ? [{ token: t, char, c: c.toLowerCase(), shown: c }] : [])));
}

/** The row's tokens with one letter changed, its box kept; the box goes with a letter that is taken out. */
function withLetter(tokens: readonly Token[], r: LetterRepair): Token[] {
	return tokens.flatMap((t, i) => {
		if (i !== r.token) return [t];
		const chars = Array.from(t.text);
		const nth = chars.slice(0, r.char).filter((c) => LETTER.test(c)).length;
		const upper = chars[r.char] !== chars[r.char].toLowerCase();
		const next = upper && !r.small ? r.letter.toUpperCase() : r.letter;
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

/** The most parts a word is sewn from. */
const MOST_PARTS = 5;

/** Small words that stand beside a misread one far more often than they end another: «зі не» is «я не» and never «Зине». */
const SMALL_WORDS: ReadonlySet<string> = new Set('не ни на но по за до же ли бы то да я и а о у он она оно мы ты вы их им'.split(' '));

/** The other words of one or two letters a poem has. The dictionary holds «ся», «ю», and «лу» too, which in a row of syllables end or begin a word: «скло ни ла ся». */
const SHORT_WORDS: ReadonlySet<string> = new Set('в к с б ж ль во ко со об от из уж ах ох эх ой эй ей ум яд ад те та ту ее её'.split(' '));

const middle = (t: Token): number => t.x0 + t.x1;

/** A long dash stands between the two words. */
const dashBetween = (tokens: readonly Token[], a: { tokens: number[] }, b: { tokens: number[] }): boolean => {
	const [from, to] = [middle(tokens[a.tokens[a.tokens.length - 1]]), middle(tokens[b.tokens[0]])];
	return tokens.some((t) => t.longDash === true && middle(t) > from && middle(t) < to);
};

const lettersOf = (text: string): string => Array.from(text).filter((c) => LETTER.test(c)).join('').toLowerCase();

/**
 * Two halves of one word whose hyphen the reader lost, or took for a period («встре . чал»), with the hyphen given back. Only where the
 * first part is no word, the parts make one, nothing but a mark stands between them, and the words beside them are whole. No syllable moves: a hyphen joins the word alone.
 */
function sewHalves(
	tokens: readonly Token[],
	isWord: (word: string) => boolean,
	mend: (span: readonly number[], word: string) => LetterRepair | null = () => null,
): { tokens: Token[]; sewn: string[]; repair?: LetterRepair } {
	const spans = rowWordSpans(tokens);
	const joined = new Map<number, string>();
	const sewn: string[] = [];
	/** No piece of another word beside the parts: «Те — бе ль ме ня» has no «бельме» in it. */
	const clear = (k: number): boolean => {
		if (k < 0 || k >= spans.length) return true;
		const text = lettersOf(spans[k].text);
		return text.length > 2 ? wordKnown(text, isWord) !== false : text === '' || SMALL_WORDS.has(text) || SHORT_WORDS.has(text);
	};
	/** The word before or the word after makes a longer word with this one: which of the two the print has is not certain. */
	const goesOn = (word: string, i: number, j: number): boolean =>
		(i > 0 && wordKnown(lettersOf(spans[i - 1].text) + word, isWord) === true) || (j + 1 < spans.length && wordKnown(word + lettersOf(spans[j + 1].text), isWord) === true);
	const whole = (i: number, j: number): boolean =>
		clear(i - 1) && clear(j + 1) && (i === 0 || !dashBetween(tokens, spans[i - 1], spans[i])) && (j + 1 >= spans.length || !dashBetween(tokens, spans[j], spans[j + 1]));
	for (let i = 0; i + 1 < spans.length; i++) {
		const first = lettersOf(spans[i].text);
		if (first === '' || wordKnown(first, isWord) !== false) continue;
		// The longest word first, so that «неж ны е» is «нежные» and never «нежны е».
		for (let j = Math.min(i + MOST_PARTS, spans.length) - 1; j > i; j--) {
			const parts = spans.slice(i, j + 1);
			const word = parts.map((p) => lettersOf(p.text)).join('');
			const heads = parts.slice(1).map((p) => tokens[p.tokens[0]].text.trim());
			if (parts.slice(1).some((p, k) => SMALL_WORDS.has(lettersOf(p.text)) || endedBetween(tokens, parts[k], p))) continue;
			// A capital begins a word, and a long dash is the page's to judge (`dashJoins`, `underlay-dash-join.ts`).
			if (word.length < MIN_LETTERS || heads.some((h) => h !== h.toLowerCase()) || dashBetween(tokens, spans[i], spans[j]) || !whole(i, j) || goesOn(word, i, j)) continue;
			const repair = wordKnown(word, isWord) === true ? undefined : mend(parts.flatMap((p) => p.tokens), word);
			if (repair === null) continue;
			for (const p of parts.slice(0, -1)) {
				const last = p.tokens[p.tokens.length - 1];
				joined.set(last, `${tokens[last].text.trim().replace(/[^\p{L}]+$/u, '')}-`);
			}
			sewn.push(repair?.to ?? word);
			if (repair) return { tokens: withLetter(withHyphens(tokens, joined), repair), sewn, repair };
			i = j;
			break;
		}
	}
	return { tokens: withHyphens(tokens, joined), sewn };
}

/** The tokens with the texts in `joined` put in their places. */
const withHyphens = (tokens: readonly Token[], joined: ReadonlyMap<number, string>): Token[] => tokens.map((t, i) => (joined.has(i) ? { ...t, text: joined.get(i)! } : t));

/** From the end of `a` to the start of `b` the row prints a mark that ends a word (`endsWord`). */
const endedBetween = (tokens: readonly Token[], a: { tokens: number[] }, b: { tokens: number[] }): boolean =>
	endsWord(tokens.slice(a.tokens[a.tokens.length - 1], b.tokens[0]).map((t) => t.text).join(''), tokens[b.tokens[0]].text);

type Find = (tokens: readonly Token[], at: readonly At[], word: string, excess: number, isWord: (word: string) => boolean) => LetterRepair[];

/** The words one pair of shapes away. */
const lookAlike: Find = (tokens, at, word, excess, isWord) =>
	readings(tokens, at, word, (l, i) => (notRussianAt(word, i) ? (LOOKS_LIKE[l.c] ?? []) : []), excess, isWord).filter((r) => !ROUND.test(r.letter) || !hasRival(word, r.to, isWord));

/** The round shapes, which a worn print gives for more letters than one another. */
const ROUND = /[сое]/u;
const ALPHABET = Array.from('абвгдежзийклмнопрстуфхцчшщъыьэюя');

/** A word of the dictionary other than `to` is one letter from the word as read. `first`: the letters its first place could hold. */
function hasRival(word: string, to: string, isWord: (word: string) => boolean, first = ALPHABET): boolean {
	const chars = Array.from(word);
	return chars.some((_, i) =>
		(i === 0 ? first : ALPHABET).some((c) => {
			const other = [...chars.slice(0, i), c, ...chars.slice(i + 1)].join('');
			return other !== to && other !== word && wordKnown(other, isWord) === true;
		}),
	);
}

/** The fewest letters a word in pieces must have for one of them to be changed while it is sewn. JUDGEMENT. */
const LONG_WORD = 7;

/**
 * The change of a round letter that makes a word of pieces, each of which hides the other's fault: «епле» «тают» «ся» is «сплетаются» in the
 * print. Asked only of a long word, of one change that brings the row's vowels EXACTLY to its notes, and where no other word is one letter away.
 */
function roundRepair(tokens: readonly Token[], span: readonly number[], word: string, excess: number, isWord: (word: string) => boolean): LetterRepair | null {
	if (Array.from(word).length < LONG_WORD) return null;
	const found = readings(tokens, lettersAt(tokens, span), word, (l) => (ROUND.test(l.c) ? (LOOKS_LIKE[l.c] ?? []) : []), excess, isWord);
	return found.length === 1 && excess + countVowelLetters(found[0].to) - countVowelLetters(word) === 0 && !hasRival(word, found[0].to, isWord) ? found[0] : null;
}

/**
 * The same change in a word the reader kept whole: «емотрит» is «смотрит». The spelling proves nothing («^ем» opens many words), so the other
 * three witnesses must be as strong as `roundRepair` asks.
 */
const roundInWhole: Find = (tokens, at, word, excess, isWord) => {
	const found = roundRepair(tokens, [...new Set(at.map((l) => l.token))], word, excess, isWord);
	return found ? [found] : [];
};

/** The word without a capital vowel that stands inside it; and В read as Е before a whole word. */
const neverPrinted: Find = (tokens, at, word, excess, isWord) => {
	if (excess <= 0) return [];
	const rest = word.slice(1);
	if (word.startsWith('е') && rest.length >= MIN_LETTERS && notRussianAt(word, 0) && wordKnown(rest, isWord) === true) return [{ from: word, to: `в ${rest}`, token: at[0].token, char: at[0].char, letter: '', preposition: 'в' }];
	const small = (l: At) => l.shown !== l.shown.toUpperCase();
	return readings(tokens, at, word, (l, i) => (i > 0 && small(at[i - 1]) && !small(l) && VOWEL_LETTER.test(l.c) ? [''] : []), excess, isWord);
};

/** The small letters as tall as a capital, or hanging below the line. */
const TALL = Array.from('бдруфцщёй');

/** «б» whose arm the reader lost is a round letter as tall as a capital: «Оерег» inside the line is «берег». Its height says that it is no «с», so «серег» is no rival. */
function lostArm(at: readonly At[], word: string, excess: number, isWord: (word: string) => boolean): LetterRepair | null {
	const to = `б${word.slice(1)}`;
	if (at[0].c !== 'о' || excess <= 0 || wordKnown(to, isWord) !== true || hasRival(word, to, isWord, TALL)) return null;
	return { from: word, to, token: at[0].token, char: at[0].char, letter: 'б', small: true };
}

/** The one change to this word that every witness accepts, or null. `first`: the word begins the row. */
function repairOf(tokens: readonly Token[], span: readonly number[], excess: number, isWord: (word: string) => boolean, find: Find, first: boolean): LetterRepair | null {
	const at = lettersAt(tokens, span);
	const word = at.map((l) => l.c).join('');
	if (at.length < MIN_LETTERS || wordKnown(word, isWord) !== false || hidesClitic(word, isWord)) return null;
	// A capital inside the line is a name, and the dictionary holds few.
	if (!first && at[0].shown !== at[0].c) return find === lookAlike ? lostArm(at, word, excess, isWord) : null;
	const found = find(tokens, at, word, excess, isWord);
	return found.length === 1 ? found[0] : null;
}

/** «богс» is «бог с»: a word and a preposition the reader ran together, whose letters are right. */
const hidesClitic = (word: string, isWord: (word: string) => boolean): boolean => /[вкс]$/u.test(word) && wordKnown(word.slice(0, -1), isWord) === true;

/** Every word of the dictionary one change away, among the changes `options` gives for a letter, that the count of notes accepts. */
function readings(tokens: readonly Token[], at: readonly At[], word: string, options: (l: At, i: number) => readonly string[], excess: number, isWord: (word: string) => boolean): LetterRepair[] {
	const found = new Map<string, LetterRepair>();
	at.forEach((l, i) => {
		for (const letter of options(l, i)) {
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
 * A capital «М» read as «И» before «н»: «Ино - го» is «Много» (Tchaikovsky op. 38 no. 1). «Иного» is a word, so two things must agree. The row
 * has one vowel too many, and the word as read is none, or is cut by a hyphen after a piece of two vowels: under notes the print writes «И-но-го».
 */
function capitalM(tokens: readonly Token[], excess: number, isWord: (word: string) => boolean): LetterRepair | null {
	if (excess !== 1) return null;
	for (const span of rowWordSpans(tokens)) {
		const at = lettersAt(tokens, span.tokens);
		if (at[0]?.shown !== 'И' || at[1]?.shown !== 'н' || !VOWEL_LETTER.test(at[2]?.c ?? '')) continue;
		const from = at.map((l) => l.c).join('');
		const cutLate = span.tokens.length > 1 && countVowelLetters(tokens[at[0].token].text) === 2;
		const to = `м${from.slice(1)}`;
		if ((cutLate || wordKnown(from, isWord) === false) && wordKnown(to, isWord) === true) return { from, to, token: at[0].token, char: at[0].char, letter: 'м' };
	}
	return null;
}

/**
 * The row's tokens with its misread vowels put right, and what was changed. `free` is the number of notes of the system that can begin a
 * syllable, one number for each way its slurs and extender lines can be read. The letters come back as they were where the row's vowels
 * agree with any of them. `sewn` is the words `sewHalves` made of two halves.
 */
export function repairMisreadVowels(tokens: readonly Token[], free: number | readonly number[], isWord: (word: string) => boolean): { tokens: Token[]; repairs: LetterRepair[]; sewn: string[] } {
	const halves = sewHalves(hyphensAsStops(tokens), isWord);
	const { sewn } = halves;
	let now = halves.tokens;
	const repairs: LetterRepair[] = [];
	const counts = typeof free === 'number' ? [free] : free;
	/** How many vowels too many (or, below 0, too few) the row has, by the reading of the notes that is nearest. */
	const excessNow = () => {
		const vowels = now.reduce((n, t) => n + countVowelLetters(t.text), 0);
		return counts.map((f) => vowels - f).reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
	};
	const marks = now.map((t) => t.text.trim());
	const startsMid = HYPHEN_AT_START.test(marks[0] ?? '') || now[0]?.longDash === true;
	const endsMid = HYPHEN_AT_END.test(marks[marks.length - 1] ?? '') || now[now.length - 1]?.longDash === true;
	// An ending that can be nothing else needs no count of notes (`misread-endings.ts`).
	{
		const spans = rowWordSpans(now);
		const words = spans.map((w) => lettersOf(w.text));
		spans.forEach((span, i) => {
			if ((i === 0 && startsMid) || (i === spans.length - 1 && endsMid)) return;
			if ((i > 0 && dashBetween(now, spans[i - 1], span)) || (i + 1 < spans.length && dashBetween(now, span, spans[i + 1]))) return;
			const at = lettersAt(now, span.tokens);
			if (at.length === 0 || (i > 0 && at[0].shown !== at[0].c)) return; // a capital inside the line is a name
			const found = misreadEnding(words[i], isWord);
			if (!found || (i > 0 && wordKnown(words[i - 1] + words[i], isWord) === true) || (i + 1 < words.length && wordKnown(words[i] + words[i + 1], isWord) === true)) return;
			const l = at[found.index];
			const repair: LetterRepair = { from: words[i], to: found.to, token: l.token, char: l.char, letter: found.letter };
			now = withLetter(now, repair);
			repairs.push(repair);
		});
		// And of a word that wide hyphens cut: «ус ― та ― лыи» is «усталый» (Balakirev, Song of the Goldfish). A letter that stands alone is a word of
		// its own, past a line that sustains a vowel: «бы ― ло ― и» is «было и», and never «былой» (Arensky op. 44 no. 3).
		const runs = runsOf(now);
		runs.forEach((own, i) => {
			if (spans.some((s) => s.tokens.length === own.length && s.tokens[0] === own[0]) || (i === 0 && startsMid) || (i === runs.length - 1 && endsMid)) return;
			const at = lettersAt(now, own);
			if (at.length === 0 || (i > 0 && at[0].shown !== at[0].c)) return;
			const word = at.map((l) => l.c).join('');
			const found = misreadEnding(word, isWord);
			if (!found) return;
			const l = at[found.index];
			if (lettersOf(now[l.token].text).length === 1) return;
			const repair: LetterRepair = { from: word, to: found.to, token: l.token, char: l.char, letter: found.letter };
			now = withLetter(now, repair);
			repairs.push(repair);
		});
	}
	const opening = capitalM(now, excessNow(), isWord);
	if (opening) {
		now = withLetter(now, opening);
		repairs.push(opening);
	}
	const excessAtFirst = excessNow();
	if (excessAtFirst !== 0) {
		const pieced = sewHalves(now, isWord, (span, word) => roundRepair(now, span, word, excessAtFirst, isWord));
		if (pieced.repair) {
			now = pieced.tokens;
			repairs.push(pieced.repair);
			sewn.push(...pieced.sewn);
		}
	}
	// The pieces on the two sides of a wide hyphen are asked as one word: «Ое ― рег» is «берег».
	const wholeWords = () => runsOf(now).map((own) => ({ tokens: own }));
	for (const find of [lookAlike, roundInWhole, neverPrinted]) {
		for (let i = 0, spans = wholeWords(); i < spans.length; i++) {
			const excess = excessNow();
			if (excess === 0) return { tokens: now, repairs, sewn };
			if ((i === 0 && startsMid) || (i === spans.length - 1 && endsMid)) continue;
			if ((i > 0 && dashBetween(now, spans[i - 1], spans[i])) || (i + 1 < spans.length && dashBetween(now, spans[i], spans[i + 1]))) continue;
			const repair = repairOf(now, spans[i].tokens, excess, isWord, find, i === 0);
			if (!repair) continue;
			now = withLetter(now, repair);
			spans = wholeWords();
			if (repair.preposition) i++;
			repairs.push(repair);
		}
	}
	return { tokens: now, repairs, sewn };
}
