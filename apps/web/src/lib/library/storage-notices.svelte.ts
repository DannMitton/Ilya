/**
 * What Ilya says over the page (`SaveNotice.svelte`), and what storage says in REPERTOIRE. Which sentence, and whether, is decided in `notices.ts`.
 *
 * A refused save stands over the page until the singer closes it, and in REPERTOIRE from then until a save lands.
 */
import { t, type Language } from '$lib/i18n';
import { fillSlots } from '$lib/phrasing';
import { profileSave } from '$lib/voice/profile-save.svelte';
import type { SongDocument } from './document.svelte';
import { globalStore } from './driver';
import { bootNotices, fillNotice, markEvictionNoticeShown, refusedSaveNotices, type NoticeLine, type PointerState } from './notices';
import { readStorageEstimate, type StorageReading } from './quota';

export interface NoticePage {
	doc(): SongDocument;
	language(): Language;
	/** How many placements the score has no note for, and whether the score that lost them has just arrived (`score/seat-keeper.svelte.ts`). */
	seats(): { orphaned: number; newlyLost: boolean };
	/** Exports the open song, and says why where no file was made. */
	export(): Promise<string | null>;
}

/** What opening the library found out about this browser. */
interface Opened {
	storage: StorageReading;
	pointer: PointerState;
}

export class StorageNotices {
	/** Decided once, at arrival. */
	#boot = $state.raw<ReturnType<typeof bootNotices>>({ overPage: [], library: [] });
	#reading = $state.raw<StorageReading>({ persisted: null });
	/** The singer closed the notice of the save that is still refused. */
	#closed = $state(false);
	/** Why the notice's own Export made no file. REPERTOIRE says so under its button, which may be folded away. */
	#exportError = $state<string | null>(null);
	#page: NoticePage;
	#opened: Opened | null | undefined;

	constructor(page: NoticePage, opened: Opened | null | undefined) {
		this.#page = page;
		this.#opened = opened;
		if (opened) this.#reading = opened.storage;
	}

	arrive(): void {
		const { pointer = { stored: false, found: true, songCount: 0 }, storage } = this.#opened ?? {};
		this.#boot = bootNotices({ loadFailure: this.#page.doc().loadFailure, persisted: storage?.persisted ?? null, pointer }, globalStore());
	}

	#say = (line: NoticeLine): string => fillNotice(t(line.key, this.#page.language()), line.args);

	readonly #refused: string[] = $derived.by(() =>
		refusedSaveNotices({ saveFailure: this.#page.doc().saveFailure, profileSaveFailure: profileSave.failure, reading: this.#reading }).map(this.#say),
	);

	/** Whether work on this page is stored nowhere. */
	get refused(): boolean {
		return this.#refused.length > 0;
	}

	/** Whether exporting is what saves the work that the notice speaks of. */
	get offersExport(): boolean {
		return this.refused && !this.#closed;
	}

	get overPage(): string[] {
		return [
			...(this.#closed ? [] : this.#refused),
			this.#exportError,
			this.#page.doc().remoteChange && t('storage.otherTab', this.#page.language()),
			...this.#boot.overPage.map(this.#say),
			this.#page.seats().newlyLost && this.lostSyllables,
		].filter((line) => typeof line === 'string');
	}

	/** VOICE says this for as long as it is so. Over the page it is said once, when the score arrives. */
	get lostSyllables(): string | null {
		const { orphaned } = this.#page.seats();
		return orphaned > 0 ? fillSlots(t(orphaned === 1 ? 'station.orphanedOne' : 'station.orphaned', this.#page.language()), [orphaned]) : null;
	}

	/** Under the song list, above Export. */
	get inLibrary(): string[] {
		return this.#boot.library.map(this.#say);
	}

	/** The refused save, once its notice over the page was closed. */
	get stillRefused(): string | null {
		return this.#closed && this.refused ? this.#refused.join(' ') : null;
	}

	close = (): void => {
		this.#closed = this.refused;
		this.#exportError = null;
		this.#page.doc().remoteChange = null;
		this.#page.seats().newlyLost = false;
		this.#boot = { ...this.#boot, overPage: [] };
	};

	export = async (): Promise<void> => {
		this.#exportError = await this.#page.export();
	};

	/** An effect for the page: once a save lands, the next refusal is said over the page again. */
	forgetWhenSaved(): void {
		if (this.refused) return;
		this.#closed = false;
		this.#exportError = null;
	}

	/** An effect for the page. The browser's habit of deleting old storage is said once on a device, and counts as said only where it can be seen. */
	markSeen(libraryInSight: boolean): void {
		if (libraryInSight && this.#boot.library.length > 0) markEvictionNoticeShown(globalStore());
	}

	/** An effect for the page. The figures worth showing are those from the moment a write was refused, since storage has filled since arrival. */
	readWhenFull(): void {
		if (this.#page.doc().saveFailure !== 'quota-exceeded' && profileSave.failure !== 'quota-exceeded') return;
		void readStorageEstimate().then((reading) => {
			this.#reading = reading;
		});
	}
}
