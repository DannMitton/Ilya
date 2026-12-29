/**
 * What TEXT shows. A song has two texts, Lyrics and Poem, and Lyrics may lend its place to the score's own words. TEXT shows the one there is,
 * Lyrics first, and offers both where they differ (Dann 2026-10-16).
 *
 * The score's words are shown and never stored: "Text in the system must yield a transcription if that text populates Markup" (Dann 2026-09-24).
 * They become the singer's own with the singer's first act on them (`TextEntry.claimScoreWords`).
 *
 * The syllables under the notes read Lyrics' own transcription, and `lentLines` where there is none.
 */
import type { Language } from '$lib/i18n';
import { notCyrillic } from '$lib/one-action';
import type { LineData } from '$lib/types';
import { fieldSpelling } from './field-spelling.svelte';
import { inputViews, type InputView } from './input-views.svelte';
import type { SongText } from './song-text';
import { sameWords } from './same-words';
import { inPoemSpelling, withSourceSpelling } from './source-spelling';
import { shownWitness, unsetPoemWords, witnessesDiffer, witnessLines } from './witness-lines';

export interface ShownTextPage {
	doc(): SongText;
	language(): Language;
	dictionaryReady(): boolean;
	/** The words with two readings arrive after the dictionary, and the words are then read again. */
	homographsReady(): boolean;
	/** The score's words as one text, or ''. */
	scoreText(): string;
	/** Lyrics, transcribed. */
	lines(): LineData[];
	/** Poem as it stood before the typing that has not paused yet. */
	settledPoem(): string | null;
}

export class ShownText {
	#page: ShownTextPage;

	constructor(page: ShownTextPage) {
		this.#page = page;
	}

	/**
	 * The score's words where Lyrics is empty, else ''. Where the placed syllables were set for the same words, they come in that text's lines:
	 * a placement and a word's marks name their word by its line, and would find nothing in the score's one line.
	 */
	readonly lent: string = $derived.by(() => {
		const { inputText, seatedText } = this.#page.doc();
		const words = inputText.trim() === '' ? this.#page.scoreText() : '';
		return words !== '' && sameWords(seatedText, words) ? seatedText : words;
	});
	/** What the Lyrics field shows. */
	readonly lyrics: string = $derived.by(() => this.lent || this.#page.doc().inputText);
	readonly hasLyrics: boolean = $derived.by(() => this.lyrics.trim() !== '');
	readonly hasPoem: boolean = $derived.by(() => this.#page.doc().publishedPoem.trim() !== '');
	/** Both are there and differ, so the singer can choose. */
	readonly differ: boolean = $derived.by(() => this.hasLyrics && this.hasPoem && witnessesDiffer(this.lyrics, this.#page.doc().publishedPoem));
	readonly which: InputView = $derived.by(() =>
		shownWitness(this.hasLyrics, this.hasPoem, this.differ, inputViews.witnessChoice[this.#page.doc().id] ?? 'lyrics'),
	);
	readonly text: string = $derived.by(() => (this.which === 'poem' ? this.#page.doc().publishedPoem : this.lyrics));
	/** The singer's marks on the shown text. */
	readonly marks = $derived.by(() => (this.which === 'poem' ? this.#page.doc().poemMarks : this.#page.doc().lyricsMarks));
	/** The singer's own meanings on the shown text. */
	readonly glosses = $derived.by(() => (this.which === 'poem' ? this.#page.doc().publishedGlosses : this.#page.doc().glossOverrides));

	/** The score's words, transcribed. */
	readonly lentLines: LineData[] = $derived.by(() => this.#transcribe(this.lent, this.#page.doc().lyricsMarks));
	readonly poemLines: LineData[] = $derived.by(() => (this.which === 'poem' ? this.#transcribe(this.#settledPoem(), this.#page.doc().poemMarks) : []));
	/**
	 * Whether the page prints Poem's own spelling (Dann 2026-12-29). Where Lyrics and Poem have the same words, the page prints Lyrics, with the
	 * marks the singer set there, and it stands for both: it takes Poem's letters while the singer is on Poem in INPUT.
	 */
	readonly original: boolean = $derived.by(() => {
		const { id } = this.#page.doc();
		return fieldSpelling.choseOriginal(id) && (this.which === 'poem' || (this.hasPoem && !this.differ && inputViews.witnessChoice[id] === 'poem'));
	});
	/** The text whose name the page carries. */
	readonly named: InputView = $derived.by(() => (this.original ? 'poem' : this.which));
	/** The shown text, transcribed. A text without a Cyrillic letter has no lines. */
	readonly lines: LineData[] = $derived.by(() => {
		if (notCyrillic(this.text)) return [];
		if (this.which === 'poem') return this.original ? withSourceSpelling(this.poemLines, this.#settledPoem()) : this.poemLines;
		const own = this.#page.lines();
		const lines = own.length > 0 ? own : this.lentLines;
		return this.original ? withSourceSpelling(lines, inPoemSpelling(this.lyrics, this.#settledPoem())) : lines;
	});
	/** The words of the shown Poem that the song does not set. They are printed in grey. */
	readonly muted: Set<string> = $derived.by(() =>
		this.which === 'poem' && this.hasLyrics ? unsetPoemWords(this.lyrics, this.#settledPoem(), this.poemLines) : new Set<string>(),
	);

	#settledPoem(): string {
		return this.#page.settledPoem() ?? this.#page.doc().publishedPoem;
	}

	#transcribe(text: string, marks: SongText['lyricsMarks']): LineData[] {
		void this.#page.homographsReady();
		return this.#page.dictionaryReady() ? witnessLines(text, this.#page.language(), marks) : [];
	}
}
