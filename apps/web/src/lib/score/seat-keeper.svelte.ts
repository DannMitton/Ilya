/**
 * Which syllable stands under which note, kept true when the words change. The words are transcribed again on every edit
 * (`text/transcriber.svelte.ts`), and each syllable the singer placed, or the score came with, then follows its word.
 *
 * `doc.pairings` is the singer's own record. It is written here because an edit moved the word that a placement was about: the moved
 * placement is the same decision, said again.
 */
import { sameWords } from '$lib/text/same-words';
import type { SongDocument } from '$lib/library/document.svelte';
import type { LineData } from '$lib/types';
import { readScoreText, seatCliticFolds } from './clitic-seat';
import { shouldSeatFirstTranscription } from './first-seat';
import { applyHeal, healLog, planHeal } from './heal';
import type { IngestedScore } from './ingestion/ingest';
import { buildSlotQueue, refreshPairings, type PairingMap, type Slot } from './pairings';
import { reseatByDiff } from './reseat';
import { rekeySeatsToLines, seatScoreWords } from './score-seat';
import { scoreWordsText } from './score-words';
import { seatedTextDiff } from './seated-text';
import { mergeOnUploadObserving } from './slur-seat';
import { seatWaitingScore } from './waiting-seat';
import { wordLineText, wordScoreFor } from './word-line';

export interface SeatPage {
	doc(): SongDocument;
	score(): IngestedScore | null;
	/** Lyrics, transcribed. */
	lines(): LineData[];
	/** The text the lines were made from. */
	transcribedText(): string | null;
	/** The words' syllables in order: Lyrics', or the score's own where Lyrics is empty. */
	slots(): Slot[];
	/** The notes that may begin a syllable. */
	notes(): string[];
	/** The score's words as one text. */
	scoreText(): string;
	/** The seats are up to date with the words: a poem that waited to be joined to them can try again. */
	seated(): void;
	/** Lyrics that hold the score's words may take the poem's lines. */
	layInPoemLines(): void;
}

export const cameWithoutLyrics = (score: IngestedScore): boolean => score.result.warnings.some((w) => w.code === 'no-lyrics-found');

export class SeatKeeper {
	/** How many placements the last score had no note for. They are kept, and the singer is told. */
	orphaned = $state(0);
	/** The score that has just arrived lost them, and the singer has not closed that notice. */
	newlyLost = $state(false);
	/**
	 * A score whose words filled Lyrics before the dictionary had loaded. Its syllables wait for that transcription, and are set only if the
	 * same score is still open and Lyrics still holds its words.
	 */
	#waiting: IngestedScore | null = null;
	#page: SeatPage;

	constructor(page: SeatPage) {
		this.#page = page;
	}

