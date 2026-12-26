/**
 * library.test.ts — N.67 step 0.
 *
 * The facade is where everything that can lose a singer's work lives, so this
 * is where the coverage is. Three groups: the conversion between the record
 * and the page's own state, validation of a record that came back wrong, and
 * the save cadence, whose one job is that a burst of edits writes once and no
 * edit is ever the one that did not land.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
	arrivalDecision,
	createSaveScheduler,
	fieldsFromRecord,
	Library,
	recordFromFields,
	validateRecord,
	type SongFields,
} from './library';
import { createMemoryDriver, type StorageDriver } from './driver';
import { emptySongRecord, RECORD_SCHEMA, type SongRecord } from './types';
import type { GlossRow } from '../text/gloss-edit';

const NOW = '2026-08-16T00:00:00.000Z';
const LATER = '2026-08-16T01:00:00.000Z';

function seededRecord(): SongRecord {
	const record = emptySongRecord('test-song', NOW);
	record.poem = 'Я тебя любил';
	record.metadata = { ...record.metadata, title: 'Сонет 90', composer: 'Kabalevsky' };
	record.fromScore = ['title'];
	record.glosses = [
		['0-0', 'I', 'я', 'en'],
		['0-1', 'loved', 'любил', 'en'],
	];
	record.openSyllabification = true;
	return record;
}

describe('record and page state', () => {
	it('splits the stored gloss rows back into the page’s two maps', () => {
		const fields = fieldsFromRecord(seededRecord());

		expect([...fields.glossOverrides]).toEqual([
			['0-0', { en: 'I' }],
			['0-1', { en: 'loved' }],
		]);
		expect([...fields.glossAnchors]).toEqual([
			['0-0', 'я'],
			['0-1', 'любил'],
		]);
	});

	it('round trips through the page shapes without losing a field', () => {
		const record = seededRecord();

		const back = recordFromFields(record, fieldsFromRecord(record));

		expect(back).toEqual(record);
	});

	it('writes an empty anchor rather than dropping a gloss that has none', () => {
		// A gloss with no anchor is still the singer's writing, so it is stored; the read side discards an unanchored row.
		const fields: SongFields = {
			...fieldsFromRecord(emptySongRecord('x', NOW)),
			glossOverrides: new Map([['0-0', { en: 'if' }]]),
			glossAnchors: new Map(),
		};

		expect(recordFromFields(emptySongRecord('x', NOW), fields).glosses).toEqual([['0-0', 'if', '', 'en']]);
	});

	it('copies the metadata rather than aliasing the record’s object', () => {
		const record = seededRecord();
		const fields = fieldsFromRecord(record);

		fields.metadata.title = 'changed';

		expect(record.metadata.title).toBe('Сонет 90');
	});
});

describe('N.94, the chosen key on the song', () => {
	it('is absent on a song as printed, and stays absent through a round trip', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);

		expect(fields.transposition).toBeNull();
		expect('transposition' in recordFromFields(record, fields)).toBe(false);
	});

	it('stores the choice, two numbers, and reads it back', () => {
		const record = emptySongRecord('x', NOW);
		const stored = recordFromFields(record, {
			...fieldsFromRecord(record),
			transposition: { semitones: -3, fifths: 5 },
		});

		expect(stored.transposition).toEqual({ semitones: -3, fifths: 5 });
		expect(validateRecord(stored, 'x', LATER).record.transposition).toEqual({ semitones: -3, fifths: 5 });
		expect(fieldsFromRecord(stored).transposition).toEqual({ semitones: -3, fifths: 5 });
	});

	it('As printed removes it', () => {
		const record = { ...emptySongRecord('x', NOW), transposition: { semitones: -3, fifths: 5 } };

		expect('transposition' in recordFromFields(record, { ...fieldsFromRecord(record), transposition: null })).toBe(false);
	});

	it('calls a key the ruler could not have offered malformed and does not carry it', () => {
		const result = validateRecord({ transposition: { semitones: 9, fifths: 5 } }, 'x', NOW);

		expect(result.reason).toBe('malformed');
		expect(result.record.transposition).toBeUndefined();
	});
});

describe('the octave reading (row 47)', () => {
	it('a record with none reads for the range, and writes none back', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);

		expect(fields.octaveReading).toBeNull();
		expect('octaveReading' in recordFromFields(record, fields)).toBe(false);
	});

	it('as written round-trips through the record', () => {
		const record = { ...emptySongRecord('x', NOW), octaveReading: 'as-written' as const };
		const stored = recordFromFields(emptySongRecord('x', NOW), { ...fieldsFromRecord(record) });

		expect(stored.octaveReading).toBe('as-written');
		expect(validateRecord(stored, 'x', LATER).record.octaveReading).toBe('as-written');
		expect(fieldsFromRecord(stored).octaveReading).toBe('as-written');
	});

	it('turning it back to "for your range" removes it', () => {
		const record = { ...emptySongRecord('x', NOW), octaveReading: 'as-written' as const };

		expect('octaveReading' in recordFromFields(record, { ...fieldsFromRecord(record), octaveReading: null })).toBe(false);
	});

	it('row 127: a song saved with bass restores with bass, and the older values restore as before', () => {
		const record = { ...emptySongRecord('x', NOW), octaveReading: 'bass' as const };
		const stored = recordFromFields(record, { ...fieldsFromRecord(record) });

		expect(stored.octaveReading).toBe('bass');
		expect(validateRecord(stored, 'x', LATER).record.octaveReading).toBe('bass');
		expect(fieldsFromRecord(stored).octaveReading).toBe('bass');
		expect(fieldsFromRecord(emptySongRecord('x', NOW)).octaveReading).toBeNull();
		expect(validateRecord({ octaveReading: 'as-written' }, 'x', NOW).record.octaveReading).toBe('as-written');
	});

	it('row 144: a song saved with treble-with-an-8-below restores with it, and the clef chip flag round-trips', () => {
		const record = { ...emptySongRecord('x', NOW), octaveReading: 'ottava' as const, clefChipShown: true };
		const stored = recordFromFields(record, { ...fieldsFromRecord(record) });

		expect(stored.octaveReading).toBe('ottava');
		expect(stored.clefChipShown).toBe(true);
		expect(validateRecord(stored, 'x', LATER).record.octaveReading).toBe('ottava');
		expect(validateRecord(stored, 'x', LATER).record.clefChipShown).toBe(true);
		expect(fieldsFromRecord(stored).clefChipShown).toBe(true);
		// An older record has none, reads false, and writes none back.
		const older = emptySongRecord('x', NOW);
		expect(fieldsFromRecord(older).clefChipShown).toBe(false);
		expect('clefChipShown' in recordFromFields(older, fieldsFromRecord(older))).toBe(false);
		// Anything that is not a boolean is malformed and not carried.
		for (const bad of ['yes', 1, null, {}]) {
			const result = validateRecord({ clefChipShown: bad }, 'x', NOW);
			expect(result.reason).toBe('malformed');
			expect(result.record.clefChipShown).toBeUndefined();
		}
	});

	it('calls any other value malformed and does not carry it', () => {
		for (const bad of ['for-range', 'AS-WRITTEN', 1, true, null, {}]) {
			const result = validateRecord({ octaveReading: bad }, 'x', NOW);

			expect(result.reason).toBe('malformed');
			expect(result.record.octaveReading).toBeUndefined();
		}
	});

	it('does not disturb the key choice beside it', () => {
		const record = {
			...emptySongRecord('x', NOW),
			octaveReading: 'as-written' as const,
			transposition: { semitones: -3, fifths: 5 },
		};
		const stored = recordFromFields(emptySongRecord('x', NOW), fieldsFromRecord(record));

		expect(stored.transposition).toEqual({ semitones: -3, fifths: 5 });
		expect(stored.octaveReading).toBe('as-written');
	});
});

describe('the singer\'s tempo on the song (row 48)', () => {
	const mine = { bpm: 72, beatUnit: 'quarter' as const, beatUnitDots: 1 };

	it('is absent by default, and a song without one writes none back', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);

		expect(fields.tempo).toBeNull();
		expect('tempo' in recordFromFields(record, fields)).toBe(false);
	});

	it('round-trips through the record and the validator', () => {
		const stored = recordFromFields(emptySongRecord('x', NOW), { ...fieldsFromRecord(emptySongRecord('x', NOW)), tempo: mine });

		expect(stored.tempo).toEqual(mine);
		expect(validateRecord(stored, 'x', LATER).record.tempo).toEqual(mine);
		expect(fieldsFromRecord(stored).tempo).toEqual(mine);
	});

	it('resetting to the estimate removes it', () => {
		const record = { ...emptySongRecord('x', NOW), tempo: mine };

		expect('tempo' in recordFromFields(record, { ...fieldsFromRecord(record), tempo: null })).toBe(false);
	});

	it.each([
		['a zero bpm', { ...mine, bpm: 0 }],
		['a negative bpm', { ...mine, bpm: -60 }],
		['a bpm that is not finite', { ...mine, bpm: Infinity }],
		['a bpm that is a string', { ...mine, bpm: '72' }],
		['an unknown beat unit', { ...mine, beatUnit: 'breve' }],
		['three dots', { ...mine, beatUnitDots: 3 }],
		['half a dot', { ...mine, beatUnitDots: 0.5 }],
		['a missing field', { bpm: 72 }],
	])('drops %s as malformed and does not carry it', (_name, bad) => {
		const result = validateRecord({ tempo: bad }, 'x', NOW);

		expect(result.reason).toBe('malformed');
		expect(result.record.tempo).toBeUndefined();
	});

	it('sits beside the key choice and the octave reading without disturbing either', () => {
		const record = {
			...emptySongRecord('x', NOW),
			tempo: mine,
			octaveReading: 'as-written' as const,
			transposition: { semitones: -3, fifths: 5 },
		};
		const stored = recordFromFields(emptySongRecord('x', NOW), fieldsFromRecord(record));

		expect([stored.tempo, stored.octaveReading, stored.transposition]).toEqual([mine, 'as-written', { semitones: -3, fifths: 5 }]);
	});
});

describe('the poet\'s published text on the song (N.135 stage 3)', () => {
	const poet = 'Средь шумного бала,\nСлучайно, в тревоге мирской суеты';

	it('is absent by default, loads as an empty Poem, and a song without one writes none back', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);

		expect(fields.publishedPoem).toBe('');
		expect('publishedPoem' in recordFromFields(record, fields)).toBe(false);
	});

	it('round-trips through the record and the validator, beside the sung text', () => {
		const base = { ...emptySongRecord('x', NOW), poem: 'Средь шумного бала' };
		const stored = recordFromFields(base, { ...fieldsFromRecord(base), publishedPoem: poet });

		expect(stored.publishedPoem).toBe(poet);
		expect(stored.poem).toBe('Средь шумного бала');
		expect(validateRecord(stored, 'x', LATER).record.publishedPoem).toBe(poet);
		expect(fieldsFromRecord(stored).publishedPoem).toBe(poet);
		expect(fieldsFromRecord(stored).inputText).toBe('Средь шумного бала');
	});

	it('is dropped from the stored record when the Poem is cleared', () => {
		const record = { ...emptySongRecord('x', NOW), publishedPoem: poet };

		expect('publishedPoem' in recordFromFields(record, { ...fieldsFromRecord(record), publishedPoem: '' })).toBe(false);
	});

	it('marks a non-string as malformed and does not carry it', () => {
		const result = validateRecord({ publishedPoem: 7 }, 'x', NOW);

		expect(result.reason).toBe('malformed');
		expect(result.record.publishedPoem).toBeUndefined();
	});

	it('an existing song keeps its text as the sung text and starts with an empty Poem (ruling default 3)', () => {
		const old = validateRecord({ ...seededRecord() }, 'test-song', LATER).record;

		expect(fieldsFromRecord(old).inputText).toBe('Я тебя любил');
		expect(fieldsFromRecord(old).publishedPoem).toBe('');
	});
});

describe('where the poem came from (poem library, build 1)', () => {
	const source = { id: '0127a63ffe', work: '0127a63f', poemHash: 'a97f2074', start: 0, end: 375, answered: false, edited: false };

	it('is absent by default, loads as null, and a song without one writes none back', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);

		expect(fields.poemSource).toBeNull();
		expect('poemSource' in recordFromFields(record, fields)).toBe(false);
	});

	it('round-trips through the record and the validator, beside the poem', () => {
		const base = { ...emptySongRecord('x', NOW), poem: 'Дайте бокалы' };
		const stored = recordFromFields(base, { ...fieldsFromRecord(base), publishedPoem: 'Дайте бокалы!', poemSource: source });

		expect(stored.poemSource).toEqual(source);
		expect(stored.publishedPoem).toBe('Дайте бокалы!');
		expect(validateRecord(JSON.parse(JSON.stringify(stored)), 'x', LATER)).toEqual({ record: expect.objectContaining({ poemSource: source }) });
		expect(fieldsFromRecord(stored).poemSource).toEqual(source);
	});

	it('keeps every flag as it was: answered, edited, and both', () => {
		for (const flags of [{ answered: true, edited: false }, { answered: true, edited: true }, { answered: false, edited: false }]) {
			const base = emptySongRecord('x', NOW);
			const stored = recordFromFields(base, { ...fieldsFromRecord(base), poemSource: { ...source, ...flags } });
			expect(fieldsFromRecord(validateRecord(JSON.parse(JSON.stringify(stored)), 'x', LATER).record).poemSource).toEqual({ ...source, ...flags });
		}
	});

	it('is dropped from the stored record when the poem is the singer’s own again (the field is null)', () => {
		const record = { ...emptySongRecord('x', NOW), poemSource: source };

		expect('poemSource' in recordFromFields(record, { ...fieldsFromRecord(record), poemSource: null })).toBe(false);
	});

	it('stores no title and no author: they are looked up by work', () => {
		const base = emptySongRecord('x', NOW);
		const stored = recordFromFields(base, { ...fieldsFromRecord(base), poemSource: source });

		expect(Object.keys(stored.poemSource!).sort()).toEqual(['answered', 'edited', 'end', 'id', 'poemHash', 'start', 'work']);
	});

	it('does not share the object with the page state: a change to one is not a change to the other', () => {
		const record = { ...emptySongRecord('x', NOW), poemSource: source };
		const fields = fieldsFromRecord(record);

		expect(fields.poemSource).not.toBe(record.poemSource);
		const stored = recordFromFields(record, fields);
		expect(stored.poemSource).not.toBe(fields.poemSource);
	});

	it('marks a source the card could not have written as malformed and does not carry it, keeping the poem', () => {
		for (const bad of [
			7,
			'x',
			{ ...source, id: '' },
			{ ...source, work: 3 },
			{ ...source, poemHash: undefined },
			{ ...source, start: -1 },
			{ ...source, start: 1.5 },
			{ ...source, end: source.start },
			{ ...source, answered: 'yes' },
			{ ...source, edited: undefined },
		]) {
			const result = validateRecord({ publishedPoem: 'Дайте бокалы!', poemSource: bad }, 'x', NOW);
			expect(result.reason, JSON.stringify(bad)).toBe('malformed');
			expect(result.record.poemSource, JSON.stringify(bad)).toBeUndefined();
			expect(result.record.publishedPoem, JSON.stringify(bad)).toBe('Дайте бокалы!');
		}
	});

	it('an existing song, saved before this field, loads whole with no source', () => {
		const old = validateRecord({ ...seededRecord(), publishedPoem: 'Я тебя любил' }, 'test-song', LATER);

		expect(old.reason).toBeUndefined();
		expect(fieldsFromRecord(old.record).poemSource).toBeNull();
	});

	it('the record schema stays 1', () => {
		expect(emptySongRecord('x', NOW).schema).toBe(1);
		expect(RECORD_SCHEMA).toBe(1);
	});

	it('survives a save and a load through the library', async () => {
		const driver = createMemoryDriver();
		const library = new Library(driver, () => LATER);
		const base = emptySongRecord('song-p', NOW);
		await library.save(recordFromFields(base, { ...fieldsFromRecord(base), publishedPoem: 'Дайте бокалы!', poemSource: source }));

		const loaded = await driver.load('song-p');
		expect(loaded.record.poemSource).toEqual(source);
	});
});

describe('the glosses on the poem\'s own words (row 109)', () => {
	const rows: GlossRow[] = [['0-1', 'noisy', 'шумного', 'en']];

	it('are absent by default and a song without them writes none back', () => {
		const record = emptySongRecord('x', NOW);
		const fields = fieldsFromRecord(record);
		expect(fields.publishedGlosses.size).toBe(0);
		expect('publishedGlosses' in recordFromFields(record, fields)).toBe(false);
	});

	it('round-trip through the record, the validator, and back to the page\'s maps', () => {
		const base = emptySongRecord('x', NOW);
		const fields = {
			...fieldsFromRecord(base),
			publishedGlosses: new Map([['0-1', { en: 'noisy' }]]),
			publishedGlossAnchors: new Map([['0-1', 'шумного']]),
		};
		const stored = recordFromFields(base, fields);
		expect(stored.publishedGlosses).toEqual(rows);
		const validated = validateRecord(JSON.parse(JSON.stringify(stored)), 'x', LATER);
		expect(validated.reason).toBeUndefined();
		expect(validated.record.publishedGlosses).toEqual(rows);
		const back = fieldsFromRecord(validated.record);
		expect([...back.publishedGlosses]).toEqual([['0-1', { en: 'noisy' }]]);
		expect([...back.publishedGlossAnchors]).toEqual([['0-1', 'шумного']]);
	});

	it('keep the sung text\'s glosses apart from the poem\'s', () => {
		const base = { ...emptySongRecord('x', NOW), glosses: [['0-0', 'sung', 'слово', 'en']] as GlossRow[] };
		const stored = recordFromFields(base, { ...fieldsFromRecord(base), publishedGlosses: new Map([['0-0', { en: 'poet' }]]), publishedGlossAnchors: new Map([['0-0', 'слово']]) });
		expect(stored.glosses).toEqual([['0-0', 'sung', 'слово', 'en']]);
		expect(stored.publishedGlosses).toEqual([['0-0', 'poet', 'слово', 'en']]);
	});

	it('drops a malformed row and marks a non-array malformed', () => {
		expect(validateRecord({ publishedGlosses: [['0-0', 'x', '']] }, 'x', NOW).record.publishedGlosses).toBeUndefined();
		const bad = validateRecord({ publishedGlosses: 'no' }, 'x', NOW);
		expect(bad.reason).toBe('malformed');
		expect(bad.record.publishedGlosses).toBeUndefined();
	});
});

describe('validateRecord', () => {
	it('accepts a whole record unchanged', () => {
		const record = seededRecord();

		const result = validateRecord(record, 'test-song', LATER);

		expect(result.reason).toBeUndefined();
		expect(result.record).toEqual(record);
	});

	/**
	 * N.59 step 7 found that `source` was never carried through this function at
	 * all. Two things depended on it and neither worked across a reload: the
	 * chimera warning's stored fingerprint (N.67 step 4a), and the clef and key
	 * a photographed page was read with. These tests exist so it cannot go
	 * silently missing again.
	 */
	it('carries the source provenance through, which it did not before N.59', () => {
		const source = {
			fileName: 'kabalevsky.musx',
			byteLength: 145513,
			importedAt: NOW,
			contentHash: 'abc123',
			fingerprint: 'fp-90',
		};

		const result = validateRecord({ source }, 'test-song', NOW);

		expect(result.reason).toBeUndefined();
		expect(result.record.source).toEqual({ ...source, page: null });
	});

	it('carries a photographed page\'s clef, key, and octave', () => {
		const page = {
			clef: { sign: 'G', line: 2 },
			octaveChange: -1,
			fifths: 7,
			originalName: 'IMG_5042.HEIC',
			originalHash: 'b0c91c1c',
			staffSpace: [21],
		};

		const result = validateRecord(
			{ source: { fileName: 'page.png', byteLength: 828495, importedAt: NOW, contentHash: 'h', fingerprint: 'f', page } },
			'test-song',
			NOW,
		);

		expect(result.record.source?.page).toEqual(page);
	});

	it('drops a half-read page rather than inventing an answer the singer never gave', () => {
		const result = validateRecord(
			{
				source: {
					fileName: 'page.png',
					byteLength: 1,
					importedAt: NOW,
					contentHash: 'h',
					fingerprint: 'f',
					// No clef: a half-kept answer would be read back as confident.
					page: { octaveChange: -1, fifths: 7 },
				},
			},
			'test-song',
			NOW,
		);

		expect(result.record.source?.page).toBeNull();
		expect(result.record.source?.fileName).toBe('page.png');
	});

	it('reports a source it cannot read, and keeps the rest of the record', () => {
		const result = validateRecord({ poem: 'Если', source: { fileName: 7 } }, 'test-song', NOW);

		expect(result.reason).toBe('malformed');
		expect(result.record.source).toBeNull();
		expect(result.record.poem).toBe('Если');
	});

	it('replaces a record that is not an object at all', () => {
		expect(validateRecord('nonsense', 'test-song', NOW).reason).toBe('malformed');
		expect(validateRecord(null, 'test-song', NOW).record.poem).toBe('');
		expect(validateRecord([1, 2], 'test-song', NOW).reason).toBe('malformed');
	});

	it('keeps the fields it can read and reports the ones it cannot', () => {
		const result = validateRecord(
			{ poem: 'Если', metadata: { title: 42 }, pairings: 'not a map' },
			'test-song',
			NOW,
		);

		expect(result.reason).toBe('malformed');
		expect(result.record.poem).toBe('Если');
		expect(result.record.metadata.title).toBe('');
		expect(result.record.pairings).toEqual({});
	});

	it('does not report a record that is merely missing optional fields', () => {
		const result = validateRecord({ poem: 'Если' }, 'test-song', NOW);

		expect(result.reason).toBeUndefined();
		expect(result.record.poem).toBe('Если');
	});

	it('discards a provenance tag that names no metadata field', () => {
		const result = validateRecord({ fromScore: ['title', 'nonsense'] }, 'test-song', NOW);

		expect(result.record.fromScore).toEqual(['title']);
	});

	it('keeps the id it was given when the record carries none', () => {
		expect(validateRecord({}, 'test-song', NOW).record.id).toBe('test-song');
	});
});

