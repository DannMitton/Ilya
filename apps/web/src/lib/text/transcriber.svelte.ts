/**
 * Lyrics, transcribed. Whenever the field holds text, its transcription exists (Dann 2026-09-07): a paste or a drop is transcribed at once,
 * typing after a short pause, and a text that is there before the dictionary as soon as the dictionary is. The verdict is
 * `transcribeVerdict` (`one-action.ts`); this holds the lines, the one timer, and what a new transcription carries over from the last.
 */
import type { Language } from '$lib/i18n';
import { poemWaitsForPause, QUIET_MS, transcribeVerdict, type TextArrival } from '$lib/one-action';
import { processText, wordGrid } from '$lib/pipeline';
import { diffWordGrid, emptyDiff, rekeyByWord } from '$lib/text-diff';
import type { LineData, ProcessTextOptions } from '$lib/types';
import { survivingGlosses } from './gloss-survival';
import type { SongText } from './song-text';

export interface TranscriberPage {
	doc(): SongText;
	language(): Language;
	dictionaryReady(): boolean;
	/** Where the music ends a phrase, or undefined with no score. */
	phraseEnds(): ProcessTextOptions['phraseEnds'];
	/** The chosen word is let go: a new text is about to replace the words. */
	starting(): void;
	/** New lines stand, so the chosen word is read afresh from them. */
	drawn(lines: LineData[]): void;
	/** The words are transcribed: bring the score's syllables after them. `first`: no text came before this one in the session of this song. */
	seat(first: boolean): void;
}

export class Transcriber {
	lines = $state<LineData[]>([]);
	/** What went wrong, for the drawer. */
	error = $state('');
	/** The text the lines were made from, or null where there are none. */
	text = $state<string | null>(null);
	/** While a Poem is typed: the poem as it stood when the keys began, which Text shows until the pause. Null: Text follows the live poem. */
	settledPoem = $state<string | null>(null);
	/**
	 * The words the lines were made from; empty where there was no text before. Not read off `lines`: those have the ё marks applied, and a
	 * mark would then look like a word that was replaced.
	 */
	#grid: string[][] = [];
	#timer: ReturnType<typeof setTimeout> | null = null;
	#waitsForDictionary = false;
	#page: TranscriberPage;

	constructor(page: TranscriberPage) {
		this.#page = page;
	}

	/** Makes the lines again, from the same text or a new one. */
	run(): void {
		this.error = '';
		const doc = this.#page.doc();
		const marks = doc.lyricsMarks;
		try {
			this.lines = processText(doc.inputText, {
				language: this.#page.language(),
				userStressOverrides: marks.stress.size > 0 ? marks.stress : undefined,
				yoToggles: marks.yo.size > 0 ? marks.yo : undefined,
				rhymeSetAside: marks.rhyme,
				phraseEnds: this.#page.phraseEnds(),
			});
			this.#page.drawn(this.lines);
		} catch (e: unknown) {
			this.error = e instanceof Error ? e.message : String(e);
			console.error('[Ilya] Transcription error:', e);
		}
	}

	/**
	 * A new text. The singer's marks and glosses follow their words, and they move before the lines are made: a mark under its old position
	 * would be applied to the wrong word on this very run. Then the score's syllables follow. A gloss whose word is gone goes last.
	 */
	#transcribe(): void {
		const doc = this.#page.doc();
		// Recorded first, so a text the pipeline cannot take is not tried again and again.
		this.text = doc.inputText;
		this.cancelPause();
		this.error = '';
		this.#page.starting();
		const first = this.#grid.length === 0;
		const grid = wordGrid(doc.inputText);
		const diff = first ? emptyDiff() : diffWordGrid(this.#grid, grid);
		this.#grid = grid;
		// The marks move from the words they were stored for, so the first transcription after a load moves them too.
		doc.lyricsMarks.carry(doc.lyricsMarksGrid.length ? diffWordGrid(doc.lyricsMarksGrid, grid) : emptyDiff());
		doc.lyricsMarksGrid = grid;
		if (!diff.unchanged) {
			doc.glossOverrides = rekeyByWord(doc.glossOverrides, diff);
			doc.glossAnchors = rekeyByWord(doc.glossAnchors, diff);
		}
		this.run();
		this.#page.seat(first);
		// A gloss remembers the word it was written for, which a comparison of two poems cannot see.
		const kept = survivingGlosses(doc.glossOverrides, doc.glossAnchors, this.lines);
		if (kept) [doc.glossOverrides, doc.glossAnchors] = kept;
	}

	/** The one place where a change of text is answered. */
	join(how: TextArrival): void {
		const verdict = transcribeVerdict({ poem: this.#page.doc().inputText, transcribedText: this.text, dictionaryReady: this.#page.dictionaryReady() }, how);
		if (verdict === 'now') return this.#transcribe();
		// Also where there is nothing to do: a field typed in and then cleared must not be transcribed when the pause ends.
		this.cancelPause();
		if (verdict === 'soon') this.#after(() => this.join('paste'));
		else if (verdict === 'wait') this.#waitsForDictionary = true;
	}

	/** Transcribes now where the text is not yet transcribed: for Cmd+Enter, and for a score that is about to be given its words. */
	flush(): void {
		this.cancelPause();
		this.join('paste');
	}

	/** The dictionary has loaded: a text that waited for it is transcribed. */
	dictionaryArrived(): void {
		if (!this.#waitsForDictionary) return;
		this.#waitsForDictionary = false;
		this.join('paste');
	}

	/** Whether a typing pause is being waited out. */
	get pausing(): boolean {
		return this.#timer !== null;
	}

	/** Ends a pause without waiting for it. Text then follows the live poem again. */
	cancelPause(): void {
		if (this.#timer === null) return;
		clearTimeout(this.#timer);
		this.#timer = null;
		this.settledPoem = null;
	}

	#after(act: () => void): void {
		this.#timer = setTimeout(() => {
			this.#timer = null;
			this.settledPoem = null;
			act();
		}, QUIET_MS);
	}

	/**
	 * Poem was edited. A typed key is held back from Text until the same pause Lyrics waits for, or Text would be built again on every key; anything
	 * that arrives whole shows at once. `before` is the poem as Text shows it.
	 */
	settle(how: TextArrival, before: string): void {
		if (!poemWaitsForPause(how)) {
			this.settledPoem = null;
			return;
		}
		this.cancelPause();
		this.settledPoem = before;
		this.#after(() => this.join('paste'));
	}

	/** The lines go, and with them all memory of the text: after a Clear, and between two songs, whose words must not be compared. */
	forget(): void {
		this.lines = [];
		this.error = '';
		this.text = null;
		this.#grid = [];
		this.#waitsForDictionary = false;
		this.cancelPause();
	}
}
