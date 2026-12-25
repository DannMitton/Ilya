/**
 * ROW 181 STEP 4. JOINING POEM TO LYRICS ON A SCAN: THE JOIN, PURE.
 *
 * Where the reader of a scan gave a garbled word, or left notes with no word, the poem Ilya filled from its library
 * (or the singer pasted) can say what the print most likely shows. This module decides, and only decides. It reads LYRICS
 * and POEM as text, never writes either; its answer is a list of proposals and, for the ones that apply, the LYRICS text
 * they would make (`applyProposals`). The page puts that text through the paths a typed edit takes (`TextEntry.setLyrics`), so the
 * seats follow by the diff (`score/reseat.ts`: a replaced word takes the notes the old one vacated, an inserted word takes
 * open notes). POEM is never altered (Dann 2026-11-04 10:12 item 3). Same input, same output: Ilya is not AI.
 *
 * THE RULINGS THIS BUILDS: `OPEN.md` "JOINING POEM TO LYRICS ON A SCAN" items 1 to 16; "N.135 STAGE 3, HOW ILYA SEATS TEXT
 * ON NOTES" (the tiers, the rule over all of it); `CONTRACT.md` §0.1 (one vowel per note, no exceptions).
 *
 * THE COUNT. Every count of syllables here is the number of SLOTS `buildSlotQueue` gives the words in
 * question (one per vowel-bearing unit, clitics fused), through the injected `slotsOf`. Never `syllabify`'s length, and no
 * vowel list of this file's own: a proposal's slots go through `vowelsPerNote`, the check the scan path counts with.
 *
 * THE ALIGNMENT. `comparePoem`'s pairs are the words that match exactly (an LCS, the earliest copy matching). Between two
 * pairs the unmatched LYRICS words and unmatched POEM words (the gap) are aligned by letters: one to one by position where
 * the gap has as many on both sides (two matching anchors are the evidence), else by edit distance (`NEAR`). A LYRICS word
 * the gap leaves over, standing between pairs (i, p) and (j, q), whose folded form equals or is one confusion pair from a
 * POEM word in p..q, is a REPEAT and takes that word as its aligned word. A jump back in the poem is not used
 * to seat anything: the LCS never makes one, and `phraseEnd` (row 108) is NOT BUILT here (reported).
 *
 * THE TIERS, per aligned pair of words that differ:
 *  1. REPAIR, applied, marked: the scan's word fails the dictionary and the poem's passes, and both have the same number
 *     of slots. The character-set test of 2026-10-20 is not a gate (Dann 2026-11-04 10:12 item 1: "garbled or not").
 *  2. KEEP THE COMPOSER'S WORD, marked, nothing applied: both are real words and not close; or the scan's is real and the
 *     poem's is not in the dictionary (a poetic form).
 *  3. OFFER, never applied: both real and one letter or one confusion pair apart; or the scan's fails and the poem's
 *     passes but the slot counts differ; or both fail.
 * A word the singer typed or placed by hand (`by` 'hand') is still tested, and only where provably wrong (a character outside
 * the allowed set, or one confusion pair from the poem's word) gets a tier 3 offer; never applied (the rule over all of it).
 *
 * THE RUNS. A run of notes with no word (a maximal run of non-continuation sung notes with no syllable, or an unread system)
 * standing between two words that are aligned to poem words p and q takes the poem's words p+1 .. q-1, only where their slot
 * count is one of the run's counts (a run has two: ties alone, and ties with the slur). Else, or where q = p+1 (a composer's repeat with no words read), it is an OFFER and its bar stays in the
 * banner; the Loupe's "Fill from the poem" is the door (Dann 2026-11-04 14:00). The song's start and end are anchors.
 *
 * EVERY PROPOSAL PASSES THE ONE-VOWEL CHECK before it is returned (`CONTRACT.md` §0.1): a proposal whose slots break it is
 * dropped and counted (`dropped`). `crossCheck` runs the word-level tiers a second time on the plan's own output; a second
 * pass that finds anything to repair is a FAULT, counted and reported, never looped further (Dann 10:36, item 7).
 *
 * NUMBERS THAT ARE JUDGEMENT, not measured (row 114 sets them): `NEAR`, `GAP_COST`, and the confusion table. Each is named where
 * it stands. Pure.
 */
import { oldEndingCandidates } from '@ilya/dictionary';
import { vowelsPerNote } from '$lib/vowels-per-note';
import { comparePoem, fold, tokenize, type Comparison } from './poem-compare';

/** Who placed a word: the print (a scan's reader), the poem (this join), the singer's hand, or a score file. */
export type By = 'print' | 'poem' | 'hand' | 'file';

/** One slot, as `buildSlotQueue` gives it: the word (index into the words asked about) and the syllable's Cyrillic. */
export interface SlotLike {
	word: number;
	cyrillic: string;
}

