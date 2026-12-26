/**
 * binder.test.ts — N.67 step 5, the binder.
 *
 * The binder is the fire escape: design §8 says it is the only thing that
 * survives an eviction, a wipe, or a lost phone. So these tests are weighted
 * toward the round trip surviving intact, and toward refusing rather than
 * guessing when a binder cannot be understood.
 */
import { describe, it, expect } from 'vitest';
import {
	autoName,
	binderFileName,
	buildBinder,
	readBinder,
	BINDER_FORMAT,
	MANIFEST_NAME,
} from './binder';
import { sanitizeFileName } from '../file-name';
import { listZipEntries, readZipEntry } from '$lib/reader/zip-reader';
import { buildZip, utf8 } from './zip-writer';
import { emptySongRecord, type MarkRow, type SongRecord } from './types';
import { createMemoryDriver, summarize, type SourceBytes } from './driver';
import { importBinder } from './exchange';
import { Library, fieldsFromRecord, recordFromFields, validateRecord } from './library';

const NOW = '2026-08-16T00:00:00.000Z';
const TODAY = '16 August 2026';

function song(): SongRecord {
	const record = emptySongRecord('song-1', NOW);
	record.poem = 'Я тебя любил';
	record.metadata = { ...record.metadata, title: 'Сонет 90', composer: 'Kabalevsky' };
	record.glosses = [['0-0', 'I', 'я']];
	record.pairings = { 'm1-0-1': { kind: 'empty' } };
	record.source = {
		fileName: 'sonnet90.musicxml',
		byteLength: 9,
		importedAt: NOW,
		contentHash: 'abc',
		fingerprint: 'fp',
	};
	return record;
}

function bytes(text: string, fileName = 'sonnet90.musicxml'): SourceBytes {
	const data = utf8(text);
	return {
		songId: 'song-1',
		fileName,
		bytes: data.buffer.slice(0) as ArrayBuffer,
		byteLength: data.byteLength,
		contentHash: 'abc',
		importedAt: NOW,
	};
}

describe('autoName', () => {
	it('names a song the way a singer would, composer then title', () => {
		expect(autoName(song(), TODAY)).toBe('Kabalevsky, Сонет 90');
	});

	it('falls back to the title, then the composer', () => {
		const r = song();
		r.metadata.composer = '';
		expect(autoName(r, TODAY)).toBe('Сонет 90');
		r.metadata.title = '';
		r.metadata.composer = 'Kabalevsky';
		expect(autoName(r, TODAY)).toBe('Kabalevsky');
	});

	it('falls back to the poem, because a song with no header still has words', () => {
		const r = emptySongRecord('x', NOW);
		r.poem = 'Я вас любил любовь еще быть может';
		expect(autoName(r, TODAY)).toBe('Я вас любил любовь');
	});

	it('falls back to the date, because something must be said', () => {
		expect(autoName(emptySongRecord('x', NOW), TODAY)).toBe('Untitled, 16 August 2026');
	});
});

describe('binderFileName', () => {
	it('keeps Cyrillic, accents, and spaces, which are the singer’s own words', () => {
		expect(binderFileName('Kabalevsky, Сонет 90', TODAY)).toBe('Kabalevsky, Сонет 90.ilya');
	});

	it('removes what a filesystem refuses', () => {
		expect(binderFileName('A/B\\C:D*E?F"G<H>I|J', TODAY)).toBe('A B C D E F G H I J.ilya');
	});

	it('never begins with a dot, which would hide the file', () => {
		expect(binderFileName('...hidden', TODAY)).toBe('hidden.ilya');
	});

	it('falls back rather than producing a bare extension', () => {
		expect(binderFileName('///', TODAY)).toBe('Untitled, 16 August 2026.ilya');
		expect(binderFileName('///', TODAY, 'Sans titre')).toBe('Sans titre, 16 August 2026.ilya');
	});

	it('caps the length in BYTES, because Cyrillic costs two apiece', () => {
		const name = binderFileName('Я'.repeat(400), TODAY);
		expect(new TextEncoder().encode(name).length).toBeLessThanOrEqual(186);
	});
});

describe('sanitizeFileName', () => {
	it('turns each control character into a space (the regex written in escapes, lane 109)', () => {
		expect(sanitizeFileName('a\u0000b\u001fc\u007fd')).toBe('a b c d');
	});
});

