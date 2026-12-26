/**
 * What goes into INPUT's two fields, and how. Lyrics is the sung text, which is transcribed and set under the notes. Poem is the poet's text,
 * which sets nothing (Dann 2026-10-16). Each can take its text from the other, from the score, or from a page that was read.
 */
import { tOrEnglish, type Language } from '$lib/i18n';
import type { TextArrival } from '$lib/one-action';
import type { Questions } from '$lib/questions.svelte';
import { arriveLate, nextDrop } from '$lib/score/late-arrival';
import { broughtText } from './brought-text.svelte';
import type { ChosenWord } from './chosen-word.svelte';
import { inputViews } from './input-views.svelte';
import { poemOffer } from './poem-offer.svelte';
import { routePoemPage } from './poem-page';
import { poemQuestion } from './poem-question.svelte';
import { lyricsInPoemLines } from './relining';
import type { SongText } from './song-text';
import type { Transcriber } from './transcriber.svelte';
import { carryPoemEdit, lyricsTakesPoem } from './witness-lines';

export interface EntryPage {
	doc(): SongText;
	language(): Language;
	/** The score's words, shown while Lyrics is empty; '' where Lyrics holds text or the score has no words. */
	derivedPoem(): string;
	/** The score's words as one text. */
	scoreText(): string;
	/** Whether the open song's score came with no words. */
	wordlessScore(): boolean;
	/** Whether another song is being opened at this moment. */
	switching(): boolean;
	/** Gives a song without a name one, from what it now holds. */
	nameSong(): void;
}

export class TextEntry {
	/** The text Ilya last wrote into Lyrics in the poem's lines: while Lyrics still holds it, its line breaks are Ilya's to change. */
	lastLaid = '';
	#transcriber: Transcriber;
	#chosen: ChosenWord;
	#questions: Questions;
	#page: EntryPage;

	constructor(transcriber: Transcriber, chosen: ChosenWord, questions: Questions, page: EntryPage) {
		this.#transcriber = transcriber;
		this.#chosen = chosen;
		this.#questions = questions;
		this.#page = page;
	}

	/** Lyrics, written by anything but the singer's own keys: a text that arrives whole is transcribed at once. It never offers a poem. */
	setLyrics = (text: string, how: TextArrival = 'paste'): void => {
		this.#page.doc().inputText = text;
		this.#page.nameSong();
		this.#transcriber.join(how);
	};

	/**
	 * The singer's first act on words that the score lent makes them the singer's own: they are written into Lyrics as an upload writes them, and
	 * the transcription sets them under the notes. A song that stores any placement is left as it is (2026-09-24): its syllables were set for
	 * another text, and writing this one would move them. A stress or a gloss then applies to the lent words.
	 *
	 * The transcription replaces every word, so the chosen one is found again at its place: it is one text under one set of options.
	 */
	claimScoreWords(): void {
		const words = this.#page.derivedPoem();
		if (words === '' || Object.keys(this.#page.doc().pairings).length > 0) return;
		const at = this.#chosen.word;
		this.setLyrics(words);
		if (at) this.#chosen.word = this.#transcriber.lines[at.lineIndex]?.words?.[at.wordIndex] ?? null;
	}

	/** Lyrics, edited by the singer. A paste into an empty field may be a poem the library knows. */
	typeLyrics = (text: string, how: TextArrival): void => {
		const wasEmpty = this.#page.doc().inputText.trim() === '';
		this.claimScoreWords();
		this.setLyrics(text, how);
		if (wasEmpty && how === 'paste') void poemOffer.offer(text);
	};

	/** Lyrics that hold the score's words in Ilya's own line breaks take the poem's lines. */
	layInPoemLines(how: TextArrival, previousPoem = ''): void {
		const doc = this.#page.doc();
		const laid = lyricsInPoemLines(doc.inputText, doc.publishedPoem, previousPoem, this.#page.scoreText(), this.lastLaid);
		if (laid === null) return;
		this.lastLaid = laid;
		this.setLyrics(laid, how);
	}

	/** Poem, edited or replaced. A poem that arrives whole beside a score without words, with Lyrics empty, is sung: Lyrics takes it too. */
	editPoem = (text: string, how: TextArrival = 'paste'): void => {
		const doc = this.#page.doc();
		const before = doc.publishedPoem;
		const shown = this.#transcriber.settledPoem ?? before;
		const carried = carryPoemEdit(before, text, doc.poemMarks, doc.publishedGlosses, doc.publishedGlossAnchors);
		if (carried) [doc.publishedGlosses, doc.publishedGlossAnchors] = [carried.glosses, carried.anchors];
		doc.publishedPoem = text;
		poemOffer.onPoemEdit(before, text, how);
		if (lyricsTakesPoem(how === 'paste' && this.#page.wordlessScore(), doc.inputText, text, Object.keys(doc.pairings).length)) this.setLyrics(text);
		else {
			this.#page.nameSong();
			this.layInPoemLines(how, before);
			// A key in Poem starts the pause for Lyrics afresh.
			if (this.#transcriber.pausing) this.#transcriber.join(how);
		}
		// Last, so that Lyrics' own pause cannot cancel Poem's.
		this.#transcriber.settle(how, shown);
	};

	/** Poem, changed by the singer in the field. A poem of another song is asked about. */
	typePoem = (text: string, how: TextArrival): void => poemQuestion.watch(how, () => this.editPoem(text, how));

	/** The words of a song that another one replaces: Lyrics, Poem, and all that was written on them. */
	clearWords(): void {
		poemOffer.leaveSong();
		broughtText.leaveSong(this.#page.doc().id);
		this.#page.doc().clearWords();
		this.#transcriber.forget();
		this.#chosen.word = null;
		this.lastLaid = '';
	}

	clearPoem = (): void => {
		this.#page.doc().publishedPoem = '';
		poemOffer.onClear();
	};

	/**
	 * A page read as a poem goes to Poem, whichever field shows, and asks first where Poem holds text. `from`: the singer added the page, or it
	 * was printed with the score, whose own it then is.
	 */
	poemPage = (text: string, where: 'poem' | 'both' = 'poem', from: 'singer' | 'score' = 'singer'): void => {
		const doc = this.#page.doc();
		if (this.#page.switching()) return void arriveLate(doc.id, { kind: 'poem', text }, nextDrop(), true);
		const say = (key: string) => tOrEnglish(key, this.#page.language());
		routePoemPage(
			text,
			{
				held: poemOffer.heldForGuard(doc.publishedPoem),
				put: (poem) => {
					const put = () => {
						poemOffer.onReplace();
						this.editPoem(broughtText.arrive(doc.id, 'poem', '', poem));
					};
					if (from === 'singer') poemQuestion.watch('paste', put);
					else put();
				},
				land: (view) => inputViews.land(view),
				ask: (replace) =>
					void this.#questions.ask(say('intake.poemReplace.title'), say('intake.poemReplace.body'), [
						{ label: say('intake.poemReplace.replace'), destructive: true, run: replace },
						{ label: say('intake.poemReplace.keep') },
					]),
			},
			where,
		);
	};
}
