/**
 * N.204, entry 10: one stored field has seven homes (`types.ts`, `library.ts`, `document.svelte.ts`), and one left out erases the singer's
 * work on the first save. This sends a song with every field filled through a load and a save, and asks for it back whole. The song is typed
 * `Required<SongRecord>`, so a field added to the record does not compile here until it is given a value, and does not pass until it survives.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDriver } from './driver';
import { Library, validateRecord, type SaveScheduler } from './library';
import { SongDocument } from './document.svelte';
import type { SongRecord } from './types';

const NOW = '2026-12-24T00:00:00.000Z';
const idle = (): SaveScheduler => ({ schedule: () => {}, flush: async () => {}, isPending: () => false, dispose: () => {} });

const FULL: Required<SongRecord> = {
	schema: 1,
	id: 'full',
	name: 'Every field',
	createdAt: '2026-01-01T00:00:00.000Z',
	updatedAt: NOW,
	poem: 'Я любил тебя\nМосква',
	metadata: { title: 'T', composer: 'C', poet: 'P', translator: 'Tr', opus: 'O', transcriber: 'Tx' },
	fromScore: ['title', 'composer'],
	glosses: [['0-1', 'loved', 'любил', 'en']],
	openSyllabification: true,
	pairings: { e1: { kind: 'syllable', cyrillic: 'лю', ipa: 'ʎu', vowel: 'u', origin: { lineIndex: 0, wordIndex: 1, slotIndex: 0, word: 'любил' } }, e2: { kind: 'melisma' } },
	corrections: { e1: { dots: 1 } },
	seatedText: 'Я любил',
	transposition: { semitones: -2, fifths: 3 },
	octaveReading: 'as-written',
	clefChipShown: true,
	keepChorus: true,
	tempo: { bpm: 72, beatUnit: 'quarter', beatUnitDots: 1 },
	publishedPoem: 'Я любил тебя',
	publishedGlosses: [['0-1', 'loved', 'любил', 'en']],
	poemSource: { id: 'p', work: 'w', poemHash: 'h', start: 0, end: 4, answered: true, edited: false },
	barAnswers: { bars: { '2': { kind: 'changed', fingerprint: '4/4|nhalf.0' } }, putAway: true },
	wordMarks: { lyrics: [['1-0', 'spot', true, 'москва']], poem: [['0-2', 'spot', false, 'тебя']] },
	namedBy: { name: 'Every field', by: 'singer' },
	source: { fileName: 'a.mxl', byteLength: 3, importedAt: NOW, contentHash: 'c', fingerprint: 'f', page: null },
};

let open: SongDocument | null = null;
afterEach(async () => {
	await open?.close();
	open = null;
});

describe('who gave the name', () => {
	const read = (namedBy: unknown) => validateRecord({ ...structuredClone(FULL), namedBy }, 'full', NOW);
	it('is dropped alone where it is not well formed, and the song stays', () => {
		for (const bad of ['singer', { name: 'Every field' }, { name: 'Every field', by: 'somebody' }, { name: 1, by: 'poem' }, []]) {
			const { record, reason } = read(bad);
			expect(reason).toBeUndefined();
			expect(record).toMatchObject({ name: 'Every field', poem: FULL.poem });
			expect(record.namedBy).toBeUndefined();
		}
	});
	it('is not stored once it speaks of another name', () => {
		open = SongDocument.fromLoaded(new Library(createMemoryDriver(), () => NOW), { record: structuredClone(FULL) }, idle);
		open.name = 'Another';
		expect(open.toRecord().namedBy).toBeUndefined();
	});
});

describe('a song with every field filled', () => {
	it('loads whole', () => {
		const { record, reason } = validateRecord(structuredClone(FULL), 'full', NOW);
		expect(reason).toBeUndefined();
		expect(record).toEqual(FULL);
	});

	it('comes back whole from the page that holds it', () => {
		open = SongDocument.fromLoaded(new Library(createMemoryDriver(), () => NOW), { record: structuredClone(FULL) }, idle);
		expect(open.toRecord()).toEqual(FULL);
	});
});