describe('the binder, round trip', () => {
	it('carries the song back whole', async () => {
		const record = song();
		const built = await buildBinder({
			songs: [{ record, source: bytes('<score/>'), name: 'Kabalevsky, Сонет 90' }],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.songs).toHaveLength(1);
		expect(read.songs[0].record.poem).toBe('Я тебя любил');
		expect(read.songs[0].record.metadata.title).toBe('Сонет 90');
		expect(read.songs[0].record.glosses).toEqual([['0-0', 'I', 'я']]);
		expect(read.songs[0].record.pairings).toEqual({ 'm1-0-1': { kind: 'empty' } });
		expect(read.songs[0].name).toBe('Kabalevsky, Сонет 90');
	});

	it('reads a song that holds answers about its bars, which Ilya no longer asks for, and hands them back as they came', async () => {
		for (const barAnswers of [{ bars: { '7': { kind: 'changed', fingerprint: '4/4|nhalf.0' } }, putAway: true }, { bars: 'many' }, 'broken', null]) {
			const built = await buildBinder({ songs: [{ record: { ...song(), barAnswers } as SongRecord, source: bytes('<score/>'), name: 'Old' }], appVersion: '2026a', exportedAt: NOW });
			const read = await readBinder(built, NOW);
			if (!read.ok) throw new Error('not read');
			expect(read.songs[0].record).toMatchObject({ poem: 'Я тебя любил', barAnswers });
			const { record, reason } = validateRecord(JSON.parse(JSON.stringify(read.songs[0].record)), 'song-1', NOW);
			expect(reason).toBeUndefined();
			expect(recordFromFields(record, fieldsFromRecord(record))).toMatchObject({ poem: 'Я тебя любил', barAnswers });
		}
	});

	it('carries the score file back BYTE FOR BYTE', async () => {
		// The whole point of §8: the singer's own file, not a rendition of it.
		const built = await buildBinder({
			songs: [{ record: song(), source: bytes('<score>the actual bytes</score>'), name: 'x' }],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(new TextDecoder().decode(read.songs[0].source!.bytes)).toBe('<score>the actual bytes</score>');
		expect(read.songs[0].source!.fileName).toBe('sonnet90.musicxml');
	});

	it('exports a song that has no score at all', async () => {
		const record = song();
		record.source = null;

		const built = await buildBinder({
			songs: [{ record, source: null, name: 'x' }],
			appVersion: '2026a',
			exportedAt: NOW,
		});
		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.songs[0].source).toBeNull();
		expect(read.songs[0].record.poem).toBe('Я тебя любил');
	});

	it('is a real ZIP, with the manifest first', async () => {
		const built = await buildBinder({
			songs: [{ record: song(), source: bytes('<score/>'), name: 'x' }],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const entries = listZipEntries(built);
		expect(entries[0].name).toBe(MANIFEST_NAME);
		expect(entries.map((e) => e.name)).toEqual([
			MANIFEST_NAME,
			'songs/song-1/song.json',
			'songs/song-1/source/sonnet90.musicxml',
		]);
		const manifest = JSON.parse(new TextDecoder().decode(await readZipEntry(built, MANIFEST_NAME)));
		expect(manifest.format).toBe(BINDER_FORMAT);
		expect(manifest.schema).toBe(1);
		expect(manifest.appVersion).toBe('2026a');
	});

	it('stores an already-compressed container rather than deflating it', async () => {
		// gzip -9 on a real .musx returned THIRTEEN BYTES LARGER than the
		// original, measured 2026-08-16. Deflating those spends processor time
		// to grow the file.
		const built = await buildBinder({
			songs: [{ record: song(), source: bytes('finale bytes', 'sonata.musx'), name: 'x' }],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const entries = listZipEntries(built);
		const source = entries.find((e) => e.name.endsWith('.musx'))!;
		expect(source.compressionMethod).toBe(0);
		// While the record and manifest, which are JSON, are deflated.
		expect(entries.find((e) => e.name === MANIFEST_NAME)!.compressionMethod).toBe(8);
	});
});

describe('a binder of the whole library', () => {
	// Design §5: "a binder of one song and a binder of the whole library are the
	// same object at different sizes." The reader has looped `manifest.songs`
	// since step 5's first half, but NOTHING EVER WROTE A SECOND ENTRY, so the
	// loop had never once run twice. These are what establish that it does.
	function second(): SongRecord {
		const record = emptySongRecord('song-2', NOW);
		record.poem = 'Ночь, улица, фонарь, аптека';
		record.metadata = { ...record.metadata, title: 'Двенадцать', composer: 'Blok' };
		record.pairings = { 'm2-0-0': { kind: 'empty' }, 'm2-0-1': { kind: 'empty' } };
		return record;
	}

	function otherBytes(text: string, fileName: string): SourceBytes {
		const data = utf8(text);
		return {
			songId: 'song-2',
			fileName,
			bytes: data.buffer.slice(0) as ArrayBuffer,
			byteLength: data.byteLength,
			contentHash: 'def',
			importedAt: NOW,
		};
	}

	it('carries TWO songs back whole, each with its own score', async () => {
		const built = await buildBinder({
			songs: [
				{ record: song(), source: bytes('<score>one</score>'), name: 'Kabalevsky, Сонет 90' },
				{ record: second(), source: otherBytes('<score>two</score>', 'twelve.musicxml'), name: 'Blok, Двенадцать' },
			],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.songs).toHaveLength(2);
		expect(read.songs.map((s) => s.record.id)).toEqual(['song-1', 'song-2']);
		expect(read.songs.map((s) => s.name)).toEqual(['Kabalevsky, Сонет 90', 'Blok, Двенадцать']);
		expect(read.songs[0].record.poem).toBe('Я тебя любил');
		expect(read.songs[1].record.poem).toBe('Ночь, улица, фонарь, аптека');
		expect(Object.keys(read.songs[1].record.pairings)).toHaveLength(2);
	});

	it('gives each song its OWN score, and never its neighbour’s', async () => {
		// The failure this forbids is the chimera: song two opening with song
		// one's music under it, which is the whole class N.67 exists to end.
		const built = await buildBinder({
			songs: [
				{ record: song(), source: bytes('<score>one</score>'), name: 'a' },
				{ record: second(), source: otherBytes('<score>two</score>', 'twelve.musicxml'), name: 'b' },
			],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(new TextDecoder().decode(read.songs[0].source!.bytes)).toBe('<score>one</score>');
		expect(new TextDecoder().decode(read.songs[1].source!.bytes)).toBe('<score>two</score>');
		expect(read.songs[0].source!.songId).toBe('song-1');
		expect(read.songs[1].source!.songId).toBe('song-2');
	});

	it('groups the members by song, manifest first', async () => {
		const built = await buildBinder({
			songs: [
				{ record: song(), source: bytes('<score>one</score>'), name: 'a' },
				{ record: second(), source: otherBytes('<score>two</score>', 'twelve.musicxml'), name: 'b' },
			],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		expect(listZipEntries(built).map((e) => e.name)).toEqual([
			MANIFEST_NAME,
			'songs/song-1/song.json',
			'songs/song-1/source/sonnet90.musicxml',
			'songs/song-2/song.json',
			'songs/song-2/source/twelve.musicxml',
		]);
	});

	it('carries a song with no score beside one that has a score', async () => {
		const built = await buildBinder({
			songs: [
				{ record: song(), source: bytes('<score>one</score>'), name: 'a' },
				{ record: second(), source: null, name: 'b' },
			],
			appVersion: '2026a',
			exportedAt: NOW,
		});

		const read = await readBinder(built, NOW);

		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.songs[0].source).not.toBeNull();
		// And NOT the first song's, which a prefix search done carelessly would
		// have handed it.
		expect(read.songs[1].source).toBeNull();
	});
});

describe('a binder that cannot be read', () => {
	it('refuses something that is not a ZIP at all', async () => {
		expect(await readBinder(utf8('this is not a zip'), NOW)).toEqual({ ok: false, reason: 'not-a-zip' });
	});

	it('refuses a ZIP that is not a binder', async () => {
		const zip = await buildZip([{ name: 'score.xml', data: utf8('<score/>'), method: 8 }]);

		expect(await readBinder(zip, NOW)).toEqual({ ok: false, reason: 'not-a-binder' });
	});

	it('REFUSES A NEWER SCHEMA rather than guessing at it', async () => {
		// A future Ilya may add fields this version would silently drop, and
		// dropping a singer's work while appearing to succeed is the thing this
		// whole item exists to prevent.
		const manifest = { format: BINDER_FORMAT, schema: 99, appVersion: '2030a', exportedAt: NOW, songs: [] };
		const zip = await buildZip([{ name: MANIFEST_NAME, data: utf8(JSON.stringify(manifest)), method: 8 }]);

		expect(await readBinder(zip, NOW)).toEqual({ ok: false, reason: 'newer-schema', schema: 99 });
	});

	it('refuses a binder whose manifest names a song it does not contain', async () => {
		const manifest = {
			format: BINDER_FORMAT,
			schema: 1,
			appVersion: '2026a',
			exportedAt: NOW,
			songs: [{ id: 'ghost', name: 'Ghost', path: 'songs/ghost/song.json' }],
		};
		const zip = await buildZip([{ name: MANIFEST_NAME, data: utf8(JSON.stringify(manifest)), method: 8 }]);

		expect(await readBinder(zip, NOW)).toEqual({ ok: false, reason: 'malformed' });
	});

	it('refuses an empty binder rather than reporting a silent success', async () => {
		const manifest = { format: BINDER_FORMAT, schema: 1, appVersion: '2026a', exportedAt: NOW, songs: [] };
		const zip = await buildZip([{ name: MANIFEST_NAME, data: utf8(JSON.stringify(manifest)), method: 8 }]);

		expect(await readBinder(zip, NOW)).toEqual({ ok: false, reason: 'no-songs' });
	});

	it('never throws, whatever it is handed', async () => {
		for (const input of [new Uint8Array(0), new Uint8Array([80, 75, 3, 4]), utf8('PK')]) {
			const result = await readBinder(input, NOW);
			expect(result.ok).toBe(false);
		}
	});
});

/* ── Row 184 (word marks): the Inspector's word marks ride the record ────────── */

describe('the binder carries the Inspector\'s word marks (row 184 (word marks), step 3)', () => {
	const lyrics: MarkRow[] = [
		['0-0', 'stress', { stressIndex: 0, stressSource: 'user-override' }, 'я'],
		['0-2-1', 'yo', { source: 'user-composer' }, 'любил'],
		['0-2', 'syllables', { boundaries: [2] }, 'любил'],
		['0-1', 'spot', false, 'тебя'],
	];
	const poem: MarkRow[] = [['0-1', 'spot', true, 'тебя']];

	it('exports and imports into an empty library with the marks intact, both witnesses, spot choices as set', async () => {
		const record = song();
		record.publishedPoem = 'Я тебя любил';
		record.wordMarks = { lyrics, poem };
		const built = await buildBinder({ songs: [{ record, source: null, name: 'x' }], appVersion: '2026a', exportedAt: NOW });

		const read = await readBinder(built, NOW);
		expect(read.ok).toBe(true);
		if (!read.ok) return;
		expect(read.songs[0].record.wordMarks).toEqual({ lyrics, poem });

		const library = new Library(createMemoryDriver(), () => NOW);
		const outcome = await importBinder({
			songs: read.songs,
			existing: [],
			save: (r, src) => library.save(r, src),
			ask: async () => 'mine',
			newId: () => 'new',
			openId: 'other',
		});
		expect(outcome.added).toBe(1);
		const stored = await library.load('song-1');
		expect(stored.reason).toBeUndefined();
		expect(stored.record.wordMarks).toEqual({ lyrics, poem });
		expect(fieldsFromRecord(stored.record).wordMarks).toEqual({ lyrics, poem });
		expect(summarize(stored.record).id).toBe('song-1');
	});

	it('a binder from before this field imports as it always did, and a damaged row is dropped alone', async () => {
		const plain = await buildBinder({ songs: [{ record: song(), source: null, name: 'x' }], appVersion: '2026a', exportedAt: NOW });
		const readPlain = await readBinder(plain, NOW);
		expect(readPlain.ok && 'wordMarks' in readPlain.songs[0].record).toBe(false);

		const damaged = { ...song(), wordMarks: { lyrics: [lyrics[0], ['0-0', 'stress', { stressIndex: 'x' }, 'я']] } } as unknown as SongRecord;
		const built = await buildBinder({ songs: [{ record: damaged, source: null, name: 'x' }], appVersion: '2026a', exportedAt: NOW });
		const read = await readBinder(built, NOW);
		expect(read.ok && read.songs[0].record.wordMarks).toEqual({ lyrics: [lyrics[0]] });
	});
});
