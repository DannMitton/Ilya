import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { Questions } from '$lib/questions.svelte';
import { SongDocument } from './document.svelte';
import { createIndexedDbDriver, openLibraryDatabase } from './driver';
import { Library } from './library';
import { SongExchange } from './song-exchange.svelte';
import { SongShelf, type ShelfPage } from './song-shelf.svelte';
import { emptySongRecord } from './types';

const AT = '2026-12-25T00:00:00.000Z';
const stored: Record<string, string> = {};
(globalThis as { localStorage?: unknown }).localStorage ??= {
	getItem: (k: string) => stored[k] ?? null,
	setItem: (k: string, v: string) => void (stored[k] = v),
	removeItem: (k: string) => void delete stored[k],
};

let library: Library;
let doc: SongDocument;
let log: string[];
let questions: Questions;
let shelf: SongShelf;
let exchange: SongExchange;
let files: { fileName: string; bytes: Uint8Array }[];

beforeEach(async () => {
	globalThis.indexedDB = new IDBFactory();
	library = new Library(createIndexedDbDriver((await openLibraryDatabase())!));
	for (const id of ['a', 'b']) await library.save({ ...emptySongRecord(id, AT), name: `Song ${id}`, poem: `слово ${id}` }, null);
	doc = await SongDocument.open(library, 'a');
	log = [];
	files = [];
	questions = new Questions();
	const page: ShelfPage = {
		doc: () => doc,
		language: () => 'en',
		waitingNames: (songs) => songs,
		leaving: () => void log.push('leaving'),
		show: (next) => {
			log.push(`show ${next.id}`);
			doc = next;
		},
		shown: () => void log.push('shown'),
		foldList: () => void log.push('fold'),
		revealList: () => void log.push('reveal'),
		revealInput: () => void log.push('input'),
		export: (id) => void log.push(`export ${id}`),
		forget: async (id) => void log.push(`forget ${id}`),
		notes: () => [],
		stillRefused: () => null,
	};
	shelf = new SongShelf(library, false, questions, page);
	exchange = new SongExchange(library, questions, {
		doc: () => doc,
		language: () => 'en',
		save: (fileName, bytes) => void files.push({ fileName, bytes }),
		settingsArrived: () => void log.push('settings'),
		reload: () => void log.push('reload'),
		added: () => shelf.refresh(),
	});
	await shelf.refresh();
});

const ids = () => shelf.rows.map((row) => row.id).sort();

describe('the shelf of songs', () => {
	it('opens another song after the open one is stored, and shows its words last', async () => {
		const [flush, close] = [doc.flush.bind(doc), doc.close.bind(doc)];
		doc.flush = () => (log.push('flush'), flush());
		doc.close = () => (log.push('close'), close());
		await shelf.open('b');
		expect(log).toEqual(['flush', 'leaving', 'close', 'show b', 'shown']);
		expect(doc.id).toBe('b');
	});

	it('keeps a song open whose last write was refused, and says so', async () => {
		Object.defineProperty(doc, 'saveFailure', { value: 'write-failed' });
		await shelf.open('b');
		expect(doc.id).toBe('a');
		expect(log).toEqual(['reveal']);
		expect(shelf.error).toBeTruthy();
	});

	it('does nothing where the song is open already, or while another is opening', async () => {
		await shelf.open('a');
		await Promise.all([shelf.open('b'), shelf.open('b')]);
		expect(log.filter((line) => line.startsWith('show '))).toEqual(['show b']);
	});

	it('stores a new song before it opens it', async () => {
		await shelf.create();
		expect(log).toEqual(['fold', 'input', 'leaving', `show ${doc.id}`, 'shown']);
		expect(ids()).toHaveLength(3);
		expect(shelf.holdsOpenSong).toBe(true);
	});

	it('renames the open song through its document, and another in the library', async () => {
		await shelf.rename('a', 'Ночь');
		await shelf.rename('b', 'День');
		expect(shelf.rows.map((row) => row.name).sort()).toEqual(['День', 'Ночь']);
		expect(doc.name).toBe('Ночь');
	});

	it('leaves the open song before it deletes it', async () => {
		await shelf.delete('a');
		expect(log).toEqual(['leaving', 'show b', 'shown', 'forget a']);
		expect(ids()).toEqual(['b']);
	});

	it('does not delete the only song', async () => {
		await shelf.delete('b');
		await shelf.delete('a');
		expect(ids()).toEqual(['a']);
		expect(shelf.error).toBeTruthy();
	});

	it('asks before a song is deleted, with its name', () => {
		shelf.askDelete('b');
		expect(questions.current?.body).toContain('Song b');
		expect(questions.current?.answers).toHaveLength(3);
	});
});

describe('export and import', () => {
	it('writes the open song as it stands on the page, and reads a file back as an addition', async () => {
		doc.inputText = 'не сохранено';
		await exchange.export(['a']);
		expect(files).toHaveLength(1);
		await shelf.open('b');
		await shelf.delete('a');
		await exchange.import(new File([files[0].bytes as BlobPart], files[0].fileName));
		expect(ids()).toEqual(['a', 'b']);
		expect((await library.load('a')).record.poem).toBe('не сохранено');
		expect(doc.id).toBe('b');
		expect(exchange.notices).toHaveLength(1);
		expect(exchange.error).toBeNull();
	});

	it('says why a file is refused, and adds nothing', async () => {
		await exchange.import(new File(['not a song'], 'song.ilya'));
		expect(exchange.error).toBeTruthy();
		expect(exchange.notice).toBeNull();
		expect(ids()).toEqual(['a', 'b']);
	});
});
