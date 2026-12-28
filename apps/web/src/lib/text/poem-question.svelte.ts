/**
 * A POEM THAT DOES NOT BELONG TO THE SCORE (Dann 2026-12-26, row 57: "Ask"). The singer pastes a poem, or adds one from a file, in a song whose
 * score sets other words. Few of the words match, so one question stands above the field (`PoemQuestionCard.svelte`):
 *
 * - New song moves the poem into a song of its own, and leaves this one as it was before the poem came;
 * - Keep this poem leaves it here, and this poem is not asked about again.
 *
 * WHAT IS NEVER ASKED ABOUT: a poem the library filled or the scan itself held, one typed key by key, one that is a new version of the poem that
 * stood there, one that matches the singer's own Lyrics, and any poem where the score has no words or too few to tell (`compareSongs`). Nor does
 * Ilya ask where a second song could not be kept.
 *
 * The page a poem was copied from can name its people, and PIECE takes them (`brought-text.svelte.ts`). They go with the poem. That module's own card
 * waits behind the question, which is about where the poem belongs at all.
 *
 * While the question waits, the poem joins nothing in Lyrics (`poem-join-lend.ts`). It waits for the song it was asked in, and for this session.
 */
import { arrivals } from '$lib/arrival-close.svelte';
import type { TextArrival } from '$lib/one-action';
import { broughtText } from './brought-text.svelte';
import { inputViews } from './input-views.svelte';
import { poemJoin } from './poem-join.svelte';
import { foldLetters } from './poem-match';
import type { FieldValues } from './poem-metadata';
import type { PoemSource } from './poem-source';
import { compareSongs } from './same-song';
import type { SongText } from './song-text';
import type { WordMarks } from './word-marks.svelte';

export interface QuestionDoc extends SongText {
	readonly readOnly: boolean;
	poemSource: PoemSource | null;
	name: string;
	namedBy: unknown;
}

export interface QuestionPage {
	doc(): QuestionDoc;
	/** The score's words as one text; '' where there is no score or it has none. */
	scoreText(): string;
	/** Whether this browser keeps more than one song. */
	keepsMore(): boolean;
	/** Puts text in Poem as a paste does. */
	put(text: string): void;
	setLyrics(text: string): void;
	/** The text whose line breaks in Lyrics are Ilya's (`TextEntry.lastLaid`). */
	laid: { get(): string; set(value: string): void };
	/** Starts a song and opens it. Where it cannot, the open song stays. */
	startSong(): Promise<void>;
}

/** Poem, and all that is written on its words. */
interface HeldPoem {
	text: string;
	glosses: SongText['publishedGlosses'];
	anchors: SongText['publishedGlossAnchors'];
	marks: ReturnType<WordMarks['maps']>;
	source: PoemSource | null;
}

/** What else a poem's arrival can change. */
interface Around {
	lyrics: string;
	laid: string;
	name: string;
	namedBy: unknown;
}

interface Waiting {
	/** The poem in question. An edit to it goes along; anything else that takes its place ends the question. */
	poem: string;
	before: HeldPoem & Around;
	after: Around;
	/** What PIECE took from the page the poem was copied from. */
	named: FieldValues;
}

export class PoemQuestion {
	#page: QuestionPage | null = null;
	/** By song, so a question left behind is there again when the singer comes back. */
	#waiting = $state.raw<Readonly<Record<string, Waiting>>>({});
	/** The poems the singer kept, by song. */
	#kept = new Set<string>();

	attach(page: QuestionPage): void {
		this.#page = page;
	}

	get open(): boolean {
		return this.#current() !== null;
	}

