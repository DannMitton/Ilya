/**
 * A vowelless clitic that the score seats alone under a sung note.
 *
 * "No vowelless word in Russian can carry a pitch duration on its own. All vowelless clitics concatenate to their parent syllables" (Dann 2026-09-03).
 * In bar 8 of Musorgsky's *Without Sun* no. 1 the print seats «в бью» on one quarter; the engraved MusicXML seats «в» alone, because Finale needs
 * a note for each syllable, and every syllable after it is then a note late.
 *
 * The score's own words go back through the transcription pipeline, which already joins a vowelless clitic to its host, and the pipeline's slots are
 * what is seated. So there is no second rule here for what a vowelless clitic is: `isVowellessClitic` and the engine's own tables say.
 *
 * Ilya seats it when the score arrives, and says nothing, because it cannot be otherwise (Dann 2026-09-04).
 *
 * It repairs this one difference and no other. Where the file and the pipeline disagree for another reason (several syllables set on one note, a
 * hyphenation Ilya does not share), nothing is seated, as in `vowel-resolver.ts`. `withVowelPerNote` (`ingest.ts`) is what holds an arriving score to
 * one vowel for each note.
 *
 * It never marks a note empty or as a melisma. A note that the run cannot reach stays undecided, and `blanked` names it so that the renderer draws
 * nothing there.
 */

import { NBSP } from '$lib/text/break-glue';
import { processText } from '$lib/pipeline';
import { wordsSpelling } from './vowel-resolver';
import { collectScoreWords, scoreWordsText, type ScoreWord } from './score-words';
import { VOWEL_LETTER } from '@ilya/dictionary';
import { buildSlotQueue, pairingFromSlot, type PairingMap, type Slot } from './pairings';
import { wordPlaces } from './word-line';
import type { LineData, WordStackData } from '$lib/types';
import type { ParsedScore } from '@ilya/score-parser';
import { GLUED_MARK } from '$lib/text/break-glue';

/** One vowelless clitic the file seated alone, and the seat that repairs it. */
export interface CliticFold {
	/** The event whose cell carries the clitic by itself. */
	cliticEventId: string;
	/** The clitic as the FILE spells it, which is what the singer can see. */
	cliticText: string;
	/** The host's first cell, as the file spells it: `бью`. */
	hostText: string;
	/** What the queue holds for the two together: `в` + NBSP + `бью`. */
	fusedText: string;
	/**
	 * The rewrite, in vocal-line order and already paired with its slot: the
	 * clitic's own note takes the fused slot, and every note after it in the run
	 * takes the queue's next slot, so the tail closes up onto the note the
	 * clitic vacated. Its length is the number of notes the seat moves.
	 *
	 * The run ends where the file's cells and the queue re-align, at the next
	 * fold, or where the queue runs out; a note past the queue's end is left
	 * UNDECIDED rather than emptied.
	 */
	seat: ReadonlyArray<{
		eventId: string;
		slot: Slot;
		/**
		 * What goes on the Cyrillic line: the slot's own text, plus whatever
		 * punctuation the file printed on the cell that text came from. See
		 * `carryPunctuation`.
		 */
		cyrillic: string;
	}>;
	/**
	 * Notes inside the run that the queue cannot reach, in vocal-line order.
	 *
	 * They stay UNDECIDED, and on a lyric-bearing score undecided is not the
	 * same as blank: the renderer falls back to the file's own cell
	 * (`staff-renderer.ts`), which is the stale text the seat has
	 * just moved off. Dann walked that on `7875892` as the `ка ка` close.
	 * RULED 2026-09-04: inside a seated run an undecided note DRAWS NOTHING.
	 * The caller hands these ids to the renderer's blank channel; nothing is
	 * written into the pairing map, because Ilya may claim neither an `empty`
	 * note nor a melisma (E.46).
	 */
	blanked: readonly string[];
}