	/** The score as one line of words, every written-out verse of it. */
	#wordsOf(score: IngestedScore) {
		const doc = this.#page.doc();
		return wordScoreFor(score.result.score, doc.inputText, doc.pairings);
	}

	/** Whether Lyrics holds the score's own words, so each syllable has the note it was printed under. */
	get holdsScoreWords(): boolean {
		const words = this.#page.scoreText();
		return words !== '' && sameWords(this.#page.doc().inputText, words);
	}

	/** The words were transcribed. `first`: no text came before this one in the session of this song. */
	follow(first: boolean): void {
		const doc = this.#page.doc();
		/* Compared with the text the syllables were set for, which is stored, and not with the last text of this session: placements outlive a
		   Clear, a reload, and another song. */
		const change = seatedTextDiff(doc.seatedText, doc.inputText);
		const followed = change.diff.unchanged || this.#reseat(change);
		if (first) this.#heal();
		// Where the syllables could not follow, the older text stands, and the next transcription with the score open compares with it.
		if (followed) doc.seatedText = doc.inputText;
		this.#page.seated();
		this.#seatWaiting();
		this.#seatFirst();
	}

	/** Whether the syllables now describe the new text. Without a score there is no note to set one on, so that is so only where there are none. */
	#reseat({ diff, before }: ReturnType<typeof seatedTextDiff>): boolean {
		const doc = this.#page.doc();
		if (!this.#page.score()) return !Object.values(doc.pairings).some((p) => p.kind === 'syllable');
		doc.pairings = reseatByDiff(doc.pairings, this.#page.notes(), this.#page.slots(), diff, before).map;
		return true;
	}

	/** Mends placements that lost their word before the text they were set for was stored. One that cannot be mended for certain stays as it is. */
	#heal(): void {
		const doc = this.#page.doc();
		const notes = this.#page.notes();
		if (!this.#page.score() || notes.length === 0) return;
		const plan = planHeal(doc.pairings, this.#page.lines(), notes);
		const { map, wrote } = applyHeal(doc.pairings, plan, this.#page.lines());
		if (wrote.length === 0) return;
		doc.pairings = map;
		for (const line of healLog(doc.id, plan, wrote)) console.info(line);
	}

	#seatWaiting(): void {
		const waiting = this.#waiting;
		this.#waiting = null;
		if (!waiting || waiting !== this.#page.score() || this.#page.lines().length === 0) return;
		const doc = this.#page.doc();
		const words = this.#wordsOf(waiting);
		if (!sameWords(doc.inputText, wordLineText(words))) return;
		// Empty notes only: the singer can have placed syllables by hand while the dictionary loaded.
		doc.pairings = seatWaitingScore(words, doc.pairings, this.#page.lines());
		queueMicrotask(() => this.#page.layInPoemLines()); // after this transcription ends, never inside it
	}

	/** Words that arrive after their score, onto notes that carry no syllable yet. */
	#seatFirst(): void {
		const doc = this.#page.doc();
		const score = this.#page.score();
		if (!score || !shouldSeatFirstTranscription(doc.pairings, true)) return;
		if (this.holdsScoreWords) this.seatScoreWords(score);
		else {
			const words = this.#wordsOf(score);
			const merged = mergeOnUploadObserving(doc.pairings, words.vocalLine, buildSlotQueue(this.#page.lines()), cameWithoutLyrics(score));
			doc.pairings = seatCliticFolds(words, merged.map);
		}
		this.orphaned = 0;
	}

	/** Sets the score's own words under the notes they were printed under. */
	seatScoreWords(score: IngestedScore): void {
		const doc = this.#page.doc();
		const words = this.#wordsOf(score);
		doc.pairings = rekeySeatsToLines(seatCliticFolds(words, seatScoreWords(words, doc.pairings, this.#page.lines()).map), this.#page.lines()).map;
	}

	/**
	 * Lyrics that stayed when a cleaner copy of the song replaced its score. The two can differ by a misread word or a broken one, so the score's own
	 * words are set first, and Lyrics then follows from them as an edit of them would.
	 */
	seatKeptWords(score: IngestedScore): void {
		const doc = this.#page.doc();
		if (this.holdsScoreWords) return this.seatScoreWords(score);
		const words = this.#wordsOf(score);
		const own = this.#page.lines().length > 0 ? readScoreText(words) : null;
		if (!own) return;
		doc.pairings = seatCliticFolds(words, seatScoreWords(words, doc.pairings, own.lines).map);
		doc.seatedText = scoreWordsText(own.words);
		if (this.#reseat(seatedTextDiff(doc.seatedText, doc.inputText))) doc.seatedText = doc.inputText;
	}

	/** The same for the notes that are still open, as a new map, or null where no word reaches one. */
	openNotesFromScore(): PairingMap | null {
		const score = this.#page.score();
		if (!score) return null;
		const words = this.#wordsOf(score);
		const seated = seatScoreWords(words, this.#page.doc().pairings, this.#page.lines());
		return seated.seated > 0 ? rekeySeatsToLines(seatCliticFolds(words, seated.map), this.#page.lines()).map : null;
	}

	/** Sets the score's words now where they are transcribed, else when they are. */
	seatWhenTranscribed(score: IngestedScore, text: string): void {
		if (this.#page.transcribedText() === text && this.#page.lines().length > 0) {
			this.seatScoreWords(score);
			this.#page.layInPoemLines();
		} else this.#waiting = score;
	}

	/** The placements now stand for the text just transcribed. */
	describesCurrentText(): void {
		const doc = this.#page.doc();
		doc.seatedText = this.#page.transcribedText() ?? doc.inputText;
	}

	/** A word that the music divides anew keeps its placements, and their letters are read again. */
	refresh(): void {
		const doc = this.#page.doc();
		const fresh = refreshPairings(doc.pairings, buildSlotQueue(this.#page.lines()));
		if (Object.keys(fresh).some((id) => fresh[id] !== doc.pairings[id])) doc.pairings = fresh;
	}
}