describe('Library', () => {
	it('stamps updatedAt on every save, and leaves createdAt alone', async () => {
		const driver = createMemoryDriver();
		const library = new Library(driver, () => LATER);
		const record = seededRecord();

		await library.save(record);

		const loaded = await driver.load('test-song');
		expect(loaded.record.updatedAt).toBe(LATER);
		expect(loaded.record.createdAt).toBe(NOW);
	});

	it('turns a driver that throws into a reported failure, not a crash', async () => {
		const throwing: StorageDriver = {
			kind: 'memory',
			load: async () => {
				throw new Error('driver exploded');
			},
			save: async () => {
				throw new Error('driver exploded');
			},
			loadSource: async () => null,
		};
		const library = new Library(throwing, () => NOW);

		expect(await library.save(seededRecord())).toEqual({ ok: false, reason: 'write-failed' });
		const loaded = await library.load('test-song');
		expect(loaded.reason).toBe('read-failed');
		expect(loaded.record.poem).toBe('');
	});

	it('prefers the driver’s own reason over the validator’s', async () => {
		const noStorage: StorageDriver = {
			kind: 'legacy',
			load: async (id) => ({ record: emptySongRecord(id, NOW), reason: 'no-storage' }),
			save: async () => ({ ok: false, reason: 'no-storage' }),
			loadSource: async () => null,
		};

		// An empty record from a browser with no storage is not a malformed
		// record, and telling the singer it was malformed would be a lie.
		expect((await new Library(noStorage, () => NOW).load('test-song')).reason).toBe('no-storage');
	});

	it('validates what the driver hands back, however it was stored', async () => {
		const rotten: StorageDriver = {
			kind: 'memory',
			load: async () => ({ record: { poem: 'Если', pairings: 7 } as unknown as SongRecord }),
			save: async () => ({ ok: true }),
			loadSource: async () => null,
		};

		const loaded = await new Library(rotten, () => NOW).load('test-song');

		expect(loaded.reason).toBe('malformed');
		expect(loaded.record.poem).toBe('Если');
	});
});