/** A word's cells against its slots, so a run's offset can be read off. */
export interface Aligned {
	word: ScoreWord;
	/**
	 * The pipeline word or words this score word matched. Two where the
	 * pipeline split what the file printed in one run of cells: its
	 * hyphenated-particle expansion, and the clitic a correct engraving has
	 * ALREADY folded into its host's cell, which is the case this comparison
	 * has nothing to say about and must not lose its place over.
	 */
	pipelineWords: WordStackData[];
	/** Index into the flattened cell sequence of this word's first cell. */
	firstCell: number;
	/** Index into the queue of this word's first slot, or -1 when it owns none. */
	firstSlot: number;
	/** Index into the queue of this word's last slot, or -1 when it owns none. */
	lastSlot: number;
	/**
	 * Cells minus slots, accumulated through this word. Zero means the file and
	 * the queue agree to here; one means the file is one cell ahead, which is
	 * what a clitic seated alone does and what a run of this kind looks like.
	 */
	offset: number;
}

/**
 * Every clitic fold in one score's underlay, in vocal-line order.
 *
 * `verseNumber` selects the verse, as `buildUnderlayResolvers` does. An empty
 * result is the ordinary case and carries no claim: a score with no lyrics, a
 * score whose words and the pipeline's do not align one to one, and a score
 * with no vowelless clitic all return nothing.
 */
export function findCliticFolds(parsed: ParsedScore, verseNumber = 1): CliticFold[] {
	// The SAME reconstruction and the SAME pipeline call `vowel-resolver.ts`
	// makes in its move 2, so no two surfaces can disagree about the text.
	const read = readScoreText(parsed, verseNumber);
	if (!read) return [];
	const { words, lines, queue } = read;
	const pipelineWords = lines[0]?.words ?? [];
	const rows = pairVersesWithPipeline(words, pipelineWords, queue);
	// A WALK THAT LOST SYNC PROPOSES NOTHING. `vowel-resolver.ts` latches its
	// own fallback walk off at the first mismatch, "because its index is
	// meaningless afterwards"; this is stricter, because a cell index that is
	// meaningless is a note this item would re-seat wrongly.
	if (!rows) return [];
	const cells = words.flatMap((w) => w.cells);

	const folds: CliticFold[] = [];
	// Verse by verse: a run closes up onto the notes of its own verse, never onto the next one's.
	for (const verse of rowsByVerse(rows)) {
		const last = verse[verse.length - 1];
		const end = last.firstCell + last.word.cells.length;
		for (let k = 0; k < verse.length; k++) {
			const fold = foldAt(verse, k, queue, cells, end, Math.max(...verse.map((r) => r.lastSlot)) + 1);
			if (fold) folds.push(fold);
		}
	}
	return folds;
}

/**
 * Pair each score word with its pipeline word or words and its span of the queue, or null where the walk lost its place.
 *
 * It joins words as the resolver does (`wordsSpelling`): one pipeline word, or two that together spell what the file printed. So a score that already
 * prints «в бью» in one cell keeps its place, where the pipeline reads two words. `score-seat.ts` seats a filled poem from these same rows.
 */
