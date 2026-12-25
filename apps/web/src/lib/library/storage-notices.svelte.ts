/** What this device's storage has to tell the singer: at arrival, and when a write is refused. Which sentence, and whether, is decided in `notices.ts`. */
import { profileSave } from '$lib/voice/profile-save.svelte';
import type { SongDocument } from './document.svelte';
import { drawerNotices, splitNotices, type NoticeLine } from './notices';
import { readStorageEstimate, type StorageReading } from './quota';

export class StorageNotices {
	/** Decided once, at arrival, because `bootNotices` marks the once-per-device notice as shown when it chooses it. */
	boot = $state<NoticeLine[]>([]);
	#reading: StorageReading = $state({ persisted: null });
	#doc: () => SongDocument;

	constructor(doc: () => SongDocument, reading: StorageReading | undefined) {
		this.#doc = doc;
		if (reading) this.#reading = reading;
	}

	get lines(): { urgent: NoticeLine[]; quiet: NoticeLine[] } {
		const doc = this.#doc();
		return splitNotices(
			drawerNotices({
				boot: this.boot,
				saveFailure: doc.saveFailure,
				loadFailure: doc.loadFailure,
				reading: this.#reading,
				profileSaveFailure: profileSave.failure,
			}),
		);
	}

	/** An effect for the page. The figures worth showing are those from the moment a write was refused, since storage has filled since arrival. */
	readWhenFull(): void {
		if (this.#doc().saveFailure !== 'quota-exceeded' && profileSave.failure !== 'quota-exceeded') return;
		void readStorageEstimate().then((reading) => {
			this.#reading = reading;
		});
	}
}
