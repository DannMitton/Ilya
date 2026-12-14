/**
 * A HOMOGRAPH READ FROM THE WORD BEFORE IT. Lane 155 (2026-12-14): Dann ruled
 * that where poems mean a homograph's reading with another stress, that reading
 * is the default (го́ре, grief). Where the word before it rules that reading out
 * by grammar, the other reading is printed instead, with its stress, IPA, and
 * gloss together.
 *
 * The one rule today: горе after по, к, or ко is горе́, the dative of гора́
 * (hill, mountain). The dative of го́ре (grief) is горю, so «по горе» can only
 * mean the hill. «на горе» is left alone: «на го́ре» (to one's sorrow) is real.
 * The library line that exposed it: «Вот время: по горе теперь идёт она».
 *
 * Runs after the singer's overrides (step 1.5 of `processText`) and touches only
 * a word whose stress still comes from the dictionary, so it never undoes a
 * singer's mark. The reading it sets is the page's default, so the original
 * stress moves with it, and a reset returns here. The dictionary is reached
 * through `lookup`, because `pipeline.ts` is the one file that imports the engine.
 */

/** What this reads and writes of a pipeline word. */
export interface ContextReadingWord {
	cleanWord: string;
	stress: number;
	stressSource: string;
	originalStress: number;
	originalStressSource: string;
	gloss: unknown;
	pos: string;
	lemma: string;
}

type Entry = { s?: number; stress?: number; l?: string; lemma?: string; p?: string; pos?: string; g?: unknown; gloss?: unknown };
export type HomographLookup = (word: string) => { allEntries?: Entry[] } | null;

/** word -> the words before it that select a reading, and that reading (its stress and lemma). */
export const CONTEXT_READINGS: Record<string, { after: string[]; s: number; l: string }> = {
	горе: { after: ['по', 'к', 'ко'], s: 1, l: 'гора' },
};

/** Applies the rules to one line, in place. */
export function applyContextReadings(line: ContextReadingWord[], lookup: HomographLookup): void {
	line.forEach((word, i) => {
		const rule = CONTEXT_READINGS[word.cleanWord.toLowerCase()];
		const prev = line[i - 1];
		if (!rule || !prev || !rule.after.includes(prev.cleanWord.toLowerCase())) return;
		if (word.stressSource !== 'dictionary') return;
		const entry = lookup(word.cleanWord)?.allEntries?.find((e) => (e.s ?? e.stress) === rule.s && (e.l ?? e.lemma) === rule.l);
		if (!entry) return;
		word.stress = rule.s;
		word.originalStress = rule.s;
		word.originalStressSource = word.stressSource;
		word.gloss = entry.g ?? entry.gloss;
		word.pos = entry.p ?? entry.pos ?? word.pos;
		word.lemma = entry.l ?? entry.lemma ?? word.lemma;
	});
}