export interface JoinRun {
	id: string;
	kind: 'blank' | 'unread';
	/** The LYRICS word (token index, as `comparePoem` numbers them) the run follows; -1 at the song's start; null where no word anchors that side. */
	afterWord: number | null;
	/** The LYRICS word the run precedes; the number of LYRICS tokens at the song's end; null where no word anchors that side. */
	beforeWord: number | null;
	/** The counts of notes that need a word: a blank run has one; an unread system two (ties alone, ties with the slur). */
	needs: number[];
	bars: readonly [number, number];
}

export interface JoinInput {
	lyrics: string;
	poem: string;
	/** Provenance of each LYRICS token (`comparePoem`'s token index); absent, `'print'`. */
	by?: (lyricsToken: number) => By;
	/** `buildSlotQueue`'s slots for these words laid out as one text (clitics fuse within it). */
	slotsOf: (words: readonly string[]) => SlotLike[];
	/** The dictionary after normalizing (`isKnownWord`, then `modernisePreReform`: `Seams.isWord`). */
	isWord: (word: string) => boolean;
	runs?: readonly JoinRun[];
}

/** Why a proposal is an offer and nothing more. */
export type OfferWhy = 'real-close' | 'count' | 'both-fail' | 'hand-wrong' | 'unanchored' | 'inside-word' | 'repeat' | 'order' | 'count-refused' | 'no-poem' | 'vowel';

export type Proposal =
	| { kind: 'repair'; lyricsToken: number; poemToken: number; from: string; to: string }
	| { kind: 'keep-composer'; lyricsToken: number; poemToken: number }
	| { kind: 'fill'; run: string; afterWord: number; poemFrom: number; poemTo: number; slots: number }
	| { kind: 'offer'; lyricsToken: number | null; poemToken: number | null; run?: string; why: OfferWhy; poemFrom?: number; poemTo?: number };

export interface JoinResult {
	proposals: Proposal[];
	/** Proposals dropped by the one-vowel check, by the proposal's kind. */
	dropped: { repair: number; fill: number };
	/** The aligned poem token of each LYRICS token that has one, and how. */
	aligned: Map<number, { poem: number; how: 'pair' | 'gap' | 'repeat' }>;
	comparison: Comparison | null;
}

/**
 * Normalized edit distance at or under which two words in a gap are taken for one another when the gap has unequal sides.
 * JUDGEMENT, not measured.
 */
export const NEAR = 0.5;
/** The cost of leaving a word unaligned in the gap's alignment, against a distance in 0..1. JUDGEMENT. */
export const GAP_COST = 0.5;

/**
 * OCR confusions of Cyrillic print, symmetric, substitutions only (the list never holds a deletion: «иль» from «или» is not
 * overwritten; `OPEN.md` stage 3 item 6). A PLACEHOLDER: the measure on row 114's truth files sets the real list
 * (`OPEN.md` item 9). JUDGEMENT.
 */
const CONFUSIONS = ['ин', 'пн', 'оа', 'ес', 'шщ', 'ий', 'ьъ', 'тг', 'лд', 'бв', 'чу', 'цщ', 'еэ', 'ыи', 'зв'];
const CONFUSED = new Set(CONFUSIONS.flatMap((p) => [`${p[0]}${p[1]}`, `${p[1]}${p[0]}`]));

/** The modern Russian alphabet alone: a word with any other letter in it is provably wrong. Asked only of a word edited by hand. */
const ALLOWED = /^[а-яё]+$/u;

export function distance(a: string, b: string): number {
	const m = a.length;
	const n = b.length;
	let prev = Array.from({ length: n + 1 }, (_, j) => j);
	for (let i = 1; i <= m; i++) {
		const cur = [i];
		for (let j = 1; j <= n; j++) cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
		prev = cur;
	}
	return prev[n];
}

/** One letter apart (a substitution, an insertion, or a deletion), or the same length and every differing letter a known confusion pair. */
export function isClose(a: string, b: string): boolean {
	if (a === b) return false;
	if (distance(a, b) === 1) return true;
	if (a.length !== b.length) return false;
	let differing = 0;
	for (let i = 0; i < a.length; i++) {
		if (a[i] === b[i]) continue;
		if (!CONFUSED.has(`${a[i]}${b[i]}`)) return false;
		differing++;
	}
	return differing > 0;
}

/** Same length, at least one letter differs, and every differing letter is a confusion pair. */
function confusionPairApart(a: string, b: string): boolean {
	if (a === b || a.length !== b.length) return false;
	return [...a].every((c, i) => c === b[i] || CONFUSED.has(`${c}${b[i]}`));
}

const normalized = (a: string, b: string): number => distance(a, b) / Math.max(a.length, b.length, 1);

/** The raw text of a token: its slice of the text it came from. */
const rawOf = (text: string, t: { start: number; end: number }): string => text.slice(t.start, t.end);

