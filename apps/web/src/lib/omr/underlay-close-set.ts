/**
 * Words printed with no space between them, and «и» read as «н», put right together (lane 188, 2026-12-24).
 *
 * Some old engravings close the words up: «въ тѣни берёзъ то» is printed «вътѣ-ни березъто», and the reader gives it back so. The same
 * type draws «и» and «н» almost alike: «весной» comes back as «веснон», and «если» as «еслн». A syllable whose only vowel was read as
 * «н» has none left, so `assertVowelPerNote` drops it. One word often has both faults («лнкътвойгля-дя» is «ликъ твой глядя»), and
 * neither can be mended alone, so both are asked at once, before any syllable is counted or dropped.
 *
 * WHAT IT CHECKS, for each word of the row as the hyphens join it (`rowWordSpans`):
 *  1. The word as read is NOT in the dictionary. A word it holds is never touched.
 *  2. It can be written as words the dictionary does hold, by cutting it, by reading «н» as «и» or «й», or both. Of one or two letters,
 *     only the words in `SHORT` count: the dictionary holds many others («лу», «ся») that a poem does not.
 *  3. ONE such writing is the simplest: the fewest changes, where a cut after «ъ» counts one, a cut anywhere else two, and a letter one.
 *     Two equally simple writings prove nothing, and the word stays as it was read.
 *  4. A CUT needs the old spelling (`isOldSpelling`, `pageInOldSpelling`), where a word never ends in a bare consonant. It stands after «ъ», which seldom stands
 *     inside a word; after «ь» or «й», between words of four letters or more; and after a vowel only before «въ», «съ», «къ», or a «бъ» that
 *     follows «если» and its like, or between two words of six letters or more («вътревогѣ-мірской»), of which few pairs make a word the
 *     dictionary lacks. A cut after any vowel was tried and refused: it made two words of 229 right ones («унесть», «сомненье»).
 *     It never stands at a hyphen, which says that the word goes on.
 *  5. Each token between hyphens is a syllable, so after the change it has a vowel: «сво-н» is «сво-и» and never «сво-й».
 *  6. A word at the row's edge that a hyphen carries to the next row is only part of a word, and is left alone, as is a capital inside a
 *     sentence, which is a name.
 *
 * WHEN IT IS WRONG: a right word the dictionary lacks is taken for another, or for two. `underlay-close-set.library.test.ts` counts how
 * seldom that can be, over the library's own poems.
 *
 * RELATION: runs on the row that is seated, before `repairMisreadVowels`, which asks the count of notes and has other letters to settle.
 *
 * Pure. No DOM. The dictionary comes in as `isWord`.
 */
import { VOWEL_LETTER } from '@ilya/dictionary';
import type { Token } from './underlay-seat';
import { rowWordSpans } from './underlay-tokens';
import { wordKnown } from './underlay-language';