	#current(): Waiting | null {
		const doc = this.#page?.doc();
		const waiting = doc && this.#waiting[doc.id];
		return waiting && waiting.poem === doc.publishedPoem && this.#page!.scoreText() !== '' ? waiting : null;
	}

	#wait(id: string, waiting: Waiting | null): void {
		const { [id]: _, ...others } = this.#waiting;
		this.#waiting = waiting ? { ...others, [id]: waiting } : others;
	}

	/** Runs `add`, the singer's own change to Poem, and asks where it brought another song's poem. */
	watch(how: TextArrival, add: () => void): void {
		const page = this.#page;
		if (!page) return add();
		const open = this.#current();
		// Where one is waiting already, the song as it was is the one before that.
		const now = this.#around(page);
		const before = open?.before ?? { ...this.#take(page.doc()), ...now };
		add();
		const doc = page.doc();
		const asks = how === 'typing' ? open !== null && doc.publishedPoem.trim() !== '' : this.#isForeign(before.text);
		if (!asks) return this.#wait(doc.id, null);
		const next = this.#around(page);
		// Lyrics or a name that the singer changed while the question waited are theirs, and are not put back.
		const after = open ? { ...next, lyrics: now.lyrics === open.after.lyrics ? next.lyrics : open.after.lyrics, name: now.name === open.after.name ? next.name : open.after.name } : next;
		const brought = broughtText.brought(doc.id, 'poem', doc.publishedPoem) ? broughtText.people(doc.id) : null;
		this.#wait(doc.id, { poem: doc.publishedPoem, before, after, named: { ...open?.named, ...brought?.put } });
	}

	#isForeign(previous: string): boolean {
		const page = this.#page!;
		const doc = page.doc();
		const poem = doc.publishedPoem;
		return (
			!doc.readOnly &&
			page.keepsMore() &&
			doc.poemSource === null &&
			!this.#kept.has(this.#keyOf(doc)) &&
			compareSongs(page.scoreText(), poem) === 'different' &&
			compareSongs(doc.inputText, poem) !== 'same' &&
			compareSongs(previous, poem) !== 'same'
		);
	}

	#keyOf = (doc: QuestionDoc): string => `${doc.id}|${foldLetters(doc.publishedPoem)}`;

	keep(): void {
		if (!this.open) return;
		const doc = this.#page!.doc();
		this.#kept.add(this.#keyOf(doc));
		this.#wait(doc.id, null);
		poemJoin.schedule();
		this.#answered();
	}

	async newSong(): Promise<void> {
		const page = this.#page;
		const waiting = this.#current();
		if (!page || !waiting) return;
		const first = page.doc();
		const poem = this.#take(first);
		this.#wait(first.id, null);
		this.#give(first, waiting.before);
		broughtText.takeBack(waiting.named);
		const { before, after } = waiting;
		// What the singer has changed since stays as they left it.
		if (first.inputText === after.lyrics && after.lyrics !== before.lyrics) {
			page.setLyrics(before.lyrics);
			page.laid.set(before.laid);
		}
		if (first.name === after.name) Object.assign(first, { name: before.name, namedBy: before.namedBy });

		await page.startSong();

		const doc = page.doc();
		broughtText.moveTo(first.id, doc.id);
		page.put(poem.text);
		this.#give(doc, poem);
		// No new song could be stored: the poem is back where it was, and so is the question. REPERTOIRE says why.
		if (doc.id === first.id) return this.#wait(doc.id, { ...waiting, after: this.#around(page) });
		inputViews.show('poem');
		this.#answered();
	}

	/** CONTROLS stayed open on a phone for the question. Now the page shows what came of it, as after any paste, unless the next card has something to say. */
	#answered(): void {
		if (!broughtText.speaks) arrivals.pastes += 1;
	}

	#around(page: QuestionPage): Around {
		const { inputText, name, namedBy } = page.doc();
		return { lyrics: inputText, laid: page.laid.get(), name, namedBy };
	}

	#take(doc: QuestionDoc): HeldPoem {
		const { stress, yo, syllables, spot, rhyme, held } = doc.poemMarks.maps();
		return {
			text: doc.publishedPoem,
			glosses: new Map(doc.publishedGlosses),
			anchors: new Map(doc.publishedGlossAnchors),
			marks: { stress: new Map(stress), yo: new Map(yo), syllables: new Map(syllables), spot: new Map(spot), rhyme: new Map(rhyme), held },
			source: doc.poemSource,
		};
	}

	#give(doc: QuestionDoc, poem: HeldPoem): void {
		doc.publishedPoem = poem.text;
		doc.publishedGlosses = new Map(poem.glosses);
		doc.publishedGlossAnchors = new Map(poem.anchors);
		doc.poemMarks.load(poem.marks);
		doc.poemSource = poem.source;
	}
}

export const poemQuestion = new PoemQuestion();