/** The word's letters only: the edges stripped, as `fold` strips them, without lower-casing or the modern spelling. */
function coreOf(raw: string): string {
	return raw.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
}

/** Align a gap's LYRICS tokens with its POEM tokens (indices into the comparison's token lists): pairs in order. */
function alignGap(cmp: Comparison, l: number[], p: number[]): [number, number][] {
	if (l.length === 0 || p.length === 0) return [];
	if (l.length === p.length) return l.map((li, k) => [li, p[k]] as [number, number]);
	const cost = (a: number, b: number): number => normalized(cmp.lyrics[a].folded, cmp.poem[b].folded);
	// Monotone alignment by dynamic programming: match at the distance, or leave a word out at GAP_COST.
	const n = l.length;
	const m = p.length;
	const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
	for (let i = n; i >= 0; i--) {
		for (let j = m; j >= 0; j--) {
			if (i === n) t[i][j] = (m - j) * GAP_COST;
			else if (j === m) t[i][j] = (n - i) * GAP_COST;
			else t[i][j] = Math.min(t[i + 1][j + 1] + cost(l[i], p[j]), t[i + 1][j] + GAP_COST, t[i][j + 1] + GAP_COST);
		}
	}
	const out: [number, number][] = [];
	let i = 0;
	let j = 0;
	while (i < n && j < m) {
		const here = t[i][j];
		if (Math.abs(here - (t[i + 1][j + 1] + cost(l[i], p[j]))) < 1e-9) {
			if (cost(l[i], p[j]) <= NEAR) out.push([l[i], p[j]]);
			i++;
			j++;
		} else if (Math.abs(here - (t[i + 1][j] + GAP_COST)) < 1e-9) i++;
		else j++;
	}
	return out;
}

/** The aligned poem token of each LYRICS token that has one (a pair, a gap alignment, or a repeat). */
function alignWords(cmp: Comparison): Map<number, { poem: number; how: 'pair' | 'gap' | 'repeat' }> {
	const out = new Map<number, { poem: number; how: 'pair' | 'gap' | 'repeat' }>();
	for (const [i, j] of cmp.pairs) out.set(i, { poem: j, how: 'pair' });
	const lAll = cmp.lyrics.map((_, i) => i).filter((i) => cmp.lyrics[i].folded !== '');
	const pAll = cmp.poem.map((_, i) => i).filter((i) => cmp.poem[i].folded !== '');
	const bounds: [number, number][] = [[-1, -1], ...cmp.pairs, [cmp.lyrics.length, cmp.poem.length]];
	for (let k = 0; k + 1 < bounds.length; k++) {
		const [i, p] = bounds[k];
		const [j, q] = bounds[k + 1];
		const l = lAll.filter((x) => x > i && x < j && !out.has(x));
		const pg = pAll.filter((x) => x > p && x < q && !cmp.poemMatched[x]);
		const taken = new Set<number>();
		for (const [li, pi] of alignGap(cmp, l, pg)) {
			out.set(li, { poem: pi, how: 'gap' });
			taken.add(li);
		}
		// A repeat: a word left over whose folded form equals, or is one confusion pair from, a poem word in the window p..q.
		for (const li of l) {
			if (taken.has(li)) continue;
			const f = cmp.lyrics[li].folded;
			const hit = pAll.find((x) => x >= Math.max(p, 0) && x <= Math.min(q, cmp.poem.length - 1) && (cmp.poem[x].folded === f || confusionPairApart(f, cmp.poem[x].folded)));
			if (hit !== undefined) out.set(li, { poem: hit, how: 'repeat' });
		}
	}
	return out;
}

/** The slots of each word, from one call: `perWord[k]` are the slots of `words[k]`, and `okWord[k]` that none of them breaks the one-vowel check (`vowelsPerNote`). */
function slotsOfRun(input: JoinInput, words: readonly string[]): { perWord: SlotLike[][]; okWord: boolean[]; ok: boolean } {
	const slots = input.slotsOf(words);
	const perWord: SlotLike[][] = words.map(() => []);
	for (const s of slots) perWord[s.word]?.push(s);
	const okWord = perWord.map((w) => vowelsPerNote(w.map((s, id) => ({ id, text: s.cyrillic })), { noSyllable: false }).length === 0);
	return { perWord, okWord, ok: okWord.every(Boolean) };
}

