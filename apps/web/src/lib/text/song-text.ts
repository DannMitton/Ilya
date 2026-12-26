/** The parts of the open song that the words' own code reads and writes. The song document (`library/document.svelte.ts`) is one, and stores what is written. */
import type { GlossEdit } from './gloss-edit';
import type { WordMarks } from './word-marks.svelte';

export interface SongText {
	readonly id: string;
	/** Lyrics, the sung text. */
	inputText: string;
	/** The text that the placed syllables were set for. It outlives an emptied Lyrics. */
	readonly seatedText: string;
	/** Poem, the poet's text. */
	publishedPoem: string;
	/** The meanings the singer gave Lyrics' words, by the word's place, and the word each was written for. */
	glossOverrides: Map<string, GlossEdit>;
	glossAnchors: Map<string, string>;
	/** The same for Poem's words. */
	publishedGlosses: Map<string, GlossEdit>;
	publishedGlossAnchors: Map<string, string>;
	readonly lyricsMarks: WordMarks;
	readonly poemMarks: WordMarks;
	/** Lyrics' words as they stood when their marks were stored. */
	lyricsMarksGrid: string[][];
	/** The score's placements. Text asks only whether there are any. */
	readonly pairings: Readonly<Record<string, unknown>>;
	/** Both texts go, with everything that is written on their words. */
	clearWords(): void;
}
