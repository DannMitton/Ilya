/**
 * brought-text.svelte.ts: what became of a text the singer brought to INPUT, by a paste or a file. `keep-russian.ts` says what stays, and
 * `page-names.ts` who is named. For this session only, and never stored.
 *
 * NOTHING IS DROPPED IN SILENCE. The field takes the Russian, and the card (`BroughtTextCard.svelte`) says that the rest was left out, offers the
 * poem alone, and gives everything back. It stands while the field still holds what it speaks of: an edit is hers, and ends it.
 *
 * A text with no Cyrillic at all goes in as it came. PAPER then says what to do (`paper.notCyrillic`, ratified).
 */
import type { InputView } from './input-views.svelte';
import { keepRussian, loneLink } from './keep-russian';
import { namesOnPage } from './page-names';
import { poemOffer } from './poem-offer.svelte';
import { emptyWhatWasPut, fillEmpty, type FieldValues, type FillField } from './poem-metadata';

/** What the field holds: the Russian, everything, or one of the poems. */
export type Holding = 'russian' | 'all' | number;

export interface Brought {
	songId: string;
	view: InputView;
	russian: string;
	all: string;
	/** Each poem, and the field with it alone in the place of what came. */
	poems: { poem: string; field: string }[];
	holding: Holding;
}

export interface NamedPeople {
	songId: string;
	/** What PIECE took from the page. */
	put: FieldValues;
	/** The names to choose among, where the page has several for an empty field. */
	choose: { field: 'composer' | 'poet'; names: string[] }[];
}

/** Line breaks can be laid again under the words (`relining.ts`): the words are what the card speaks of. */
const words = (text: string): string => text.replace(/\s+/g, ' ').trim();

export class BroughtText {
	#held = $state.raw<Brought | null>(null);
	#people = $state.raw<NamedPeople | null>(null);
	#link = $state.raw<{ songId: string; view: InputView; url: URL; field: string } | null>(null);

	/** A text has arrived whole. `before` and `after` are the field without it and with it. Answers what the field should hold. */
	arrive(songId: string, view: InputView, before: string, after: string): string {
		this.done();
		let head = 0;
		while (head < before.length && before[head] === after[head]) head++;
		let tail = 0;
		while (tail < before.length - head && tail < after.length - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
		const came = after.slice(head, after.length - tail);
		// A link beside a poem is her own note of where it came from. One that takes the whole field is a hope that Ilya will open it.
		const url = head + tail === 0 ? loneLink(came) : null;
		if (url) {
			this.#link = { songId, view, url, field: before };
			return before;
		}
		const kept = keepRussian(came);
		const place = (text: string) => after.slice(0, head) + text + (tail > 0 && came.endsWith('\n') && !text.endsWith('\n') ? '\n' : '') + after.slice(after.length - tail);
		const russian = place(kept.text);
		if (kept.left === 0) return russian;
		this.#held = { songId, view, russian, all: after, poems: kept.poems.map((poem) => ({ poem, field: place(poem) })), holding: 'russian' };
		this.#name(songId, came);
		return russian;
	}

	/** PIECE's empty fields take what the page says once. Where it names several, she chooses. */
	#name(songId: string, came: string): void {
		const { piece } = poemOffer;
		if (!piece) return;
		const { title, composers, poets } = namesOnPage(came);
		const fields: FieldValues = {};
		if (title) fields.title = title;
		if (composers.length === 1) fields.composer = composers[0];
		if (poets.length === 1) fields.poet = poets[0];
		const { metadata, put } = fillEmpty(piece.get(), fields);
		if (Object.keys(put).length > 0) piece.set(metadata);
		const choose = (
			[
				{ field: 'composer', names: composers },
				{ field: 'poet', names: poets },
			] as NamedPeople['choose']
		).filter(({ field, names }) => names.length > 1 && metadata[field].trim() === '');
		this.#people = Object.keys(put).length > 0 || choose.length > 0 ? { songId, put, choose } : null;
	}

	/** What the field's text came from, or null once the text is the singer's own. */
	brought(songId: string, view: InputView, field: string): Brought | null {
		const held = this.#held;
		if (!held || held.songId !== songId || held.view !== view) return null;
		return words(field) === words(fieldOf(held, held.holding)) ? held : null;
	}

	people(songId: string): NamedPeople | null {
		return this.#people?.songId === songId ? this.#people : null;
	}

	/** The link that was pasted in place of a poem, until the field changes. */
	link(songId: string, view: InputView, field: string): URL | null {
		const link = this.#link;
		return link && link.songId === songId && link.view === view && link.field === field ? link.url : null;
	}

	/** Whether the last arrival left something to read or answer beside the field. */
	get speaks(): boolean {
		return this.#held !== null || this.#link !== null;
	}

	/** She chose what the field holds. Answers its text. */
	hold(holding: Holding): string {
		this.#held = { ...this.#held!, holding };
		return fieldOf(this.#held, holding);
	}

	/** She chose a name for PIECE. Never over one that is there. */
	chooseName(field: FillField, name: string): void {
		const { piece } = poemOffer;
		if (!piece || !this.#people) return;
		const { metadata, put } = fillEmpty(piece.get(), { [field]: name });
		piece.set(metadata);
		this.#people = { ...this.#people, put: { ...this.#people.put, ...put }, choose: this.#people.choose.filter((c) => c.field !== field) };
	}

	/** Poem has gone from one song to another, and what came with it goes too. */
	moveTo(from: string, to: string): void {
		const { piece } = poemOffer;
		if (this.#held?.songId !== from || this.#held.view !== 'poem') return;
		this.#held = { ...this.#held, songId: to };
		if (!this.#people) return;
		if (piece) piece.set(fillEmpty(piece.get(), this.#people.put).metadata);
		this.#people = { ...this.#people, songId: to };
	}

	/** Another song takes this one's place: the names PIECE took from the page go. */
	leaveSong(songId: string): void {
		this.takeBack(this.people(songId)?.put ?? {});
		this.done();
	}

	/** PIECE gives up these names, where it still holds them. */
	takeBack(put: FieldValues): void {
		const { piece } = poemOffer;
		if (piece && Object.keys(put).length > 0) piece.set(emptyWhatWasPut(piece.get(), put).metadata);
	}

	done(): void {
		this.#held = null;
		this.#people = null;
		this.#link = null;
	}
}

const fieldOf = (held: Brought, holding: Holding): string => (holding === 'russian' ? held.russian : holding === 'all' ? held.all : held.poems[holding].field);

export const broughtText = new BroughtText();