/** Plan the join. */
export function planJoin(input: JoinInput): JoinResult {
	const cmp = comparePoem(input.lyrics, input.poem);
	const result: JoinResult = { proposals: [], dropped: { repair: 0, fill: 0 }, aligned: new Map(), comparison: cmp };
	if (!cmp) {
		for (const run of input.runs ?? []) result.proposals.push({ kind: 'offer', lyricsToken: null, poemToken: null, run: run.id, why: 'no-poem' });
		return result;
	}
	const by = input.by ?? (() => 'print' as By);
	result.aligned = alignWords(cmp);
	const lyricsOf = (i: number): string => coreOf(rawOf(input.lyrics, cmp.lyrics[i]));
	const poemOf = (j: number): string => coreOf(rawOf(input.poem, cmp.poem[j]));

	// Word by word: the tiers, for each aligned pair whose folded forms differ.
	for (const [i, { poem: j, how }] of [...result.aligned.entries()].sort((a, b) => a[0] - b[0])) {
		const lf = cmp.lyrics[i].folded;
		const pf = cmp.poem[j].folded;
		if (how === 'pair' || lf === pf) continue;
		if (by(i) === 'poem') continue;
		const lw = lyricsOf(i);
		const pw = poemOf(j);
		const hand = by(i) === 'hand';
		const scanKnown = input.isWord(lf);
		const poemKnown = input.isWord(pf);
		if (hand) {
			// A hand word is tested, and only where provably wrong does it get an offer.
			if (!ALLOWED.test(lf) || confusionPairApart(lf, pf)) result.proposals.push({ kind: 'offer', lyricsToken: i, poemToken: j, why: 'hand-wrong' });
			continue;
		}
		if (!scanKnown && poemKnown) {
			const { perWord, okWord } = slotsOfRun(input, [lw, pw]);
			if (perWord[0].length !== perWord[1].length) result.proposals.push({ kind: 'offer', lyricsToken: i, poemToken: j, why: 'count' });
			else if (!okWord[1] || perWord[1].length === 0) result.dropped.repair++;
			else result.proposals.push({ kind: 'repair', lyricsToken: i, poemToken: j, from: lw, to: pw });
		} else if (scanKnown && poemKnown) {
			if (isClose(lf, pf)) result.proposals.push({ kind: 'offer', lyricsToken: i, poemToken: j, why: 'real-close' });
			else result.proposals.push({ kind: 'keep-composer', lyricsToken: i, poemToken: j });
		} else if (scanKnown && !poemKnown) result.proposals.push({ kind: 'keep-composer', lyricsToken: i, poemToken: j });
		else result.proposals.push({ kind: 'offer', lyricsToken: i, poemToken: j, why: 'both-fail' });
	}

	// The runs: a stretch of notes with no word, between two aligned words.
	for (const run of input.runs ?? []) {
		const { afterWord, beforeWord } = run;
		const a = afterWord === null ? undefined : afterWord < 0 ? { poem: -1 } : result.aligned.get(afterWord);
		const b = beforeWord === null ? undefined : beforeWord >= cmp.lyrics.length ? { poem: cmp.poem.length } : result.aligned.get(beforeWord);
		const offer = (why: OfferWhy, extra: { poemFrom?: number; poemTo?: number } = {}): void => {
			result.proposals.push({ kind: 'offer', lyricsToken: null, poemToken: null, run: run.id, why, ...extra });
		};
		if (afterWord !== null && afterWord >= 0 && afterWord === beforeWord) {
			offer('inside-word');
			continue;
		}
		if (afterWord === null || !a || !b) {
			offer('unanchored');
			continue;
		}
		if (b.poem <= a.poem) {
			offer('order');
			continue;
		}
		if (b.poem === a.poem + 1) {
			offer('repeat');
			continue;
		}
		const from = a.poem + 1;
		const to = b.poem - 1;
		const words: number[] = [];
		for (let x = from; x <= to; x++) if (cmp.poem[x].folded !== '') words.push(x);
		const { perWord, ok } = slotsOfRun(input, words.map(poemOf));
		const count = perWord.reduce((n, s) => n + s.length, 0);
		if (!run.needs.includes(count)) offer('count-refused', { poemFrom: from, poemTo: to });
		else if (!ok || count === 0) {
			result.dropped.fill++;
			offer('vowel', { poemFrom: from, poemTo: to });
		} else result.proposals.push({ kind: 'fill', run: run.id, afterWord, poemFrom: from, poemTo: to, slots: count });
	}
	return result;
}

/** One printed word the scan read as several, put back together. */
export interface JoinedWord {
	/** The word's token index in the joined text. */
	token: number;
	poemToken: number;
	/** The pieces as the scan gave them, a space between. */
	was: string;
	/** The poem's own word, its first letter in the case the print has. */
	to: string;
}

export interface JoinedText {
	text: string;
	joined: JoinedWord[];
	/** The new token index of each old one; pieces of one word share theirs. */
	newIndex: number[];
}

/** The most pieces one printed word is put together from: a syllable each, and eight is past any word in the library. */
const MAX_PIECES = 8;
/** A mark that ends a word or a phrase: no printed word runs on across it. A full stop does not count, because the reader often takes a syllable's hyphen for one («ук. лоны»). */
const CLOSES = /[,;:!?…»)]$/u;

