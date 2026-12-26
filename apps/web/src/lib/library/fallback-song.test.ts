/**
 * fallback-song.test.ts: the one-song fallback keeps the WHOLE song.
 *
 * The fallback is what Ilya runs on while `ilya-library` cannot open. It had six keys and
 * wrote six fields, so POEM and every field added since step 0 were dropped and the save
 * still answered `ok`. The browser half is `e2e/fallback-song.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { createLegacyDriver, createMemoryDriver, LEGACY_KEYS, SONG_REST_KEY, type KeyValueStore } from './driver';
import { Library } from './library';
import { hasLegacyWork, MIGRATED_KEYS, migrateFromLocalStorage } from './migration';
import { emptySongRecord, type SongRecord } from './types';

const NOW = '2026-12-24T00:00:00.000Z';

function fakeStore(seed: Record<string, string> = {}): KeyValueStore & { map: Map<string, string> } {
	const map = new Map(Object.entries(seed));
	return {
		map,
		getItem: (key) => map.get(key) ?? null,
		setItem: (key, value) => void map.set(key, value),
		removeItem: (key) => void map.delete(key),
	};
}

/** `Required`, so a field added to `SongRecord` fails the type check until it is here too. */
function everyField(): Required<SongRecord> {
	return {
		...emptySongRecord('legacy-single-song', NOW),
		name: 'Сонет 90',
		poem: 'Я тебя любил',
		metadata: { title: 'Сонет 90', composer: 'Kabalevsky', poet: '', translator: '', opus: '', transcriber: '' },
		fromScore: ['title'],
		glosses: [['0-2', 'loved', 'любил', 'en']],
		openSyllabification: true,
		pairings: { 'm1-0-1': { kind: 'empty' } },
		corrections: { 'm1-0': { alter: 1 } } as unknown as SongRecord['corrections'],
		seatedText: 'Я тебя',
		transposition: { semitones: -2, fifths: 3 },
		octaveReading: 'bass',
		clefChipShown: true,
		keepChorus: true,
		tempo: { bpm: 72, beatUnit: 'quarter', beatUnitDots: 0 },
		publishedPoem: 'Средь шумного бала',
		publishedGlosses: [['0-0', 'amid', 'средь', 'en']],
		poemSource: { id: 'a', work: 'w', poemHash: 'h', start: 0, end: 2, answered: true, edited: false },
		barAnswers: { bars: { '7': { kind: 'matches-print', fingerprint: 'f' } } },
		wordMarks: { lyrics: [['0-2', 'rhyme', true, 'любил']] },
		namedBy: { name: 'Сонет 90', by: 'piece' },
		source: null,
	};
}

const libraryOn = (store: KeyValueStore) => new Library(createLegacyDriver(store), () => NOW, async () => {});
const move = (store: KeyValueStore, driver = createMemoryDriver()) =>
	migrateFromLocalStorage({ store, driver, newId: () => 'moved', now: () => NOW });

describe('the fallback', () => {
	it('gives back every field it was given', async () => {
		const store = fakeStore();
		expect(await libraryOn(store).save(everyField())).toEqual({ ok: true });

		const loaded = await libraryOn(store).load('legacy-single-song');

		expect(loaded.reason).toBeUndefined();
		// The dates are the one thing not kept: the library gives the song new ones.
		const { createdAt, updatedAt } = loaded.record;
		expect(loaded.record).toEqual({ ...everyField(), createdAt, updatedAt });
	});

	it('forgets a poem the singer deleted', async () => {
		const store = fakeStore();
		await libraryOn(store).save({ ...emptySongRecord('x', NOW), publishedPoem: 'Средь' });
		await libraryOn(store).save(emptySongRecord('x', NOW));

		expect(store.map.has(SONG_REST_KEY)).toBe(false);
	});

	it('takes the words an older Ilya wrote since, and keeps the poem', async () => {
		const store = fakeStore();
		await libraryOn(store).save(everyField());
		store.setItem(LEGACY_KEYS.poem, 'Мне грустно');

		const { record } = await libraryOn(store).load('x');

		expect(record.poem).toBe('Мне грустно');
		expect(record.publishedPoem).toBe('Средь шумного бала');
	});

	it('keeps the words when there is room for nothing more, and reports the failure', async () => {
		const store = fakeStore();
		const put = store.setItem;
		store.setItem = (key, value) => {
			if (key === SONG_REST_KEY) throw new DOMException('full', 'QuotaExceededError');
			put(key, value);
		};

		expect(await libraryOn(store).save(everyField())).toEqual({ ok: false, reason: 'quota-exceeded' });
		expect(store.map.get(LEGACY_KEYS.poem)).toBe('Я тебя любил');
	});
});

describe('the move into the library', () => {
	it('carries every field, then clears the keys', async () => {
		const store = fakeStore();
		await libraryOn(store).save(everyField());
		const driver = createMemoryDriver();

		expect((await move(store, driver)).kind).toBe('migrated');

		expect((await driver.load('moved')).record).toEqual({ ...everyField(), id: 'moved' });
		for (const key of MIGRATED_KEYS) expect(store.map.has(key)).toBe(false);
	});

	it('sees a poem alone as work', async () => {
		const store = fakeStore();
		await libraryOn(store).save({ ...emptySongRecord('x', NOW), publishedPoem: 'Средь' });
		expect(hasLegacyWork(store)).toBe(true);
	});

	it('does not see an emptied song as work, so no blank song appears in the list', async () => {
		const store = fakeStore();
		await libraryOn(store).save(emptySongRecord('x', NOW));
		expect(hasLegacyWork(store)).toBe(false);
	});

	it('REMOVES NOTHING when the poem did not come back out of the library', async () => {
		const store = fakeStore();
		await libraryOn(store).save(everyField());
		const driver = createMemoryDriver();
		const { load } = driver;
		driver.load = async (id) => {
			const found = await load(id);
			delete found.record.publishedPoem;
			return found;
		};

		expect((await move(store, driver)).kind).toBe('failed');
		expect(store.map.has(SONG_REST_KEY)).toBe(true);
	});

	it('REMOVES NOTHING another tab saved while the move was running', async () => {
		const store = fakeStore();
		await libraryOn(store).save(everyField());
		const driver = createMemoryDriver();
		const { save } = driver;
		driver.save = async (record, source) => {
			await libraryOn(store).save({ ...everyField(), publishedPoem: 'Мне грустно' });
			return save(record, source);
		};

		expect((await move(store, driver)).kind).toBe('migrated');
		expect((await libraryOn(store).load('x')).record.publishedPoem).toBe('Мне грустно');
	});

	it('leaves a song from a newer Ilya where it is', async () => {
		const rest = JSON.stringify({ schema: 2, publishedPoem: 'Средь' });
		const store = fakeStore({ [SONG_REST_KEY]: rest });

		expect(await move(store)).toEqual({ kind: 'failed', reason: 'newer-schema' });
		expect(store.map.get(SONG_REST_KEY)).toBe(rest);
	});
});
