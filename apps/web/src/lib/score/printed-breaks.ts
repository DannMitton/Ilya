/**
 * printed-breaks.ts
 *
 * The Russian under the notes breaks where the score breaks it.
 *
 * RULED BY DANN 2026-10-14: "I want o be true to the score as a default"
 * (`docs/memory/INBOX.md`), on Ilya's «пок-ры» against the print's «по-кры»,
 * and 2026-10-02: the Cyrillic line stays an accurate copy of the engraving.
 *
 * WHY IT IS NEEDED. A seat copies its text from the slot queue, and the queue
 * takes its syllables from the engine. So a seated score drew the engine's
 * division over its own. This puts the score's division on the queue's
 * Cyrillic, and nowhere else.
 *
 * THE IPA IS NOT TOUCHED. Ruled 2026-08-06 (`vowel-resolver.ts`, N.8): the IPA
 * line follows the singer's syllable setting, the Cyrillic follows the print,
 * and the two may differ.
 *
 * SHOWN, NEVER STORED. `placements.svelte.ts` applies this to the queue it draws from. The
 * writers of seats keep the raw queue, because `isCliticSeated` compares a
 * stored seat with the raw one. A song saved earlier is therefore mended when
 * it opens, and no saved seat changes.
 *
 * WHAT OUTRANKS THE SCORE: a consonant the singer dragged in the word's card,
 * for that word (Dann 2026-12-26: "yes the russian should follow. We want
 * consistency between manual alterations executed via word card and the
 * syllabification shown in the WYSIWYG"); then a hyphen the singer typed
 * (`typedBreaks`), at that boundary only. The Open syllables setting does not:
 * it re-divides the IPA alone. WHAT KEEPS ILYA'S DIVISION: a word the score does not hold,
 * and a word whose printed pieces do not carry one vowel each.
 */

import type { LineData, SyllableOverride, WordStackData } from '$lib/types';
import type { ParsedScore } from '@ilya/score-parser';
import { boundariesKeepOneVowel } from '$lib/syllable-utils';
import { VOWEL_LETTER } from '@ilya/dictionary';
import { NBSP } from '$lib/text/break-glue';
import { modernSyllables } from '$lib/old-spelling';
import { readScoreText } from './clitic-seat';
import type { Slot } from './pairings';
import { matchDonors } from './underlay-donor';
import { collectScoreWords, type ScoreWord } from './score-words';
import { printedSpelling } from './vowel-resolver';
import { wordKey } from '$lib/text-diff';

/** The most pipeline words one printed word can stand for: a clitic on either side, and a split particle. */
const MAX_JOINED = 4;

/** Letters alone, lowercased, without a printed stress acute. */
const lettersOf = (s: string): string => s.normalize('NFC').replace(/[^\p{L}]/gu, '').toLowerCase();

/** The same word whether or not either side writes ё. */
const matchKey = (s: string): string => lettersOf(s).replace(/ё/g, 'е');

/** One transcribed word and where it stands. */
interface Placed {
	key: string;
	word: WordStackData;
	/** The spelling the match reads. */
	spelled: string;
}

/**
 * For each score word, the run of transcribed words it prints, or null. The
 * words that match one to one are paired by position (`matchDonors`); a score
 * word left over is tried against two or more neighbours in the gap it stands
 * in, which is how «в бьющемся» under one word reads.
 */
function runsOf(scoreWords: readonly ScoreWord[], placed: readonly Placed[]): Array<Placed[] | null> {
	const score = scoreWords.map((w) => matchKey(w.raw));
	const spelled = placed.map((p) => p.spelled);
	const donors = matchDonors(score, spelled);
	const runs: Array<Placed[] | null> = [];
	let from = 0;
	for (let i = 0; i < score.length; i++) {
		const donor = donors[i];
		if (donor !== null) {
			runs.push([placed[donor]]);
			from = donor + 1;
			continue;
		}
		const to = donors.slice(i).find((d) => d !== null) ?? placed.length;
		let run: Placed[] | null = null;
		for (let a = from; a < to && !run && score[i] !== ''; a++) {
			for (let n = 2; n <= MAX_JOINED && a + n <= to; n++) {
				if (spelled.slice(a, a + n).join('') !== score[i]) continue;
				run = placed.slice(a, a + n);
				from = a + n;
				break;
			}
		}
		runs.push(run);
	}
	return runs;
}

/** Where the print cuts each word of `run`, as letter offsets inside that word; null where its letters do not line up. */
function cutsOf(scoreWord: ScoreWord, run: readonly Placed[]): number[][] | null {
	const modern = run.map((p) => p.word.cleanWord.toLowerCase()).join('');
	let pieces: string[] = [];
	let lead = '';
	// A piece with no vowel is not a syllable: it joins the one before it, or as the first piece, the one after.
	for (const cell of scoreWord.cells) {
		const text = lettersOf(cell.text);
		if (VOWEL_LETTER.test(text)) {
			pieces.push(lead + text);
			lead = '';
		} else if (pieces.length > 0) pieces[pieces.length - 1] += text;
		else lead += text;
	}
	if (pieces.join('').length !== modern.length) {
		// An old spelling can hold a letter the modern one drops («міръ»).
		const respelled = modernSyllables(pieces, modern);
		if (!respelled) return null;
		pieces = respelled;
	}
	const cuts: number[] = [];
	let at = 0;
	for (const piece of pieces.slice(0, -1)) cuts.push((at += piece.length));
	let start = 0;
	return run.map((p) => {
		const end = start + p.word.cleanWord.length;
		const own = cuts.filter((c) => c > start && c < end).map((c) => c - start);
		start = end;
		return own;
	});
}

