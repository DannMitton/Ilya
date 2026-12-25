/**
 * EXPORT AND IMPORT: songs written to a file on the singer's own device, and read back from one. Which songs go into a file, and what
 * happens to each one that comes out, are decided in `exchange.ts` and `backup.ts`; this holds what the panel says, and asks the
 * singer where a song or a voice is on this device already.
 *
 * AN IMPORT ADDS SONGS. It never touches the song that is open (Dann 2026-08-18), unless the singer answers that the file's copy of
 * that very song is the one to keep.
 */
import { t, type Language } from '$lib/i18n';
import { fillSlots } from '$lib/phrasing';
import type { Questions } from '$lib/questions.svelte';
import { deviceStorage } from '$lib/text/glossary';
import { ILYA_BUILD, ILYA_VERSION } from '$lib/version';
import { newVoiceId } from '$lib/voice/profileStore';
import { collectSettings, restoreSettings, voiceNoticeKey, type SettingsOutcome, type VoiceCollision } from './backup';
import { readBinder } from './binder';
import { announced } from './channel';
import type { SongDocument } from './document.svelte';
import { binderFailureKey, collisionName, exportBinder, importBinder, importNoticeKey, type Collision, type CollisionAnswer } from './exchange';
import { newId } from './index';
import type { Library } from './library';
import { listSongsOrNull } from './songs';

export interface ExchangePage {
	doc(): SongDocument;
	language(): Language;
	/** Hands a finished file to the browser. */
	save(fileName: string, bytes: Uint8Array): void;
	/** Voices, glossary, or IPA preferences came in with the songs. */
	settingsArrived(kept: SettingsOutcome): void;
	/** The open song was replaced by the file's copy, so its document has to be built again from what is stored. */
	reload(): void;
	/** Songs were added. */
	added(): Promise<void>;
}

/** Saves a file through a link, which lands in Downloads or the Files app. Never `navigator.share`: whom to send it to is the singer's to choose. */
export function saveThroughLink(fileName: string, bytes: Uint8Array): void {
	const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' }));
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = fileName;
	anchor.click();
	URL.revokeObjectURL(url);
}

/** The date as a singer would write it, in their own language. */
const inWords = (day: Date, language: Language): string =>
	day.toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export class SongExchange {
	/** Why the last export or import did not happen. */
	error = $state<string | null>(null);
	/** What the last one did. Both are cleared when the next begins. */
	notice = $state<string | null>(null);
	#library: Library;
	#questions: Questions;
	#page: ExchangePage;

	constructor(library: Library, questions: Questions, page: ExchangePage) {
		this.#library = library;
		this.#questions = questions;
		this.#page = page;
	}

	get notices(): string[] {
		return [this.error, this.notice].filter((line) => line !== null);
	}

	#say(key: string): string {
		return t(key, this.#page.language());
	}

	#clear(): void {
		this.error = null;
		this.notice = null;
	}

	/** One song or all of them: the same file at two sizes. The open song comes from its document, which holds edits not yet stored. */
	async export(ids: string[], withSettings = false): Promise<void> {
		this.#clear();
		const doc = this.#page.doc();
		const now = new Date();
		const result = await exportBinder({
			ids,
			openId: doc.id,
			openRecord: { ...doc.toRecord(), name: doc.name },
			openReadOnly: doc.readOnly,
			openSource: doc.unsavedSource,
			load: (id) => this.#library.load(id),
			loadSource: (id) => this.#library.loadSource(id),
			appVersion: ILYA_VERSION,
			build: ILYA_BUILD,
			exportedAt: now.toISOString(),
			today: inWords(now, this.#page.language()),
			untitled: this.#say('songs.untitled'),
			settings: withSettings ? collectSettings(deviceStorage()) : undefined,
		});
		if (!result.ok) {
			this.error = this.#say(result.unread === 1 ? 'song.readFailed' : 'binder.err.notMade');
			return;
		}
		if (result.unread > 0) this.notice = fillSlots(this.#say(result.unread === 1 ? 'binder.unreadOne' : 'binder.unreadMany'), [result.unread]);
		this.#page.save(result.fileName, result.bytes);
	}

	async import(file: File): Promise<void> {
		this.#clear();
		const read = await readBinder(new Uint8Array(await file.arrayBuffer()), new Date().toISOString());
		if (!read.ok) {
			this.error = this.#say(binderFailureKey(read.reason, file.name));
			return;
		}
		const outcome = await importBinder({
			songs: read.songs,
			// The ids the library holds. Loading a song cannot answer this: an id that is not there loads as an empty song.
			existing: await listSongsOrNull(this.#library.plural),
			save: (record, source) => announced(record.id, this.#library.save(record, source)),
			// A song that could not be read where it came from is written back as the file carries it, unrepaired.
			salvage: (raw, id, source) => announced(id, this.#library.salvage(raw, id, source)),
			setAside: async (id) => (await this.#library.plural?.setAside(id)) ?? { ok: false },
			ask: (c) => this.#askSong(c),
			newId,
			openId: this.#page.doc().id,
		});
		const kept = await restoreSettings({ settings: read.settings, storage: deviceStorage(), ask: (c) => this.#askVoice(c), newId: newVoiceId });
		if (outcome.failed || kept.failed) this.error = this.#say('songs.err.write');
		const said = [importNoticeKey(outcome), voiceNoticeKey(kept)].flatMap((n) => (n ? [fillSlots(this.#say(n.key), [n.count])] : []));
		this.notice = said.length > 0 ? said.join(' ') : this.error || outcome.replaced > 0 ? null : this.#say('binder.importedPlain');
		this.#page.settingsArrived(kept);
		if (outcome.replacedOpen) this.#page.reload();
		else await this.#page.added();
	}

	/**
	 * Two copies of one song, or of one voice: take the file's, keep both, or keep this device's. They are asked about one at a time, and
	 * each question names its song or voice. A voice has its own words, because French agrees with « voix ».
	 */
	#askSong(c: Collision): Promise<CollisionAnswer> {
		return this.#askWhichCopy('collide', collisionName(c, this.#say('songs.untitled')), c.mine.updatedAt, c.incoming.record.updatedAt);
	}

	#askVoice(c: VoiceCollision): Promise<CollisionAnswer> {
		return this.#askWhichCopy('collide.voice', c.mine.name, c.mine.updatedAt, c.incoming.updatedAt);
	}

	#askWhichCopy(prefix: string, name: string, mineAt: string, theirsAt: string): Promise<CollisionAnswer> {
		return this.#questions.choose<CollisionAnswer>(
			fillSlots(this.#say(`${prefix}.title`), [name]),
			// Year first, which no reader takes for another day.
			fillSlots(this.#say(`${prefix}.body`), [mineAt.slice(0, 10), theirsAt.slice(0, 10)]),
			[
				{ label: this.#say(`${prefix}.take`), value: 'take', destructive: true },
				{ label: this.#say('collide.both'), value: 'both' },
				{ label: this.#say(`${prefix}.mine`), value: 'mine' },
			],
			'mine',
		);
	}
}
