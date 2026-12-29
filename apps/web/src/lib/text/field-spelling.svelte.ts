/**
 * What INPUT's field shows for the text a song stores: modern letters (`modern-spelling.ts`). An edit goes back to the stored text, where each
 * word the singer left alone keeps its own letters.
 *
 * WHAT THE SINGER ENTERS STANDS AS ENTERED, letter for letter, for as long as this session lasts: a field that respells a word under the
 * singer's hands takes the caret and the word away. The words around it stay modern.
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

export class FieldSpelling {
	#entered = $state.raw<Readonly<Record<string, Entered>>>({});
	/** The songs whose Poem shows its source's spelling. */
	#original = $state.raw<ReadonlySet<string>>(new Set());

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
		const first = this.#first(songId, view, source, ready);
		const next = carry(first.shown, first.source, edited);
		this.#entered = { ...this.#entered, [`${songId}/${view}`]: { source: next, shown: edited, first } };
		return next;
	}

	/** Whether Poem's field now stands in its source's spelling: the singer asked for it, or entered the poem so. */
	showsSource(songId: string, source: string, ready: boolean): boolean {
		return this.shown(songId, 'poem', source, ready) === source;
	}

	/** Poem goes to the spelling that is not showing. What the singer entered is then shown in the spelling just chosen, like the rest. */
	switchPoem(songId: string, source: string, ready: boolean): void {
		const next = new Set(this.#original);
		if (this.showsSource(songId, source, ready)) next.delete(songId);
		else next.add(songId);
		this.#original = next;
		const { [`${songId}/poem`]: _, ...rest } = this.#entered;
		this.#entered = rest;
	}
}

export const fieldSpelling = new FieldSpelling();