/** A prefix in -з before a voiceless consonant, as the old spelling wrote it: «разсказать», now «рассказать». */
const OLD_PREFIX = /^(ра|ро|во|в|и|ни|бе|чре|чере)з(?=[кпстфхцчшщ])/u;
/** The modern spellings that put-together letters may stand for: the endings, the prefixes, and a hard sign read after a soft one. */
function modernForms(letters: string): string[] {
	const plain = letters.replace(/ьъ$/u, 'ь');
	return [plain, plain.replace(OLD_PREFIX, '$1с'), ...oldEndingCandidates(letters).map(fold)];
}

/**
 * SYLLABLES PRINTED APART, READ AS WORDS (song trial, 2026-12-24). A score prints a word in syllables, and where the reader
 * misses the hyphens they arrive as words: «Комнат ка тесна я» for «Комнатка тесная», with the ending read as «я», "I".
 * Where the letters of two or more neighbouring LYRICS words, put together, are exactly one word of the poem, they are that
 * word, and the poem's own is written, marked as a repair. It runs before `planJoin`, whose tiers compare word with word.
 *
 * This is not the composer's change that tier 2 keeps: no letter differs. It holds wherever the pieces stand, a repeat
 * included. Left alone: words that stand apart in the poem too (по том, where the poem has them so), pieces with a comma or a
 * closing mark between, a hand-typed or already repaired piece, and a sum of slots that is not the poem word's.
 * WHEN IT FAILS: two sung words are printed as one, and one note's syllable changes its IPA.
 */
export function joinPieces(input: Pick<JoinInput, 'lyrics' | 'poem' | 'by' | 'slotsOf'>): JoinedText {
	const tokens = tokenize(input.lyrics);
	const poem = tokenize(input.poem);
	const whole = new Map<string, number>();
	const apart = new Set<string>();
	poem.forEach((t, j) => {
		if (t.folded !== '' && !whole.has(t.folded)) whole.set(t.folded, j);
		if (j > 0) apart.add(`${poem[j - 1].folded} ${t.folded}`);
	});
	const longest = Math.max(0, ...[...whole.keys()].map((w) => w.length));
	const raw = (i: number): string => rawOf(input.lyrics, tokens[i]);
	const joinedFrom = (i: number): { end: number; word: number } | null => {
		let best: { end: number; word: number } | null = null;
		let letters = tokens[i].folded;
		for (let k = i + 1; k < tokens.length && k < i + MAX_PIECES; k++) {
			const next = tokens[k].folded;
			if (next === '' || CLOSES.test(raw(k - 1)) || (input.by?.(k) ?? 'print') !== 'print') break;
			letters += next;
			if (letters.length > longest) break;
			const word = whole.get(letters) ?? modernForms(letters).map((c) => whole.get(c)).find((j) => j !== undefined);
			if (word !== undefined && !(k === i + 1 && apart.has(`${tokens[i].folded} ${next}`))) best = { end: k, word };
		}
		return best;
	};

	const joined: JoinedWord[] = [];
	const newIndex: number[] = [];
	let text = '';
	let at = 0;
	let count = 0;
	for (let i = 0; i < tokens.length; i++) {
		newIndex[i] = count++;
		if (tokens[i].folded === '' || (input.by?.(i) ?? 'print') !== 'print') continue;
		const hit = joinedFrom(i);
		if (!hit) continue;
		const pieces = Array.from({ length: hit.end - i + 1 }, (_, k) => coreOf(raw(i + k)));
		const poemWord = coreOf(rawOf(input.poem, poem[hit.word]));
		// The poem's capital is its line's, and the song may set the word elsewhere: the print's first letter keeps its case.
		const to = pieces[0][0] === pieces[0][0].toLowerCase() ? poemWord[0].toLowerCase() + poemWord.slice(1) : poemWord;
		const slots = input.slotsOf([to]).length;
		if (slots === 0 || slots !== input.slotsOf(pieces).length) continue;
		const first = tokens[i].start + raw(i).indexOf(pieces[0]);
		const last = tokens[hit.end].start + raw(hit.end).indexOf(pieces[pieces.length - 1]) + pieces[pieces.length - 1].length;
		text += input.lyrics.slice(at, first) + to;
		at = last;
		joined.push({ token: newIndex[i], poemToken: hit.word, was: pieces.join(' '), to });
		for (let k = i + 1; k <= hit.end; k++) newIndex[k] = newIndex[i];
		i = hit.end;
	}
	return { text: text + input.lyrics.slice(at), joined, newIndex };
}

/** The furthest a misread stretch may stand from the poem's words: edits over the longer side's letters. JUDGEMENT, set on the trial's readings. */
export const STRETCH = 0.4;
/** How far a stretch a run of bare notes cuts may stand from the poem's words: one letter misread in twelve. JUDGEMENT, as `STRETCH`. */
const NEARLY = 0.08;
/** The longest stretch tried, in words, on either side, and the fewest letters one must hold: a short one agrees by chance. */
const STRETCH_WORDS = 7;
const STRETCH_LETTERS = 6;
/** The share of the poem's vowels the reading must have, each in its own place. JUDGEMENT, as `STRETCH`. */
const VOWELS_KEPT = 0.6;
const VOWEL = /[аеиоуыэюя]/gu;

