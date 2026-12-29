/**
 * THE WORD BEING SUNG ON A NOTE, which a finding names where *Ilya* names no beat (`beat-place.ts`; Dann 2026-12-29 03:00
 * UTC: "name the word being sung in the others"). In a word of several syllables the place carries the note's own syllable
 * too, because "the vowel" and "[b] starts a high note" speak of that syllable and not of the word (Fable, 2026-12-29).
 *
 * The words are those of `analysis/sung-line.ts`, so a word reads here as the consonant-cluster note prints it, and the
 * syllables are those MELODY prints. A note with no syllable of its own carries the one before it, as a melisma does. After
 * a rest, or where that syllable is printed in an earlier bar, it has no place, and the finding names its bar alone.
 */
import type { ParsedScore } from '@ilya/score-parser';
import type { LineSyllable } from '$lib/analysis/sung-line';
import type { SyllableOf } from '$lib/analysis/sung-syllables';

/** A text, and which of its likes it is, from 1; absent where there is only one. */
export interface Named {
	text: string;
	nth?: number;
}

export interface WordPlace {
	/** The word as the score or the poem spells it, with no punctuation round it, among the words of its bar. */
	word: Named;
	/** The note's syllable, among those of its word; absent where the word has one. */
	syllable?: Named;
	/** The syllable starts on this note; false on the later notes of a melisma. */
	starts: boolean;
}

export type WordOf = (eventId: string) => WordPlace | null;

type Word = LineSyllable['word'];
interface Syllable {
	id: string;
	word: Word;
	text: string;
	measureIndex: number;
}

const EDGES = /^[^\p{L}]+|[^\p{L}\p{M}]+$/gu;
const like = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function named<T>(one: T, all: readonly T[], textOf: (t: T) => string): Named {
	const same = all.filter((x) => like(textOf(x), textOf(one)));
	return { text: textOf(one), ...(same.length > 1 ? { nth: same.indexOf(one) + 1 } : {}) };
}

/** `score` is the order sung (`SungReading.analysisScore`), and `line` its syllables. */
export function wordPlacer(score: ParsedScore | null, line: readonly LineSyllable[], syllableOf: SyllableOf): WordOf {
	if (!score) return () => null;
	const words = new Map(line.map((s) => [s.eventId, s.word]));
	const on = new Map<string, { syllable: Syllable; measureIndex: number }>();
	const syllables: Syllable[] = [];
	let now: Syllable | null = null;
	for (const e of score.vocalLine) {
		if (on.has(e.id)) continue; // a repeated bar comes again with its ids
		const word = words.get(e.id);
		if (e.type === 'rest') now = null;
		else if (word) {
			now = { id: e.id, word, text: (syllableOf(e.id)?.cyrillic ?? '').replace(EDGES, ''), measureIndex: e.measureIndex };
			syllables.push(now);
		}
		if (now) on.set(e.id, { syllable: now, measureIndex: e.measureIndex });
	}
	return (eventId) => {
		const note = on.get(eventId);
		if (!note || !note.syllable.word.text || note.measureIndex !== note.syllable.measureIndex) return null;
		const { syllable } = note;
		const inWord = syllables.filter((s) => s.word === syllable.word);
		if (inWord.length > 1 && !syllable.text) return null;
		const inBar = [...new Set(syllables.filter((s) => s.measureIndex === note.measureIndex).map((s) => s.word))];
		return {
			word: named(syllable.word, inBar, (w) => w.text),
			...(inWord.length > 1 ? { syllable: named(syllable, inWord, (s) => s.text) } : {}),
			starts: syllable.id === eventId,
		};
	};
}
