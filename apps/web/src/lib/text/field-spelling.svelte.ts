/**
 * What INPUT's field shows for the text a song stores: modern letters (`modern-spelling.ts`). An edit goes back to the stored text, where each
 * word the singer left alone keeps its own letters.
 *
 * MODERN LETTERS ARE THE DEFAULT, whatever the singer brings (Dann 2026-12-29: "The user should have to actively choose to see the obsolete
 * spelling"). A pasted text is modern at once. What the singer types stands as typed until they leave the field, since a field that respells a
 * word under the singer's hands takes the caret and the word away.
 *
 * POEM KEEPS ITS SOURCE'S SPELLING ONE TAP AWAY (Dann 2026-11-05): modern letters first, and the poem as its source spells it where the singer asks,
 * for this session. LYRICS has no such choice.
 */
import type { InputView } from './input-views.svelte';
import { carry, modernText } from './modern-spelling';

interface Entered {
	source: string;
	shown: string;
	/**
	 * The two texts before the first edit. Every edit is read against them, and not against the last key: a word that a key glues to its neighbour
	 * («ОГде» on the way to «О, Где»), or that is deleted and typed again, is still the word it was.
	 */
	first: { source: string; shown: string };
}

/** How many of a field's texts are kept for undo. */
const KEPT = 300;

export class FieldSpelling {
	#entered = $state.raw<Readonly<Record<string, Entered>>>({});
	/** The songs whose Poem shows its source's spelling. */
	#original = $state.raw<ReadonlySet<string>>(new Set());

	/**
	 * What was stored for each text the field has had, the newest last. An undo or a redo gives back a text whole, and with it the letters that
	 * were stored then: «все» that came from «всѣ» would else come back as a word that could be sung всё.
	 */
	readonly #was = new Map<string, Map<string, string>>();

	#remember(key: string, shown: string, source: string): void {
		const was = this.#was.get(key) ?? new Map<string, string>();
		this.#was.set(key, was);
		was.delete(shown);
		was.set(shown, source);
		if (was.size > KEPT) was.delete(was.keys().next().value!);
	}

	/** The field's text for the stored `source`. A text that something else wrote since the singer's edit is shown afresh. */
	shown(songId: string, view: InputView, source: string, ready: boolean): string {
		if (view === 'poem' && this.#original.has(songId)) return source;
		const entered = this.#entered[`${songId}/${view}`];
		return entered?.source === source ? entered.shown : modernText(source, ready);
	}

	#first(songId: string, view: InputView, source: string, ready: boolean): Entered['first'] {
		const entered = this.#entered[`${songId}/${view}`];
		return entered?.source === source ? entered.first : { source, shown: this.shown(songId, view, source, ready) };
	}

	/** The text to store for the field as the singer has it now. */
	stored(songId: string, view: InputView, source: string, edited: string, ready: boolean): string {
		const { shown, source: own } = this.#first(songId, view, source, ready);
		return carry(shown, own, edited);
	}

	/** The singer's edit of the field: `edited` is the whole field after it. Answers the text to store. */
	edit(songId: string, view: InputView, source: string, edited: string, ready: boolean): string {
		const key = `${songId}/${view}`;
		const first = this.#first(songId, view, source, ready);
		this.#remember(key, this.shown(songId, view, source, ready), source);
		const next = this.#was.get(key)!.get(edited) ?? carry(first.shown, first.source, edited);
		this.#remember(key, edited, next);
		this.#entered = { ...this.#entered, [key]: { source: next, shown: edited, first } };
		return next;
	}

	/** A text came whole, and `next` is stored for it. Answers what the field shows of it: modern letters, unless the singer chose the source's. */
	bring(songId: string, view: InputView, source: string, next: string, ready: boolean): string {
		const key = `${songId}/${view}`;
		this.#remember(key, this.shown(songId, view, source, ready), source);
		this.leave(songId, view);
		const shown = this.shown(songId, view, next, ready);
		this.#remember(key, shown, next);
		return shown;
	}

	/** The singer left the field: what they typed is shown like the rest. */
	leave(songId: string, view: InputView): void {
		const { [`${songId}/${view}`]: _, ...rest } = this.#entered;
		this.#entered = rest;
	}

	/** Whether Poem's field now stands in its source's spelling: the singer asked for it, or is typing the poem so. */
	showsSource(songId: string, source: string, ready: boolean): boolean {
		return this.shown(songId, 'poem', source, ready) === source;
	}

	/** Whether the singer chose Poem's own spelling, which TEXT's page then prints too (Dann 2026-12-29). Letters they are typing choose nothing. */
	choseOriginal(songId: string): boolean {
		return this.#original.has(songId);
	}

	/** Poem in its source's spelling, or in modern letters. What the singer typed is then shown like the rest. */
	choosePoem(songId: string, original: boolean): void {
		const next = new Set(this.#original);
		if (original) next.add(songId);
		else next.delete(songId);
		this.#original = next;
		this.leave(songId, 'poem');
	}
}

export const fieldSpelling = new FieldSpelling();