const LETTER = /\p{L}/u;
const HYPHEN_AT_END = /[-–—‐‑]$/u;
const HYPHEN_AT_START = /^[-–—‐‑]/u;
const ENDS_WORD = /[^\p{L}\p{M}\-–—‐‑]$/u;
const ENDS_SENTENCE = /[.!?…]["»)]*$/u;
/** A word can end here in the old spelling. «н» is here for the «и» it may be. */
const MAY_END = /[аеёиоуыэюяіѣѵъьйн]/u;
/** A hard sign stands after a consonant only. The dictionary's test takes the sign off, and so would let «полиъ» pass for «поли». */
const NO_SPELLING = /[аеёиоуыэюяіѣѵьй]ъ/u;
/** The prefixes that keep their hard sign before a soft vowel inside one word: «объятія», «съѣлъ». */
const PREFIX = /^(?:въ|съ|объ|отъ|подъ|предъ|изъ|надъ|разъ|безъ)$/u;
const BARE = /^(?:въ|къ|съ|бъ|жъ|ль)$/u;
/** The words of one or two letters a poem has, in either spelling. */
const SHORT: ReadonlySet<string> = new Set('а и о у я въ къ съ бъ жъ ль не ни на но по за до же ли бы то да он она мы ты вы ея ей ее её ту та те тѣ со во ко'.split(' '));
/** A particle cannot begin the run: it follows a word. */
const FOLLOWS: ReadonlySet<string> = new Set(['бъ', 'жъ', 'ль']);
/** The most letters of a run, of a word in it, and the most «н» read otherwise in one word. JUDGEMENT. */
const MOST_LETTERS = 32;
const MOST_IN_WORD = 18;
const MOST_CHANGED = 3;
/** The fewest letters of a word that a cut after «ь» or «й» makes, on either side. JUDGEMENT. */
const LEAST_BESIDE_SOFT = 4;
/** The fewest letters of a word that a cut after a vowel makes, on either side, and what such a cut counts. JUDGEMENT. */
const LEAST_BESIDE_VOWEL = 6;
const CUT_AFTER_VOWEL = 3;
/** Short words that no Russian word ends in, so that they too may follow «ь» or «й»: «любовьмою». */
const OWN = /^(?:мо[йяюёеи]|его|онъ|она|они|ихъ)$/u;
/** The words that «бъ» is printed against: «еслибъ», «когдабъ». */
const BEFORE_BY = /^(?:если|когда|кто|что|гдѣ|куда|хотя)$/u;

/** One mend: the word as read, and the words it is. */
export interface CloseSetMend {
	from: string;
	to: string;
}

interface At {
	token: number;
	char: number;
	c: string;
	shown: string;
}

/** A way to write the letters: what each letter becomes, and where a new word begins. */
interface Writing {
	cost: number;
	letters: string;
	cuts: number[];
}

/** The tokens of each word. A wide hyphen comes back as a long dash, which ends a word for `rowWordSpans`; here the pieces on its two sides are one. */
export function runsOf(tokens: readonly Token[]): number[][] {
	const runs: number[][] = [];
	for (const span of rowWordSpans(tokens)) {
		const before = runs[runs.length - 1];
		const from = before?.[before.length - 1];
		const between = from === undefined ? [] : tokens.slice(from + 1, span.tokens[0]);
		const goesOn = from !== undefined && !ENDS_WORD.test(tokens[from].text.trim()) && between.some((t) => t.longDash === true) && between.every((t) => !/[^\s\-–—‐‑]/u.test(t.text));
		if (goesOn) before.push(...span.tokens);
		else runs.push([...span.tokens]);
	}
	return runs;
}

/**
 * The page is in the old spelling: more of its words end in a hard sign than in a bare consonant. Asked over every row, because one row may
 * hold no word that tells («тайна твои покрывала черты»). «н» is left out of the count, since it may be «и».
 */
export function pageInOldSpelling(rows: readonly (readonly Token[])[]): boolean {
	const words = rows.flatMap((tokens) => runsOf(tokens).map((own) => own.map((t) => tokens[t].text).join('').replace(/[^\p{L}]+$/u, '')));
	const ending = (re: RegExp) => words.filter((w) => re.test(w)).length;
	return ending(/\p{L}ъ$/iu) > ending(/\p{L}[бвгджзклмпрстфхцчшщ]$/iu);
}

/** A row in the old spelling: it has one of the letters dropped in 1918, or a word that ends in a hard sign. */
export const isOldSpelling = (tokens: readonly Token[]): boolean => tokens.some((t) => /[ѣіѳѵ]|ъ(?!\p{L})/iu.test(t.text));

/** Every reading of `raw` that is a word: as it stands, or with some «н» read as «и», or as «й» after a vowel. */
function wordsFrom(raw: string, isWord: (word: string) => boolean, keepLast: boolean): { word: string; cost: number }[] {
	const holds = (w: string): boolean => (NO_SPELLING.test(w) ? false : [...w].length <= 2 ? SHORT.has(w) : wordKnown(w, isWord) === true);
	if (holds(raw)) return [{ word: raw, cost: 0 }];
	const found: { word: string; cost: number }[] = [];
	const chars = [...raw];
	const walk = (from: number, changed: number): void => {
		if (changed > 0) {
			const word = chars.join('');
			if (holds(word)) found.push({ word, cost: changed });
		}
		if (changed === MOST_CHANGED) return;
		for (let i = from; i < chars.length - (keepLast ? 1 : 0); i++) {
			if (chars[i] !== 'н') continue;
			for (const letter of i > 0 && VOWEL_LETTER.test(chars[i - 1]) ? ['и', 'й'] : ['и']) {
				chars[i] = letter;
				walk(i + 1, changed + 1);
				chars[i] = 'н';
			}
		}
	};
	walk(0, 0);
	return found;
}

/**
 * The one simplest writing of a run of letters as known words, or null. `mayCut(i)`: the print allows a word to begin at letter `i`. `syllables` are the
 * ranges of letters that must each hold a vowel. In the new spelling (`old` false) a last «н» stays: «полн» is a word the dictionary lacks, and
 * «веснон» is `misread-endings.ts`'s to mend.
 */
export function simplestWriting(run: string, mayCut: (i: number) => boolean, syllables: readonly (readonly [number, number])[], isWord: (word: string) => boolean, old: boolean): Writing | null {
	const chars = [...run];
	const n = chars.length;
	if (n > MOST_LETTERS) return null;
	/** The writings of the letters from `i` on. */
	const after: Writing[][] = Array.from({ length: n + 1 }, () => []);
	after[n] = [{ cost: 0, letters: '', cuts: [] }];
	for (let i = n - 1; i >= 0; i--) {
		if (i > 0 && !mayCut(i)) continue;
		const here: Writing[] = [];
		for (let j = Math.min(n, i + MOST_IN_WORD); j > i; j--) {
			if ((j < n && !mayCut(j)) || after[j].length === 0) continue;
			const end = chars[j - 1];
			if (j < n && end === 'ъ' && /[еёюяѣ]/u.test(chars[j]) && PREFIX.test(chars.slice(i, j).join(''))) continue;
			const soft = (k: number): boolean => k > 0 && k < n && /[ьй]/u.test(chars[k - 1]);
			if ((soft(i) || soft(j)) && j - i < LEAST_BESIDE_SOFT && !(soft(i) && OWN.test(chars.slice(i, j).join('')))) continue;
			// After a vowel nothing marks the end of a word but the small word that follows.
			const open = j < n && (end === 'н' || VOWEL_LETTER.test(end));
			const small = open ? chars.slice(j, j + 2).join('') : '';
			const wide = open && end !== 'н' && j - i >= LEAST_BESIDE_VOWEL && n - j >= LEAST_BESIDE_VOWEL;
			if (open && !wide && !(small === 'бъ' || (/^[вкс]ъ$/u.test(small) && j + 2 < n && j - i > 2))) continue;
			const beside = /^(?:[вкс]|б)ъ$/u.test(small);
			const cut = j === n ? 0 : end === 'ъ' || (open && beside) ? 1 : open ? CUT_AFTER_VOWEL : 2;
			for (const w of wordsFrom(chars.slice(i, j).join(''), isWord, !old && j === n)) {
				if ((i === 0 && FOLLOWS.has(w.word)) || (!VOWEL_LETTER.test(w.word) && !BARE.test(w.word))) continue;
				if (open && !VOWEL_LETTER.test(w.word.slice(-1))) continue; // «н» here is «и», or no word ends
				if (small === 'бъ' && !BEFORE_BY.test(w.word)) continue;
				for (const rest of after[j]) {
					if (open && beside && rest.cuts[0] !== j + 2 && j + 2 < n) continue;
					if (open && !beside && (rest.cuts[0] ?? n) - j < LEAST_BESIDE_VOWEL) continue;
					here.push({ cost: w.cost + cut + rest.cost, letters: w.word + rest.letters, cuts: j < n ? [j, ...rest.cuts] : rest.cuts });
				}
			}
		}
		here.sort((a, b) => a.cost - b.cost);
		// Only the simplest can win, but a syllable may yet refuse some of them.
		after[i] = here.slice(0, 24);
	}
	const sung = after[0].filter((w) => syllables.every(([a, b]) => VOWEL_LETTER.test([...w.letters].slice(a, b).join(''))));
	const best = sung[0];
	return best && best.cost > 0 && (sung.length === 1 || sung[1].cost > best.cost) ? best : null;
}

/** The token with its letters changed, and cut where a new word begins. `letters` are the token's, small; `cuts` are places among them. */
function rewritten(t: Token, letters: readonly string[], cuts: readonly number[]): Token[] {
	const chars = Array.from(t.text);
	const places = chars.flatMap((c, i) => (LETTER.test(c) ? [i] : []));
	places.forEach((p, k) => {
		if (chars[p].toLowerCase() !== letters[k]) chars[p] = chars[p] === chars[p].toLowerCase() ? letters[k] : letters[k].toUpperCase();
	});
	// The letters' own boxes are kept where there is one to each letter.
	const own = t.syms?.filter((y) => LETTER.test(y.c));
	const syms = own && own.length === places.length ? own.map((y, k) => ({ ...y, c: chars[places[k]] })) : undefined;
	const starts = [0, ...cuts];
	return starts.map((from, i): Token => {
		const to = starts[i + 1] ?? places.length;
		const text = chars.slice(i === 0 ? 0 : places[from], to < places.length ? places[to] : chars.length).join('');
		const share = (k: number) => t.x0 + ((t.x1 - t.x0) * k) / places.length;
		if (starts.length === 1) return { ...t, text, ...(syms ? { syms } : {}) };
		const { syms: _, ...rest } = t;
		return { ...rest, text, x0: i === 0 ? t.x0 : syms ? syms[from].x0 : share(from), x1: to === places.length ? t.x1 : syms ? syms[to - 1].x1 : share(to), ...(syms ? { syms: syms.slice(from, to) } : {}) };
	});
}

/** The row's tokens, in x order, with its closed-up words apart and its «и» restored: see the header. `oldPage` is `pageInOldSpelling`'s answer. */
export function mendCloseSet(tokens: readonly Token[], isWord: (word: string) => boolean, oldPage = false): { tokens: Token[]; mended: CloseSetMend[] } {
	const old = oldPage || isOldSpelling(tokens);
	const mended: CloseSetMend[] = [];
	const changed = new Map<number, Token[]>();
	const startsMid = HYPHEN_AT_START.test(tokens[0]?.text.trim() ?? '') || tokens[0]?.longDash === true;
	const last = tokens[tokens.length - 1];
	const endsMid = HYPHEN_AT_END.test(last?.text.trim() ?? '') || last?.longDash === true;
	const runs = runsOf(tokens);
	// A hyphen read with a speck beside it («кня .- жна») does not join its word, but it says the word goes on: neither piece is a word to mend.
	const goesOn = (from: number | undefined, to: number | undefined): boolean => from !== undefined && to !== undefined && tokens.slice(from + 1, to).some((t) => /[-‐‑]/u.test(t.text));
	runs.forEach((own, s) => {
		if ((s === 0 && startsMid) || (s === runs.length - 1 && endsMid)) return;
		const first = own[0];
		if (goesOn(runs[s - 1]?.at(-1), first) || goesOn(own[own.length - 1], runs[s + 1]?.[0])) return;
		const at: At[] = own.flatMap((t) => Array.from(tokens[t].text).flatMap((c, char) => (LETTER.test(c) ? [{ token: t, char, c: c.toLowerCase(), shown: c }] : [])));
		const run = at.map((l) => l.c).join('');
		if (at.length < 3 || wordKnown(run, isWord) !== false) return;
		if (at.some((l, i) => l.shown !== l.c && (i > 0 || (s > 0 && !ENDS_SENTENCE.test(tokens[first - 1].text.trim()))))) return;
		const mayCut = (i: number): boolean => old && at[i].token === at[i - 1].token && at[i].char === at[i - 1].char + 1 && MAY_END.test(at[i - 1].c);
		const starts = at.flatMap((l, i) => (i === 0 || at[i - 1].token !== l.token ? [i] : []));
		const syllables = starts.length > 1 ? starts.map((a, i) => [a, starts[i + 1] ?? at.length] as const) : [];
		const found = simplestWriting(run, mayCut, syllables, isWord, old);
		if (!found) return;
		const letters = [...found.letters];
		starts.forEach((a, i) => {
			const b = starts[i + 1] ?? at.length;
			changed.set(at[a].token, rewritten(tokens[at[a].token], letters.slice(a, b), found.cuts.filter((c) => c > a && c < b).map((c) => c - a)));
		});
		mended.push({ from: run, to: letters.map((c, i) => (found.cuts.includes(i) ? ` ${c}` : c)).join('') });
	});
	return { tokens: tokens.flatMap((t, i) => changed.get(i) ?? [t]), mended };
}
