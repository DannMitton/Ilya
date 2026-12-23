/**
 * CHOOSING A READING OR A MEANING IN THE WORD CARD (lane 181, 2026-12-22; meanings, lane 183).
 *
 * The page prints the first reading that carries the word's stress, so a reading behind it (вина́, guilt, behind вина́,
 * of wine) could be seen in the word card and not chosen. Choosing it writes its gloss, in English and in French, as the
 * song's own gloss edit on that one word (`gloss-edit.ts`): no new stored field, and Reset, reload, and the survival
 * guard treat it as they treat any edit. A meaning (`card-meanings.ts`) is written the same way, in the language shown.
 */
import { formatGlossWithSource } from '@ilya/dictionary';
import type { DictionaryEntry } from '@ilya/dictionary';
import { cardReading, dictionaryGloss, type CardWord } from './card-meanings';
import { withGlossEdit, type GlossEdit } from './gloss-edit';

const LANGUAGES = ['en', 'fr'] as const;
type Lang = (typeof LANGUAGES)[number];
type Glosses = [Map<string, GlossEdit>, Map<string, string>];

export interface ReadingWord extends CardWord {
	stressSource?: string;
	originalStressIndex?: number;
	isProclitic?: boolean;
	isEnclitic?: boolean;
}

/** The gloss the page prints for one reading, as `pipeline.ts` prints the reading a singer chose. */
export function readingGloss(entry: DictionaryEntry, word: string, language: Lang): string {
	return formatGlossWithSource(entry.g ?? entry.gloss, entry.p, entry.l, word, language, false).text;
}

/**
 * The reading in force: of those with the word's stress, the one the song's edit names in the most languages, else the
 * first. −1 where none has the stress. An empty edit alone ("no gloss here") names nothing.
 */
export function chosenReading(word: ReadingWord, edit: GlossEdit | undefined): number {
	const entries = word.allDictEntries ?? [];
	let best = entries.findIndex((e) => e.s === word.stressIndex);
	if (best < 0 || !LANGUAGES.some((l) => edit?.[l])) return best;
	let most = 0;
	entries.forEach((entry, i) => {
		if (entry.s !== word.stressIndex) return;
		const named = LANGUAGES.filter((l) => edit![l] !== undefined && (readingGloss(entry, word.cleanWord, l) === edit![l] || cardReading(word, entry, l).parts.some((p) => p.print === edit![l])));
		if (named.length > most && named.some((l) => edit![l])) [best, most] = [i, named.length];
	});
	return best;
}

/**
 * What a tap does to the word's stress. A reading on the same stress leaves it alone, so the page gains no mark. The
 * dictionary's own stress comes back as itself, not as the singer's choice. A meaning never moves a clitic's stress.
 */
export function stressStep(word: ReadingWord, index: number, meaning: boolean): 'none' | 'revert' | 'assign' {
	const entries = word.allDictEntries ?? [];
	const s = entries[index]?.s;
	const clitic = word.isProclitic || word.isEnclitic;
	if (entries.length < 2 || typeof s !== 'number' || s < 0 || s === word.stressIndex || (clitic && meaning)) return 'none';
	return word.stressSource?.startsWith('user-') && s === word.originalStressIndex ? 'revert' : 'assign';
}

/**
 * The song's gloss maps after the word at `key` takes stress `stress` (null: back to the dictionary's own), with `reading` where she tapped one.
 * An edit that is one of the dictionary's own glosses for the word came from an earlier choice, so it goes; a gloss she typed stays,
 * unless she now taps a reading that needs its own.
 */
export function glossesForReading(
	edits: ReadonlyMap<string, GlossEdit>,
	anchors: ReadonlyMap<string, string>,
	key: string,
	word: ReadingWord,
	stress: number | null,
	reading?: DictionaryEntry,
): Glosses {
	let next: Glosses = [new Map(edits), new Map(anchors)];
	const entries = word.allDictEntries ?? [];
	if (entries.length < 2) return next;
	const first = entries.find((e) => e.s === stress);
	const gloss = (e: DictionaryEntry, l: Lang) => readingGloss(e, word.cleanWord, l);
	const own = reading && first && reading !== first && LANGUAGES.some((l) => gloss(reading, l) !== gloss(first, l));
	for (const l of LANGUAGES) {
		const edit = edits.get(key)?.[l];
		if (own) next = withGlossEdit(next[0], next[1], key, l, gloss(reading, l), word.cleanWord);
		else if (edit !== undefined && (entries.some((e) => gloss(e, l) === edit) || dictionaryGloss(word, edit, l))) next = withGlossEdit(next[0], next[1], key, l, null, word.cleanWord);
	}
	return next;
}

/**
 * The song's gloss maps after she taps reading `index`, or one `meaning` of it (the text the page is to print) in
 * `language`. The meaning the page opens on takes her edit away, except where her glossary would then print instead.
 */
export function glossesForTap(
	edits: ReadonlyMap<string, GlossEdit>,
	anchors: ReadonlyMap<string, string>,
	key: string,
	word: ReadingWord,
	index: number,
	language: Lang,
	meaning?: string,
	glossaryText?: string,
): Glosses {
	const entries = word.allDictEntries ?? [];
	const entry = entries[index];
	if (!entry) return [new Map(edits), new Map(anchors)];
	const step = stressStep(word, index, meaning !== undefined);
	const chosen = step === 'none' && (entries.length < 2 || chosenReading(word, edits.get(key)) === index);
	const moved = word.isProclitic || word.isEnclitic ? word.stressIndex : (entry.s ?? word.stressIndex);
	// The other language's choice stands when the reading does not change.
	const next: Glosses = chosen && meaning !== undefined ? [new Map(edits), new Map(anchors)] : glossesForReading(edits, anchors, key, word, moved, entry);
	if (meaning === undefined) return next;
	// What the page prints here with no edit: the word's own gloss, or, on a new stress, that of its first reading.
	const first = entries.find((e) => e.s === moved) ?? entry;
	const page = step === 'none' ? { text: word.gloss ?? '', machine: word.glossMachine === true } : formatGlossWithSource(first.g ?? first.gloss, first.p, first.l, word.cleanWord, language, step === 'revert');
	const fills = !!glossaryText && (!page.text || page.machine);
	return withGlossEdit(next[0], next[1], key, language, meaning === page.text && !fills ? null : meaning, word.cleanWord);
}
