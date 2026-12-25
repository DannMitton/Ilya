/**
 * REPERTOIRE's songs: the list, and what opening, creating, renaming, and deleting one does. Which name a song gets and what a row
 * shows are decided in `songs.ts`; this is the order in which things happen.
 *
 * A song is opened by closing the open one and then opening the next, never by reloading the page: a reload costs more (measured
 * 2026-08-18) and loses the tab, the drawer, the scroll position, and the loaded dictionary.
 */
import { t, type Language } from '$lib/i18n';
import { fillSlots } from '$lib/phrasing';
import type { Questions } from '$lib/questions.svelte';
import { SongDocument } from './document.svelte';
import type { SongSummary, SourceBytes } from './driver';
import { newId, writeActiveSongId } from './index';
import type { Library } from './library';
import { chosenName, createSong, deleteSong, libraryRows, listSongs, renameSong, type SongRow } from './songs';

/** What the shelf needs of the page. */
export interface ShelfPage {
	doc(): SongDocument;
	language(): Language;
	/** The saved list of songs, with the names that wait for a write. */
	waitingNames(songs: readonly SongSummary[]): readonly SongSummary[];
	/** The open song is safely stored and is about to close. */
	leaving(): void;
	/** Drops everything of the old song, then stands the new one on the page, so one song is never drawn against another's music. */
	show(next: SongDocument, source: SourceBytes | null): void;
	/** The new song stands and the list knows it: show the singer their words again. */
	shown(): void;
	foldList(): void;
	/** Opens the list, where a row or the line under it says what went wrong. */
	revealList(): void;
	/** Opens INPUT, where a new song's words go. */
	revealInput(): void;
	/** Writes one song to a file. */
	export(id: string): void;
	/** Drops what was remembered of the files that arrived in a song that is now deleted. */
	forget(id: string): Promise<void>;
	/** What this browser may do to the library, said under the list. */
	notes(): readonly string[];
	/** A save that is still refused, once its notice over the page was closed. */
	stillRefused(): string | null;
}

export class SongShelf {
	/** The songs the library holds, as last read. */
	songs = $state<SongSummary[]>([]);
	/** Why the last act did not happen. */
	error = $state<string | null>(null);
	#library: Library;
	#closed: boolean;
	#questions: Questions;
	#page: ShelfPage;
	/** Whether another song is being opened at this moment, so an arrival has to wait for its own song. */
	switching = false;

	/** `closed`: the library would not open, so its songs are out of sight and this tab keeps one. */
	constructor(library: Library, closed: boolean, questions: Questions, page: ShelfPage) {
		this.#library = library;
		this.#closed = closed;
		this.#questions = questions;
		this.#page = page;
	}

	#say(key: string): string {
		return t(key, this.#page.language());
	}

	async refresh(): Promise<void> {
		this.songs = await listSongs(this.#library.plural);
	}

	/** The rows the list draws. A song that cannot be written to keeps its stored name, since the live one could never be saved. */
	get rows(): SongRow[] {
		const doc = this.#page.doc();
		return libraryRows(this.#page.waitingNames(this.songs), doc.summary, this.#say('songs.untitled'), doc.readOnly);
	}

	/** Whether the library holds the open song. A first visit's blank song is not stored until it has something in it. */
	get holdsOpenSong(): boolean {
		return this.songs.some((song) => song.id === this.#page.doc().id);
	}

	/** Whether the library or the open song could not be read. The page is empty then, and the list is what says so. */
	get unread(): boolean {
		const { loadFailure } = this.#page.doc();
		return this.#closed || (!!loadFailure && loadFailure !== 'no-storage');
	}

	revealUnread(): void {
		if (this.unread) this.#page.revealList();
	}

	/**
	 * Opens another song. The next song is read while this one is still open, so nothing typed meanwhile goes to a closed document. A song
	 * whose last write was refused stays open, because its work is nowhere but on this page. `close()` flushes the open song before the
	 * next one stands, so a switch cannot write one song's work into another.
	 */
	async open(id: string, leaving: 'saved' | 'deleted' = 'saved'): Promise<void> {
		const doc = this.#page.doc();
		if (id === doc.id || this.switching) return;
		this.switching = true;
		try {
			const next = await SongDocument.open(this.#library, id);
			const source = await this.#library.loadSource(id);
			await doc.flush();
			if (doc.saveFailure && leaving === 'saved') {
				await next.close();
				this.error = this.#say('songs.err.write');
				this.#page.revealList();
				return;
			}
			this.error = null;
			this.#page.leaving();
			await doc.close();
			writeActiveSongId(localStorage, id);
			this.#page.show(next, source);
			this.revealUnread();
			await this.refresh();
			this.#page.shown();
		} finally {
			this.switching = false;
		}
	}

	/** A pick folds the list, also where it is the song already open. */
	pick(id: string): void {
		this.#page.foldList();
		void this.open(id);
	}

	/** Stored before it is opened, so a reload between the two finds a song that is there. */
	async create(): Promise<void> {
		const created = await createSong({ library: this.#library, newId, now: () => new Date().toISOString() });
		if (!created.ok) {
			this.error = this.#say('songs.err.write');
			return;
		}
		this.error = null;
		this.#page.foldList();
		this.#page.revealInput();
		await this.refresh();
		await this.open(created.record.id);
	}

	/** The open song is renamed through its document, which would otherwise write its own name back over the new one. */
	async rename(id: string, name: string): Promise<void> {
		this.error = null;
		const doc = this.#page.doc();
		if (id === doc.id) {
			if (doc.readOnly) this.error = this.#say('songs.err.write');
			else Object.assign(doc, chosenName(name));
			return;
		}
		const outcome = await renameSong(this.#library, id, name);
		if (!outcome.ok) this.error = this.#say('songs.err.write');
		await this.refresh();
	}

	askDelete(id: string): void {
		const row = this.rows.find((candidate) => candidate.id === id);
		if (!row) return;
		void this.#questions.ask(this.#say('songs.deleteTitle'), fillSlots(this.#say('songs.deleteBody'), [row.label]), [
			{ label: this.#say('songs.deleteConfirm'), destructive: true, run: () => void this.delete(id) },
			{ label: this.#say('binder.exportFirst'), run: () => this.#page.export(id), keepOpen: true },
			{ label: this.#say('replace.keep') },
		]);
	}

	/**
	 * Removes a song and its files together, or neither. The open song is left first: its document still saves itself, and its next write
	 * would undo the deletion.
	 */
	async delete(id: string): Promise<void> {
		if (id === this.#page.doc().id) {
			const survivor = this.rows.find((row) => row.id !== id);
			if (!survivor) {
				this.error = this.#say('songs.err.write');
				return;
			}
			await this.open(survivor.id, 'deleted');
		}
		const outcome = await deleteSong(this.#library.plural, id);
		this.error = outcome.ok ? null : this.#say('songs.err.write');
		if (outcome.ok) await this.#page.forget(id);
		await this.refresh();
	}

	/** What the song list is handed. New song and Delete are drawn only where the storage has room for a second song. */
	get list() {
		return {
			songs: this.rows,
			activeId: this.#page.doc().id,
			plural: this.#library.plural !== undefined,
			closed: this.#closed,
			notes: this.#page.notes(),
			error: this.error ?? this.#page.stillRefused(),
			unreadable: this.#say('song.unreadable'),
			newerIlya: this.#say('song.newerIlya'),
			onopen: (id: string) => this.pick(id),
			onnew: () => void this.create(),
			onrename: (id: string, name: string) => void this.rename(id, name),
			ondelete: (id: string) => this.askDelete(id),
		};
	}
}