/**
 * A STRETCH READ WITH ITS SPACES IN THE WRONG PLACES (song trial, 2026-12-24): «вътревогѣмірской» for «в тревоге мирской»,
 * «безъ ветот на. я» for «безответная». Between two words that match the poem, the reading and the poem hold different numbers of
 * words, so word cannot be set against word and `planJoin`'s first tier does not reach them. The stretch as a whole can be: it
 * takes the poem's words where
 *  1. both hold the SAME NUMBER OF SLOTS, so every note keeps its syllable (the run rule: a fill only where the count settles);
 *  2. their letters stand within `STRETCH` of each other;
 *  3. the reading holds a word the dictionary lacks, the poem's are all words, and no real word of four letters or more in the
 *     reading is missing from the poem's letters, since that may be the composer's own change (tier 2);
 *  4. most vowels stand in the same place in both, so a note's vowel is not moved to its neighbour;
 *  5. every piece came from the print, and no piece of the same words is left standing beside it;
 *  6. (or) the poem has one word there, the reading is that word with one vowel too many, and it has just that word's number of notes;
 *  7. no run of notes with no word cuts it, unless its letters are the poem's own, as many and nearly every one (`NEARLY`).
 * Exact joins have already been made (`joinPieces`), and equal numbers of words are left to the tiers unless their letters are the same.
 * WHEN IT FAILS: a composer's change is written over by the poet's words. It is marked as a repair, and Restore undoes it.
 */