export function pairWithPipeline(
	words: readonly ScoreWord[],
	pipelineWords: readonly WordStackData[],
	queue: readonly Slot[],
	lineWidths: readonly number[] = [],
	/** Where among `pipelineWords` the walk begins, for one verse of several (`pairVersesWithPipeline`): the words after its last are the next verse's. */
	from?: number,
): Aligned[] | null {
	// ROW 108 A. A slot's word is its place in the FLATTENED lines, since `wordIndex` restarts at 0 on every
	// line. `lineWidths` is the word count of each line; a one-line text needs none.
	const starts = lineWidths.map((_, i) => lineWidths.slice(0, i).reduce((a, b) => a + b, 0));
	const ordinal = (o: { lineIndex: number; wordIndex: number }): number => (starts[o.lineIndex] ?? 0) + o.wordIndex;
	const firstSlot = new Map<number, number>();
	const lastSlot = new Map<number, number>();
	queue.forEach((s, i) => {
		const at = ordinal(s.origin);
		if (!firstSlot.has(at)) firstSlot.set(at, i);
		lastSlot.set(at, i);
	});
	const slotsOf = (index: number): number =>
		lastSlot.has(index) ? lastSlot.get(index)! - firstSlot.get(index)! + 1 : 0;

	const rows: Aligned[] = [];
	let cell = 0;
	let offset = 0;
	let j = from ?? 0;
	for (const w of words) {
		const taken = wordsSpelling(pipelineWords, j, w.clean);
		if (taken === 0) return null;
		const matched = taken === 1 ? [j] : [j, j + 1];
		j += taken;
		let owned = 0;
		for (const index of matched) owned += slotsOf(index);
		offset += w.cells.length - owned;
		const withSlots = matched.filter((index) => slotsOf(index) > 0);
		rows.push({
			word: w,
			pipelineWords: matched.map((index) => pipelineWords[index]),
			firstCell: cell,
			firstSlot: withSlots.length > 0 ? firstSlot.get(withSlots[0])! : -1,
			lastSlot: withSlots.length > 0 ? lastSlot.get(withSlots[withSlots.length - 1])! : -1,
			offset,
		});
		cell += w.cells.length;
	}
	// Pipeline words the walk never reached mean the two sides do not describe
	// the same text, whatever the prefix looked like.
	if (from === undefined && j !== pipelineWords.length) return null;
	return rows;
}

/** How many of a verse's words must agree for its place in the text to be found again. */
const FIND = 3;

/**
 * `pairWithPipeline`, and where the whole song will not align, each written-out verse by itself. One word that the pipeline divides otherwise than
 * the print stops the walk, and it must cost only its own verse its seats. A verse that does not align has no rows: its notes stay undecided.
 */
export function pairVersesWithPipeline(
	words: readonly ScoreWord[],
	pipelineWords: readonly WordStackData[],
	queue: readonly Slot[],
	lineWidths: readonly number[] = [],
): Aligned[] | null {
	const whole = pairWithPipeline(words, pipelineWords, queue, lineWidths);
	if (whole) return whole;
	const places = wordPlaces(words);
	const out: Aligned[] = [];
	let from = 0;
	let cell = 0;
	for (let i = 0; i < words.length; ) {
		let k = i;
		while (k < words.length && places[k] === places[i]) k++;
		if (i === 0 && k === words.length) return null;
		const verse = words.slice(i, k);
		for (let at = from; at < pipelineWords.length; at++) {
			if (!pairWithPipeline(verse.slice(0, FIND), pipelineWords, queue, lineWidths, at)) continue;
			const rows = pairWithPipeline(verse, pipelineWords, queue, lineWidths, at);
			if (!rows) continue;
			out.push(...rows.map((r) => ({ ...r, firstCell: r.firstCell + cell })));
			from = at + rows.reduce((n, r) => n + r.pipelineWords.length, 0);
			break;
		}
		cell += verse.reduce((n, w) => n + w.cells.length, 0);
		i = k;
	}
	return out.length > 0 ? out : null;
}

/** The rows of each verse, its cells-against-slots count begun again at zero. */
function rowsByVerse(rows: readonly Aligned[]): Aligned[][] {
	const places = wordPlaces(rows.map((r) => r.word));
	const out: Aligned[][] = [];
	rows.forEach((r, i) => {
		if (i === 0 || places[i] !== places[i - 1]) out.push([]);
		out[out.length - 1].push(r);
	});
	return out.map((verse) => {
		const first = verse[0];
		const base = first.offset - (first.word.cells.length - (first.firstSlot < 0 ? 0 : first.lastSlot - first.firstSlot + 1));
		return base === 0 ? verse : verse.map((r) => ({ ...r, offset: r.offset - base }));
	});
}

/**
 * The fold at word `k`, or null. All five must hold:
 *
 * 1. The file gave this word one cell, and that cell's Cyrillic has no vowel. A proclitic with a vowel on its own note (на, за) fails here.
 * 2. The pipeline marks the word `isVowellessClitic`, from the engine's own tables.
 * 3. The direction is the table's: `isProclitic` sends the clitic onto the next word's first slot, `isEnclitic` onto the previous word's last.
 * 4. The queue joined it there.
 * 5. The file and the queue agreed up to this word: the offset is zero before it and one after. A place already out of step for another reason is
 *    not this fault, and seating inside it would be a guess.
 */