describe('the save cadence', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('folds a burst of changes into one write', async () => {
		const run = vi.fn(async () => {});
		const scheduler = createSaveScheduler(run, { delayMs: 800, maxWaitMs: 5000 });

		scheduler.schedule();
		vi.advanceTimersByTime(200);
		scheduler.schedule();
		vi.advanceTimersByTime(200);
		scheduler.schedule();
		expect(run).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(800);
		expect(run).toHaveBeenCalledTimes(1);
	});

	it('checkpoints under continuous activity rather than never writing', async () => {
		const run = vi.fn(async () => {});
		const scheduler = createSaveScheduler(run, { delayMs: 800, maxWaitMs: 5000 });

		// A change every 400 ms would reset the trailing timer forever. The
		// ceiling is what stops a singer typing for ten minutes from having
		// written nothing at all.
		for (let elapsed = 0; elapsed < 5000; elapsed += 400) {
			scheduler.schedule();
			await vi.advanceTimersByTimeAsync(400);
		}

		expect(run).toHaveBeenCalledTimes(1);
	});

	it('writes immediately on flush, with no timer left behind', async () => {
		const run = vi.fn(async () => {});
		const scheduler = createSaveScheduler(run, { delayMs: 800, maxWaitMs: 5000 });

		scheduler.schedule();
		await scheduler.flush();
		expect(run).toHaveBeenCalledTimes(1);

		await vi.advanceTimersByTimeAsync(5000);
		expect(run).toHaveBeenCalledTimes(1);
	});

	it('does nothing on flush when nothing changed', async () => {
		const run = vi.fn(async () => {});

		await createSaveScheduler(run, {}).flush();

		expect(run).not.toHaveBeenCalled();
	});

	it('never drops a change that arrived while a write was in flight', async () => {
		const releases: Array<() => void> = [];
		const run = vi.fn(() => new Promise<void>((resolve) => void releases.push(resolve)));
		const scheduler = createSaveScheduler(run, { delayMs: 800, maxWaitMs: 5000 });

		scheduler.schedule();
		const first = scheduler.flush();
		expect(run).toHaveBeenCalledTimes(1);

		// The singer clicks another note while the write is still going.
		scheduler.schedule();
		releases[0]();
		for (let i = 0; i < 5; i += 1) await Promise.resolve();

		// The second write starts off the back of the first, without waiting
		// for a timer: the change is carried, not dropped and not delayed.
		expect(run).toHaveBeenCalledTimes(2);
		releases[1]();
		await first;
	});

	it('drops pending timers on dispose without writing', async () => {
		const run = vi.fn(async () => {});
		const scheduler = createSaveScheduler(run, { delayMs: 800, maxWaitMs: 5000 });

		scheduler.schedule();
		scheduler.dispose();
		await vi.advanceTimersByTimeAsync(5000);

		expect(run).not.toHaveBeenCalled();
	});
});