export function mendStretches(input: Pick<JoinInput, 'lyrics' | 'poem' | 'by' | 'slotsOf' | 'isWord' | 'runs'> & { notesOf?: (token: number) => number }): JoinedText {
	const cmp = comparePoem(input.lyrics, input.poem);
	const identity: JoinedText = { text: input.lyrics, joined: [], newIndex: tokenize(input.lyrics).map((_, i) => i) };
	if (!cmp) return identity;
	const letters = (s: string): string => s.replace(/[^\p{L}]|ъ/gu, '');
	const lyricsOf = (i: number): string => coreOf(rawOf(input.lyrics, cmp.lyrics[i]));
	const poemOf = (j: number): string => coreOf(rawOf(input.poem, cmp.poem[j]));
	const bounds: [number, number][] = [[-1, -1], ...cmp.pairs, [cmp.lyrics.length, cmp.poem.length]];
	/** A run of notes with no word that ends inside the stretch, or on its one word: the notes would no longer be where they were. */
	const cutsRun = (from: number, to: number): boolean =>
		(input.runs ?? []).some((r) => (r.afterWord !== null && r.beforeWord !== null && r.afterWord >= from && r.beforeWord <= to) || (from === to && (r.afterWord === from || r.beforeWord === from)));

	type Mend = { from: number; to: number; first: number; last: number; far: number };
	const best = (l: number[], p: number[]): Mend | null => {
		let found: Mend | null = null;
		for (let a = 0; a < l.length; a++) {
			for (let b = a; b < l.length && b < a + STRETCH_WORDS; b++) {
				const read = l.slice(a, b + 1);
				const word = letters(read.map((i) => cmp.lyrics[i].folded).join(''));
				if (word.length < STRETCH_LETTERS) continue;
				const cut = cutsRun(l[a], l[b]);
				if (read.some((i) => (input.by?.(i) ?? 'print') !== 'print') || read.every((i) => input.isWord(cmp.lyrics[i].folded))) continue;
				for (let c = 0; c < p.length; c++) {
					for (let d = c; d < p.length && d < c + STRETCH_WORDS; d++) {
						const meant = p.slice(c, d + 1);
						const line = letters(meant.map((j) => cmp.poem[j].folded).join(''));
						// As many words on either side are the tiers', word by word, unless only the space stands elsewhere: «э тагрусть» for «эта грусть».
						if (d - c === b - a && word !== line) continue;
						if (Math.abs(line.length - word.length) > STRETCH * Math.max(line.length, word.length)) continue;
						// The very same letters keep every syllable on its note, blank notes between them or not: «о недру гую» for «оне другую». So do
						// letters of which one or two in a long stretch were misread, each in its place: «кро виго ритѣ гонь» for «крови горит огонь».
						const far = normalized(word, line);
						const nearly = far <= NEARLY && word.length === line.length;
						if (cut && !nearly) continue;
						// Closest first; between two as close, the longer stretch, which leaves less unread beside it.
						if (far > STRETCH || (found && (far > found.far || (far === found.far && b - a <= found.to - found.from)))) continue;
						// A real word the poem lacks may be the composer's; one that is only the poem's letters cut elsewhere («рите» in «горит о») is not.
						if (!nearly && read.some((i) => cmp.lyrics[i].folded.length >= 4 && input.isWord(cmp.lyrics[i].folded) && !line.includes(cmp.lyrics[i].folded))) continue;
						if (!meant.every((j) => input.isWord(cmp.poem[j].folded))) continue;
						// One printed word in pieces, with a vowel read in that the print has not and that found no note: «крѣип ко» for «крепко».
						if (c === d && b > a && word.length === line.length + 1 && input.notesOf && input.slotsOf([poemOf(p[c])]).length === read.reduce((n, i) => n + input.notesOf!(i), 0) && [...word].some((v, k) => /[аеиоуыэюя]/u.test(v) && word.slice(0, k) + word.slice(k + 1) === line)) {
							found = { from: l[a], to: l[b], first: p[c], last: p[d], far };
							continue;
						}
						// Note by note: the vowels must stand where the poem has them, or the words are the right ones a note out of place.
						const [heard, sung] = [word.match(VOWEL) ?? [], line.match(VOWEL) ?? []];
						if (heard.length !== sung.length || heard.filter((v, k) => v === sung[k]).length < VOWELS_KEPT * sung.length) continue;
						// Its first and last notes above all, since a stretch slides by its ends; -ыя is the old -ые.
						const [ends, meantEnds] = [heard, sung].map((v) => v[0] + v[v.length - 1].replace('я', 'е'));
						if (ends !== meantEnds) continue;
						// The stretch's ends: a word left out beside it that is the poem words' own first or last letters belongs inside
						// («у» before «яз вле на», «ю» after «незна»), and a preposition with no vowel at the end is no one's reading.
						const [before, after] = [cmp.lyrics[l[a] - 1]?.folded ?? '', cmp.lyrics[l[b] + 1]?.folded ?? ''];
						if ((before && line.startsWith(before)) || (after && line.endsWith(after))) continue;
						if (input.slotsOf([poemOf(p[d])]).length === 0 || (input.slotsOf([poemOf(p[c])]).length === 0 && word[0] !== line[0])) continue;
						const slots = input.slotsOf(meant.map(poemOf)).length;
						if (slots === 0 || slots !== input.slotsOf(read.map(lyricsOf)).length) continue;
						found = { from: l[a], to: l[b], first: p[c], last: p[d], far };
					}
				}
			}
		}
		return found;
	};
	const mends: Mend[] = [];
	const seek = (l: number[], p: number[]): void => {
		if (l.length === 0 || p.length === 0) return;
		const m = best(l, p);
		if (!m) return;
		seek(l.filter((i) => i < m.from), p.filter((j) => j < m.first));
		mends.push(m);
		seek(l.filter((i) => i > m.to), p.filter((j) => j > m.last));
	};
	for (let k = 0; k + 1 < bounds.length; k++) {
		const [i, p] = bounds[k];
		const [j, q] = bounds[k + 1];
		const between = (n: number, tokens: Comparison['lyrics'], from: number): number[] => Array.from({ length: Math.max(0, n - from - 1) }, (_, x) => from + 1 + x).filter((x) => tokens[x].folded !== '');
		seek(between(j, cmp.lyrics, i), between(q, cmp.poem, p));
	}
	if (mends.length === 0) return identity;

	const joined: JoinedWord[] = [];
	const newIndex: number[] = [];
	let text = '';
	let at = 0;
	let shift = 0;
	let next = 0;
	for (const m of mends) {
		for (; next < m.from; next++) newIndex[next] = next + shift;
		const [a, b] = [cmp.lyrics[m.from], cmp.lyrics[m.to]];
		const start = a.start + rawOf(input.lyrics, a).indexOf(lyricsOf(m.from));
		const end = b.start + rawOf(input.lyrics, b).indexOf(lyricsOf(m.to)) + lyricsOf(m.to).length;
		const was = Array.from({ length: m.to - m.from + 1 }, (_, k) => lyricsOf(m.from + k)).join(' ');
		const words = Array.from({ length: m.last - m.first + 1 }, (_, k) => m.first + k).filter((j) => cmp.poem[j].folded !== '');
		const written = words.map((j, k) => {
			const word = poemOf(j);
			// The poem's capital is its line's: the first word takes the print's case, a later one loses a line's capital.
			const lower = k === 0 ? /^\p{Ll}/u.test(was) : /\n\s*$/.test(input.poem.slice(0, cmp.poem[j].start));
			return lower ? word[0].toLowerCase() + word.slice(1) : word;
		});
		text += input.lyrics.slice(at, start) + words.map((j, k) => {
			const raw = rawOf(input.poem, cmp.poem[j]);
			return written[k] + (k === words.length - 1 ? '' : raw.slice(raw.indexOf(poemOf(j)) + poemOf(j).length));
		}).join(' ');
		at = end;
		words.forEach((j, k) => joined.push({ token: m.from + shift + k, poemToken: j, was, to: written[k] }));
		for (; next <= m.to; next++) newIndex[next] = m.from + shift + (next === m.to ? words.length - 1 : Math.min(next - m.from, words.length - 1));
		shift += words.length - (m.to - m.from + 1);
	}
	for (; next < cmp.lyrics.length; next++) newIndex[next] = next + shift;
	return { text: text + input.lyrics.slice(at), joined, newIndex };
}

