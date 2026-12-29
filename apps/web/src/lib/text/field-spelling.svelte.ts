/**
 * What INPUT's field shows for the text a song stores: modern letters (`modern-spelling.ts`). An edit goes back to the stored text, where each
 * word the singer left alone keeps its own letters.
 *
 * WHAT THE SINGER ENTERS STANDS AS ENTERED, letter for letter, for as long as this session lasts: a field that respells a word under the
 * singer's hands takes the caret and the word away. The words around it stay modern.
 */
import type { InputView } from './input-views.svelte';
import { carry, modernText } from './modern-spelling';

interface Entered {
	source: string;
	shown: string;
}

export class FieldSpelling {
	#entered = $state.raw<Readonly<Record<string, Entered>>>({});

	/** The field's text for the stored `source`. A text that something else wrote since the singer's edit is shown afresh. */
	shown(songId: string, view: InputView, source: string, ready: boolean): string {
		const entered = this.#entered[`${songId}/${view}`];
		return entered?.source === source ? entered.shown : modernText(source, ready);
	}

	/** The singer's edit of the field: `edited` is the whole field after it. Answers the text to store. */
	edit(songId: string, view: InputView, source: string, edited: string, ready: boolean): string {
		const next = carry(this.shown(songId, view, source, ready), source, edited);
		this.#entered = { ...this.#entered, [`${songId}/${view}`]: { source: next, shown: edited } };
		return next;
	}
}

export const fieldSpelling = new FieldSpelling();