/* ── The chimera warning, N.67 step 4a ──────────────────────────── */

describe('arrivalDecision', () => {
	const fp = (s: string) => s.padEnd(64, '0');

	it('attaches the first score a song has ever had', () => {
		// Nothing to be different from, and nothing to lose.
		expect(arrivalDecision({ storedFingerprint: null, incomingFingerprint: fp('a'), orphanCount: 0, otherWords: false })).toBe('attach');
		expect(arrivalDecision({ storedFingerprint: undefined, incomingFingerprint: fp('a'), orphanCount: 9, otherWords: false })).toBe('attach');
	});

	it('attaches a re-export of the same music without a word', () => {
		// Different bytes, same notes at the same positions, same fingerprint
		// (design §2.4). The commonest legitimate re-upload of all.
		expect(arrivalDecision({ storedFingerprint: fp('a'), incomingFingerprint: fp('a'), orphanCount: 0, otherWords: false })).toBe('attach');
	});

	it('attaches a CORRECTED NOTE without a word, which is §2.4 kept', () => {
		// A corrected pitch breaks the fingerprint but keeps every event's
		// measure and position, so nothing is orphaned. §2.4 promises this case
		// is fine, and the orphan condition is what keeps that promise.
		expect(arrivalDecision({ storedFingerprint: fp('a'), incomingFingerprint: fp('b'), orphanCount: 0, otherWords: false })).toBe('attach');
	});

	it('attaches a TRANSPOSED edition without a word', () => {
		// Every pitch changes, every position survives, so no orphans. This is
		// why the rule does not test pitches: in vocal repertoire a transposition
		// is a common re-upload and the placements must survive it untouched.
		expect(arrivalDecision({ storedFingerprint: fp('transposed'), incomingFingerprint: fp('orig'), orphanCount: 0, otherWords: false })).toBe('attach');
	});

	it('ASKS when the music differs and a placement would be orphaned', () => {
		// A different piece. This is the chimera the warning exists to end.
		expect(arrivalDecision({ storedFingerprint: fp('a'), incomingFingerprint: fp('b'), orphanCount: 1, otherWords: false })).toBe('ask');
		expect(arrivalDecision({ storedFingerprint: fp('a'), incomingFingerprint: fp('b'), orphanCount: 40, otherWords: false })).toBe('ask');
	});

	it('ASKS when the music differs and its words are another song’s, though nothing is orphaned', () => {
		const words = { incomingFingerprint: fp('b'), orphanCount: 0, otherWords: true };
		expect(arrivalDecision({ storedFingerprint: fp('a'), ...words })).toBe('ask');
		expect(arrivalDecision({ storedFingerprint: fp('b'), ...words })).toBe('attach');
		expect(arrivalDecision({ storedFingerprint: null, ...words })).toBe('attach');
	});

	it('never asks on a matching fingerprint, whatever the orphan count', () => {
		// Same music cannot be a different piece, so orphans there are drift,
		// which the drawer already reports without a dialog.
		expect(arrivalDecision({ storedFingerprint: fp('a'), incomingFingerprint: fp('a'), orphanCount: 12, otherWords: false })).toBe('attach');
	});
});