function foldAt(
	rows: readonly Aligned[],
	k: number,
	queue: readonly Slot[],
	cells: readonly { eventId: string; text: string }[],
	/** Where this verse's cells, and its slots, end. */
	cellsEnd: number,
	slotsEnd: number,
): CliticFold | null {
	const row = rows[k];
	const w = row.word;
	if (w.cells.length !== 1) return null;
	if (VOWEL_LETTER.test(w.cells[0].text)) return null;
	// One pipeline word, or the file has already folded this cell and there is
	// nothing here to seat.
	if (row.pipelineWords.length !== 1) return null;
	const p = row.pipelineWords[0];
	if (!p?.isVowellessClitic) return null;

	const hostIndex = p.isProclitic ? k + 1 : p.isEnclitic ? k - 1 : -1;
	const host = rows[hostIndex];
	if (!host || host.firstSlot < 0) return null;

	const fusedSlotIndex = p.isProclitic ? host.firstSlot : host.lastSlot;
	const fused = queue[fusedSlotIndex];
	if (!fused) return null;
	const expected = p.isProclitic ? p.cleanWord + NBSP : NBSP + p.cleanWord;
	if (!fused.cyrillic.includes(expected)) return null;

	if ((rows[k - 1]?.offset ?? 0) !== 0) return null;
	if (row.offset !== 1) return null;

	// The run: while the file stays exactly one cell ahead of the queue, and no
	// further than the next fold's own clitic.
	let endCell = cellsEnd;
	for (let j = k + 1; j < rows.length; j++) {
		if (rows[j].offset !== 1) {
			// THE SCORE'S LAST WORD, ONE SYLLABLE SHORT. A file that spends a note
			// on the clitic runs out of notes one syllable before the poem does,
			// so its final word arrives a cell short of its slots and the offset
			// falls back to zero there. That is the same slide reaching its end,
			// not a re-alignment: the run stays open through the last note so the
			// last syllable lands on it.
			if (j === rows.length - 1 && rows[j].offset === 0) break;
			endCell = rows[j].firstCell;
			break;
		}
	}

	const seat: Array<{ eventId: string; slot: Slot; cyrillic: string }> = [];
	let t = 0;
	for (; row.firstCell + t < endCell && fusedSlotIndex + t < slotsEnd; t++) {
		const cell = cells[row.firstCell + t];
		const slot = queue[fusedSlotIndex + t];
		seat.push({
			eventId: cell.eventId,
			slot,
			// THE SOURCE CELL IS THE NEXT ONE, and that is the invariant the run
			// is defined by rather than an assumption: inside the run the file is
			// exactly one cell ahead of the queue, so the text now going onto
			// cell c is the text the file printed on cell c + 1.
			cyrillic: carryPunctuation(slot.cyrillic, cells[row.firstCell + t + 1]?.text),
		});
	}
	if (seat.length === 0) return null;

	// The tail of the run the queue could not reach. On this fixture that is the
	// last note of the piece: the engraving spent a note on «в» that the print
	// did not, so after the repair one note has no syllable left.
	const blanked: string[] = [];
	for (let u = t; row.firstCell + u < endCell; u++) {
		blanked.push(cells[row.firstCell + u].eventId);
	}

	return {
		cliticEventId: w.cells[0].eventId,
		cliticText: w.cells[0].text,
		hostText: host.word.cells[0]?.text ?? '',
		fusedText: fused.cyrillic,
		seat,
		blanked,
	};
}

/**
 * Trailing punctuation, which is neither a letter nor a combining mark. The
 * same character class `cleanForAlignment` strips, read from the other end.
 */
const TRAILING_PUNCTUATION = /[^\p{L}\p{M}]+$/u;