/** A word the join wrote into LYRICS, where it stands in the text `applyProposals` returned: for the dotted underline. */
export interface Written {
	start: number;
	end: number;
	kind: 'repair' | 'fill';
	/** The scan's word that stood there (a repair); '' for a fill. */
	was: string;
}

/**
 * The LYRICS text the applying proposals make, and where the written words stand in it. A repair puts the poem's letters in
 * place of the scan's, keeping the scan's own punctuation at the word's ends; a fill inserts the poem's words, with their
 * own punctuation, after the word the run follows. Nothing else changes. `keep-composer` and `offer` apply nothing.
 */
export function applyProposals(input: Pick<JoinInput, 'lyrics' | 'poem'>, result: JoinResult): { text: string; written: Written[] } {
	const cmp = result.comparison;
	if (!cmp) return { text: input.lyrics, written: [] };
	type Edit = { at: number; end: number; text: string; kind: 'repair' | 'fill'; was: string };
	const edits: Edit[] = [];
	for (const p of result.proposals) {
		if (p.kind === 'repair') {
			const t = cmp.lyrics[p.lyricsToken];
			const raw = rawOf(input.lyrics, t);
			const core = coreOf(raw);
			const at = t.start + raw.indexOf(core);
			edits.push({ at, end: at + core.length, text: p.to, kind: 'repair', was: p.from });
		} else if (p.kind === 'fill') {
			const after = p.afterWord < 0 ? 0 : cmp.lyrics[p.afterWord].end;
			const words: string[] = [];
			for (let x = p.poemFrom; x <= p.poemTo; x++) if (cmp.poem[x].folded !== '') words.push(rawOf(input.poem, cmp.poem[x]));
			edits.push({ at: after, end: after, text: p.afterWord < 0 ? `${words.join(' ')} ` : ` ${words.join(' ')}`, kind: 'fill', was: '' });
		}
	}
	edits.sort((a, b) => a.at - b.at || a.end - b.end);
	let text = '';
	let at = 0;
	const written: Written[] = [];
	for (const e of edits) {
		text += input.lyrics.slice(at, e.at);
		const lead = e.kind === 'fill' && e.text.startsWith(' ') ? 1 : 0;
		const start = text.length + lead;
		text += e.text;
		written.push({ start, end: text.length - (e.kind === 'fill' && e.text.endsWith(' ') && e.at === 0 ? 1 : 0), kind: e.kind, was: e.was });
		at = e.end;
	}
	return { text: text + input.lyrics.slice(at), written };
}

/**
 * The cross-check (Dann 2026-11-04 10:36, item 7): the word-level tiers run again on the text the plan made. A repaired word
 * now matches the poem's; a second pass that finds anything to REPAIR is a fault. Counted and returned, never looped further.
 * The runs are not re-checked here: the notes they stand on are not in this module; the page runs the join again on the real
 * post-application state and reports the same fault count.
 */
export function crossCheck(input: JoinInput, result: JoinResult): { text: string; fault: number } {
	const applied = applyProposals(input, result);
	/* WHO WROTE EACH WORD, CARRIED THROUGH (integration step 7d). It checks that the second pass reads the same authorship as the
	   first: a word the join wrote is the poem's ('poem'), and every other word keeps the `by` of the token it was before the edit
	   (a fill inserts tokens, so a later token's index moves by the fills before it; a repair replaces one token with one). WHY:
	   with `by: undefined` every word read as the print's, so a word the singer typed by hand, which the first pass rightly left
	   alone, was counted as a fault when the second pass would have repaired it. WHEN IT FAILS: a hand word is counted as a fault
	   (the console's "N fault(s) on the second pass" is then wrong), or a word the join wrote is repaired again. */
	const after = tokenize(applied.text);
	const writtenAt = after.map((t) => t.folded !== '' && applied.written.some((w) => t.start < w.end && t.end > w.start));
	const kindAt = after.map((t) => applied.written.find((w) => t.start < w.end && t.end > w.start)?.kind);
	const before: number[] = [];
	let inserted = 0;
	after.forEach((_, i) => {
		if (writtenAt[i] && kindAt[i] === 'fill') inserted++;
		before.push(i - inserted);
	});
	const by = input.by;
	const second = planJoin({ ...input, lyrics: applied.text, runs: [], by: (i) => (writtenAt[i] ? 'poem' : by ? by(before[i]) : 'print') });
	return { text: applied.text, fault: second.proposals.filter((p) => p.kind === 'repair').length };
}