describe('fields a newer Ilya wrote (the rollback patch, 2026-12-10, merged from main)', () => {
	const later = {
		...emptySongRecord('s1', '2026-12-10T00:00:00.000Z'),
		poem: 'Я помню чудное мгновенье',
		futureField: { kept: true },
		transposition: { semitones: 99, fifths: 0 },
	};

	it('carries a field this build does not name through a load and a save', () => {
		const { record } = validateRecord(structuredClone(later), 's1', 'now');
		expect((record as unknown as Record<string, unknown>).futureField).toEqual({ kept: true });
		const fields = fieldsFromRecord(record);
		const saved = recordFromFields(record, { ...fields, inputText: `${fields.inputText}\nПередо мной` }) as unknown as Record<string, unknown>;
		expect(saved.futureField).toEqual({ kept: true });
	});

	it('never carries a field it validates raw: a key the ruler could not offer is still dropped', () => {
		const { record, reason } = validateRecord(structuredClone(later), 's1', 'now');
		expect(reason).toBe('malformed');
		expect(record.transposition).toBeUndefined();
	});

	it('leaves a record from this build exactly as before', () => {
		const own = { ...emptySongRecord('s2', 'now'), poem: 'вода' };
		const { record } = validateRecord(structuredClone(own), 's2', 'now');
		expect(Object.keys(record).sort()).toEqual(Object.keys(own).sort());
	});
});