/** The print's cuts for each transcribed word, keyed `lineIndex-wordIndex`. */
function printedCuts(parsed: ParsedScore, lines: readonly LineData[]): Map<string, number[]> {
	const placed: Placed[] = lines.flatMap((line, lineIndex) =>
		line.words.map((word, wordIndex) => ({ key: wordKey(lineIndex, wordIndex), word, spelled: matchKey(printedSpelling(word)) })),
	);
	const scoreWords = collectScoreWords(parsed, 1);
	const out = new Map<string, number[]>();
	/** How the score cuts a spelling, or null where it cuts it two ways. */
	const bySpelling = new Map<string, number[] | null>();
	runsOf(scoreWords, placed).forEach((run, i) => {
		const cuts = run && cutsOf(scoreWords[i], run);
		cuts?.forEach((own, k) => {
			if (!boundariesKeepOneVowel(run![k].word.cleanWord, own.map((c) => c - 1))) return;
			out.set(run![k].key, own);
			const seen = bySpelling.get(run![k].spelled);
			if (seen === undefined) bySpelling.set(run![k].spelled, own);
			else if (seen?.join() !== own.join()) bySpelling.set(run![k].spelled, null);
		});
	});
	// A word the singer repeats, or moves, is still the word the score prints, where the score prints it one way.
	for (const p of placed) {
		const own = bySpelling.get(p.spelled);
		if (own && !out.has(p.key) && own.length > 0 && p.word.cleanWord.length > own[own.length - 1]) out.set(p.key, own);
	}
	return out;
}

/** One word's slots with their Cyrillic cut at `cuts`; the slots as given where the text is not the word's own letters. */
function recut(slots: readonly Slot[], cuts: readonly number[], typedBreaks: readonly number[]): readonly Slot[] {
	if (slots.length !== cuts.length + 1) return slots;
	const text = slots.map((s) => s.cyrillic).join('');
	// A proclitic fused in front, and its space, stay where they are.
	const start = slots[0].cyrillic.lastIndexOf(NBSP) + 1;
	const word = slots[0].origin.word;
	if (text.slice(start, start + word.length).toLowerCase() !== word.toLowerCase()) return slots;
	const typed = new Set(typedBreaks);
	const edges = [0];
	let own = 0;
	cuts.forEach((cut, i) => {
		own += slots[i].cyrillic.length;
		edges.push(typed.has(own - start) ? own : start + cut);
	});
	edges.push(text.length);
	return slots.map((s, i) => ({ ...s, cyrillic: text.slice(edges[i], edges[i + 1]) }));
}

/** Where the singer's drag cuts a word, or null: no drag, or one the IPA line ignores too (`reslicedSyllables`). */
function draggedCuts(word: WordStackData | undefined, drag: SyllableOverride | undefined): number[] | null {
	if (!word || !drag || word.isProclitic || word.isEnclitic) return null;
	return boundariesKeepOneVowel(word.cleanWord, drag.boundaries) ? drag.boundaries.map((b) => b + 1) : null;
}

/**
 * The slot queue as the page shows it: every word the score prints is cut
 * where the score cuts it. Order, count, IPA, vowel, and origin are the
 * queue's own, so a seat still finds its slot.
 *
 * @param queue the song's slots (`Placements.slots`)
 * @param parsed the score on the page, or null
 * @param lines the singer's transcription; where it holds no slot the queue
 *   came from the score's own words (`readScoreText`), and so do the words here
 * @param drags the divisions the singer made in the word card, keyed `lineIndex-wordIndex` (Lyrics' marks)
 */
export function slotsAsPrinted(
	queue: readonly Slot[],
	parsed: ParsedScore | null | undefined,
	lines: readonly LineData[],
	drags?: ReadonlyMap<string, SyllableOverride>,
): Slot[] {
	if (!parsed || queue.length === 0) return [...queue];
	const singersOwn = lines.some((l) => l.words.some((w) => VOWEL_LETTER.test(w.cleanWord)));
	const text = singersOwn ? lines : (readScoreText(parsed, 1)?.lines ?? []);
	const cuts = printedCuts(parsed, text);
	const out: Slot[] = [];
	for (let i = 0; i < queue.length; ) {
		const { origin } = queue[i];
		const here = wordKey(origin.lineIndex, origin.wordIndex);
		let end = i + 1;
		while (end < queue.length && wordKey(queue[end].origin.lineIndex, queue[end].origin.wordIndex) === here) end++;
		const slots = queue.slice(i, end);
		const word = text[origin.lineIndex]?.words[origin.wordIndex];
		const dragged = draggedCuts(word, drags?.get(here));
		const own = dragged ?? cuts.get(here);
		out.push(...(own ? recut(slots, own, dragged ? [] : (word?.typedBreaks ?? [])) : slots));
		i = end;
	}
	return out;
}

/** The raw slot behind a shown one, for the seat a tap on the Loupe's syllable writes. */
export function rawSlotOf(queue: readonly Slot[], shown: Slot): Slot {
	const { lineIndex, wordIndex, slotIndex, word } = shown.origin;
	return queue.find(({ origin: o }) => o.lineIndex === lineIndex && o.wordIndex === wordIndex && o.slotIndex === slotIndex && o.word === word) ?? shown;
}