/**
 * The seated text, with the file's own punctuation where the word is the same: «я,» stays «я,» (Dann 2026-09-04). The queue's Cyrillic has had its
 * punctuation taken off.
 *
 * The mark travels only where the two texts are the same word without it. Where the engraver's division and Ilya's differ («про»/«гляд» against
 * «прог»/«ляд»), nothing is carried.
 */
export function carryPunctuation(slotText: string, fileText: string | undefined): string {
	if (!fileText) return slotText;
	const mark = TRAILING_PUNCTUATION.exec(fileText)?.[0];
	if (!mark) return slotText;
	if (fileText.slice(0, fileText.length - mark.length) !== slotText) return slotText;
	// A syntactic break that the score folded in (`diction-marks.ts`) is never in the Russian; its punctuation still is.
	return slotText + mark.replace(GLUED_MARK, '');
}

/**
 * Write one fold's seat over the pairing map.
 *
 * NOTHING IS MUTATED, matching `refreshPairings`' habit of always handing
 * back a new object. Nothing outside the run is touched, so the singer's own
 * placements before the clitic survive, and the notes the queue could not
 * reach keep no entry at all: undecided, never `empty` and never a melisma.
 */
export function applyCliticSeat(map: PairingMap, fold: CliticFold): PairingMap {
	const next: PairingMap = { ...map };
	for (const { eventId, slot, cyrillic } of fold.seat) {
		next[eventId] = pairingFromSlot(slot, cyrillic);
	}
	return next;
}

/**
 * Whether this fold is already seated in `map`.
 *
 * ONE PREDICATE, read by the ingest that seats, by the sentence that reports,
 * and by the blank channel. Two of them disagreeing would show as a statement
 * about a seat that is not there, or a note blanked under text that is.
 *
 * It tests the clitic's own note, because that is the note the seat exists to
 * change and the only one no other act writes the fused text onto.
 */
export function isCliticSeated(map: PairingMap, fold: CliticFold): boolean {
	const p = map[fold.cliticEventId];
	const seat = fold.seat[0]?.cyrillic;
	if (p?.kind !== 'syllable' || seat === undefined) return false;
	/* Trailing punctuation is not part of the test. A seat stored by an older version has none, and read as unseated, it would have the whole run
	   written again over the singer's own corrections. */
	/* Neither are case and ё. The fold is built from the ENGRAVED words, and a re-seat copies the POEM's: «В бьющемся» against the score's «в бью». Read
	   as unseated, that rewrote 60 notes of one song on a plain reload. */
	const form = (text: string) =>
		text.replace(TRAILING_PUNCTUATION, '').toLowerCase().replace(/\u0451/g, '\u0435');
	return form(p.cyrillic) === form(seat);
}

/**
 * Seat every fold in one score that the map does not already carry.
 *
 * `+page.svelte` calls it whenever a score arrives. It can run again on the same score, or on a song saved before Ilya did this: a fold that is
 * already seated is left alone.
 */
export function seatCliticFolds(
	parsed: ParsedScore,
	map: PairingMap,
	verseNumber = 1,
): PairingMap {
	let next = map;
	for (const fold of findCliticFolds(parsed, verseNumber)) {
		if (!isCliticSeated(next, fold)) next = applyCliticSeat(next, fold);
	}
	return next;
}

/**
 * The score's own words, read through the transcription pipeline: the words, the pipeline's lines, and the queue of slots.
 *
 * On a score that arrives with words the singer has usually transcribed nothing, so the queue made from their own text is empty. The syllables, the
 * cursor, and the count of placed syllables then use this one, which is the queue the seat's pairings name.
 *
 * Null where there is nothing honest to return: no lyrics, a pipeline failure, or more than one line from one joined string.
 */
export function readScoreText(
	parsed: ParsedScore,
	verseNumber = 1,
): { words: ScoreWord[]; lines: LineData[]; queue: Slot[] } | null {
	const words = collectScoreWords(parsed, verseNumber);
	if (words.length === 0) return null;
	let lines: LineData[];
	try {
		lines = processText(scoreWordsText(words));
	} catch {
		return null;
	}
	if (lines.length > 1) return null;
	return { words, lines, queue: buildSlotQueue(lines) };
}
