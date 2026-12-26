/**
 * What the chosen word's card changes: its stress, its ё, its meaning, its syllables, how its vowels are sung. Each edit goes to the marks of the
 * text that Text shows, Lyrics or Poem. The first one on words that the score lent makes them the singer's (`TextEntry.claimScoreWords`), and
 * the word is read afresh after that, since the words were made again.
 */
import type { Language } from '$lib/i18n';
import type { UserStressSource } from '$lib/stress-source';
import { wordKey } from '$lib/text-diff';
import type { LineData, SyllableOverride, WordStackData } from '$lib/types';
import { resetWord } from '$lib/word-reset';
import type { ChosenWord } from './chosen-word.svelte';
import { withGlossEditEverywhere } from './gloss-edit';
import { glossesForReading, glossesForTap, stressStep } from './reading-choice';
import type { SongText } from './song-text';
import type { WordMarks } from './word-marks.svelte';

type Glosses = [SongText['glossOverrides'], SongText['glossAnchors']];

export interface EditsPage {
	doc(): SongText;
	language(): Language;
	shown(): 'lyrics' | 'poem';
	/** The lines Text shows. */
	lines(): LineData[];
	reconstitution(): Parameters<WordMarks['toggleSpot']>[1];
	claimScoreWords(): void;
	/** An edit that changes the sound: the shown text is transcribed again. */
	soundChanged(): void;
}

export class WordEdits {
	#chosen: ChosenWord;
	#page: EditsPage;

	constructor(chosen: ChosenWord, page: EditsPage) {
		this.#chosen = chosen;
		this.#page = page;
	}

	get #marks(): WordMarks {
		const doc = this.#page.doc();
		return this.#page.shown() === 'poem' ? doc.poemMarks : doc.lyricsMarks;
	}

	get #glosses(): Glosses {
		const doc = this.#page.doc();
		return this.#page.shown() === 'poem' ? [doc.publishedGlosses, doc.publishedGlossAnchors] : [doc.glossOverrides, doc.glossAnchors];
	}

	#setGlosses(next: Glosses): void {
		const doc = this.#page.doc();
		if (this.#page.shown() === 'poem') [doc.publishedGlosses, doc.publishedGlossAnchors] = next;
		else [doc.glossOverrides, doc.glossAnchors] = next;
	}

	/** Runs an edit on the chosen word, once the words are the singer's own. */
	#edit(act: (word: WordStackData, key: string) => void): void {
		if (!this.#chosen.word) return;
		this.#page.claimScoreWords();
		if (this.#chosen.word) act(this.#chosen.word, this.#chosen.key!);
	}

	/** Sings the vowels as spoken, or restores them: only how the word is written out changes, so the words stay as they are. */
	toggleSpot = (): void => {
		if (this.#chosen.key) this.#marks.toggleSpot(this.#chosen.key, this.#page.reconstitution());
	};

	/** Sets the Stage reading of a -кий rhyme aside, or puts it back. */
	toggleRhyme = (): void =>
		this.#edit((_, key) => {
			this.#marks.toggleRhyme(key);
			this.#page.soundChanged();
		});

	/** Null: back to the dictionary's stress. A meaning that was chosen goes with its reading. */
	assignStress = (...[syllable, source]: [number, UserStressSource] | [null]): void =>
		this.#edit((word, key) => {
			this.#setGlosses(glossesForReading(...this.#glosses, key, word, syllable));
			if (syllable === null) this.#marks.revertStress(key);
			else this.#marks.assignStress(key, word, syllable, source);
			this.#page.soundChanged();
		});

	/** One of the dictionary's readings, or one of its meanings. */
	chooseReading = (index: number, meaning?: string, glossaryText?: string): void =>
		this.#edit((word, key) => {
			const step = stressStep(word, index, meaning !== undefined);
			this.#setGlosses(glossesForTap(...this.#glosses, key, word, index, this.#page.language(), meaning, glossaryText));
			if (step === 'none') return;
			if (step === 'revert') this.#marks.revertStress(key);
			else this.#marks.assignStress(key, word, word.allDictEntries![index].s!, 'user-dictionary');
			this.#page.soundChanged();
		});

	toggleYo = (charIndex: number, source: UserStressSource | null): void =>
		this.#edit((word, key) => {
			this.#marks.toggleYo(`${key}-${charIndex}`, source, /ё/i.test([...word.cleanWord][charIndex] ?? '') ? 'е' : 'ё');
			this.#page.soundChanged();
		});

	/** Null: back to Ilya's own division. */
	setSyllables = (line: number, word: number, division: SyllableOverride | null): void => this.#marks.setSyllable(wordKey(line, word), division);

	/** In the language shown, on every place where the word stands. */
	setGloss = (gloss: string | null): void =>
		this.#edit((word, key) => this.#setGlosses(withGlossEditEverywhere(...this.#glosses, this.#page.lines(), key, this.#page.language(), gloss, word.cleanWord)));

	/** Every edit of the chosen word goes. */
	reset = (): void => {
		const key = this.#chosen.key;
		if (!key) return;
		const marks = this.#marks;
		const [glosses, anchors] = this.#glosses;
		const { stress, yo, syllables, spot, rhyme } = marks;
		const left = resetWord(key, { stress, yo, syllables, spot, rhyme, glosses, anchors });
		if (left.stress) marks.stress = left.stress;
		if (left.yo) marks.yo = left.yo;
		if (left.syllables) marks.syllables = left.syllables;
		if (left.spot) marks.spot = left.spot;
		if (left.rhyme) marks.rhyme = left.rhyme;
		if (left.glosses && left.anchors) this.#setGlosses([left.glosses, left.anchors]);
		if (left.pipeline) this.#page.soundChanged();
	};
}
