/**
 * marks-before-dictionary.test.ts: a song opens before its dictionary is in, and a word in the old spelling then reads with its old letters:
 * «рѣшеткой», where the saved mark says «решеткой». Every mark on such a word was lost with a reload, in Lyrics and in Poem (found by hand,
 * 2026-12-28). Each test starts from modules that have never held a dictionary, as a page does.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MarkRow, SongRecord } from './types';

const NOW = '2026-12-28T00:00:00.000Z';
const OLD = 'Сижу за рѣшеткой въ темницѣ сырой\nВсе та же мѣсяца тѣнь';
const user = { source: 'user-override' as const };
/** One of each kind on a word in the old spelling, and one on a word in today's. */
const ROWS: MarkRow[] = [
	['0-2', 'stress', { stressIndex: 0, stressSource: 'user-override' }, 'решеткой'],
	['1-3-1', 'yo', { ...user, to: 'ё' }, 'месяца'],
	['0-2', 'syllables', { boundaries: [2, 5] }, 'решеткой'],
	['0-4', 'spot', true, 'темнице'],
	['1-4', 'rhyme', true, 'тень'],
	['0-0', 'spot', false, 'сижу'],
];
const inOrder = (rows: readonly MarkRow[] = []) => rows.map((r) => JSON.stringify(r)).sort();

async function page() {
	vi.resetModules();
	const { SongDocument } = await import('./document.svelte');
	const { Library } = await import('./library');
	const { createMemoryDriver } = await import('./driver');
	const { emptySongRecord } = await import('./types');
	const { loadShippedDictionary } = await import('$lib/shipped-dictionary.support');
	const { wordGrid } = await import('$lib/pipeline');
	const { carryPoemEdit } = await import('$lib/text/witness-lines');
	const library = new Library(createMemoryDriver(), () => NOW);
	const open = (over: Partial<SongRecord>) =>
		SongDocument.fromLoaded(library, { record: { ...emptySongRecord('a', NOW), ...over } }, () => ({ schedule: () => {}, flush: async () => {}, isPending: () => false, dispose: () => {} }));
	return { library, open, dictionary: () => void loadShippedDictionary(), wordGrid, carryPoemEdit };
}
let at: Awaited<ReturnType<typeof page>>;
beforeEach(async () => {
	at = await page();
	vi.spyOn(console, 'info').mockImplementation(() => {});
});

describe('marks on words in the old spelling, in a song that opens before the dictionary', () => {
	it('the words read otherwise before it, which is why the marks wait', () => {
		expect(at.wordGrid(OLD)[0][2]).toBe('рѣшеткой');
		at.dictionary();
		expect(at.wordGrid(OLD)[0][2].replace('ё', 'е')).toBe('решеткой');
	});

	it.each(['lyrics', 'poem'] as const)('every kind goes on its word once the dictionary is in: %s', (side) => {
		const doc = at.open({ poem: OLD, publishedPoem: OLD, wordMarks: { [side]: ROWS } });
		const marks = side === 'lyrics' ? doc.lyricsMarks : doc.poemMarks;
		doc.placeMarks(''); // the page's effect may run early
		expect(marks.stress.size).toBe(0);
		at.dictionary();
		doc.placeMarks('');
		expect([marks.stress.size, marks.yo.size, marks.syllables.size, marks.spot.size, marks.rhyme.size]).toEqual([1, 1, 1, 2, 1]);
		expect(marks.syllables.get('0-2')).toEqual({ boundaries: [2, 5] });
		expect(marks.held).toEqual([]);
		expect(inOrder(doc.toRecord().wordMarks?.[side])).toEqual(inOrder(ROWS));
		expect(console.info).not.toHaveBeenCalled();
	});

	it('a save made while it loads, or where it never comes, writes the marks back as they were', async () => {
		const doc = at.open({ poem: OLD, publishedPoem: OLD, wordMarks: { lyrics: ROWS, poem: ROWS } });
		doc.name = 'Узник';
		expect(doc.toRecord().wordMarks).toEqual({ lyrics: ROWS, poem: ROWS });
		await at.library.save(doc.toRecord());
		expect((await at.library.load('a')).record.wordMarks).toEqual({ lyrics: ROWS, poem: ROWS });
		expect(doc.lyricsCarryWork).toBe(true); // so INPUT's field waits for the dictionary
	});

	it('an edit made while it loads moves the marks with their words, and a word that goes takes its own', () => {
		const doc = at.open({ poem: OLD, publishedPoem: OLD, wordMarks: { lyrics: ROWS, poem: ROWS } });
		const after = `Узникъ\n${OLD.replace(' въ темницѣ', '')}`;
		doc.inputText = after;
		at.carryPoemEdit(OLD, after, doc.poemMarks, new Map(), new Map());
		doc.publishedPoem = after;
		const { lyrics = [], poem = [] } = doc.toRecord().wordMarks ?? {};
		expect(lyrics).toEqual(poem);
		expect(lyrics.map((r) => r[0])).toEqual(['1-2', '2-3-1', '1-2', '2-4', '1-0']);
		at.dictionary();
		doc.placeMarks('');
		for (const marks of [doc.lyricsMarks, doc.poemMarks]) {
			expect(marks.syllables.get('1-2')).toEqual({ boundaries: [2, 5] });
			expect([...marks.spot]).toEqual([['1-0', false]]);
		}
	});

	it('the open-syllables switch, turned while it loads, takes the divisions and leaves the other marks', () => {
		const doc = at.open({ poem: OLD, wordMarks: { lyrics: ROWS } });
		doc.lyricsMarks.clearSyllables();
		at.dictionary();
		doc.placeMarks('');
		expect(doc.lyricsMarks.syllables.size).toBe(0);
		expect(doc.toRecord().wordMarks?.lyrics).toHaveLength(ROWS.length - 1);
	});

	it('a poem that is cleared while it loads takes its marks along', () => {
		const doc = at.open({ publishedPoem: OLD, wordMarks: { poem: ROWS } });
		doc.publishedPoem = '';
		at.carryPoemEdit('', OLD, doc.poemMarks, new Map(), new Map());
		doc.publishedPoem = OLD;
		at.dictionary();
		doc.placeMarks('');
		expect(doc.toRecord().wordMarks).toBeUndefined();
	});

	it('a meaning the singer gave a word of Poem outlives an edit made while it loads', () => {
		const doc = at.open({ publishedPoem: OLD });
		const kept = at.carryPoemEdit(OLD, `Узникъ\n${OLD}`, doc.poemMarks, new Map([['0-2', 'bars']]), new Map([['0-2', 'решеткой']]));
		expect([...(kept?.glosses ?? [])]).toEqual([['1-2', 'bars']]);
	});

	it.each(['typed', 'the score’s own'])('a mark made after it reopens is stored, on words that are %s', (whose) => {
		const lent = whose === 'typed' ? '' : OLD;
		const doc = at.open({ poem: lent === '' ? OLD : '', publishedPoem: OLD });
		doc.toRecord(); // the save effect's first look, before the dictionary
		doc.placeMarks(lent);
		at.dictionary();
		doc.placeMarks(lent);
		if (lent === '') doc.lyricsMarksGrid = at.wordGrid(OLD); // the transcription's own
		else doc.inputText = lent; // the first act on the score's words makes them the singer's (`claimScoreWords`)
		doc.lyricsMarks.setSyllable('0-2', { boundaries: [2, 5] });
		doc.poemMarks.setSyllable('0-2', { boundaries: [2, 5] });
		const row = ['0-2', 'syllables', { boundaries: [2, 5] }, 'решеткой'];
		expect(doc.toRecord().wordMarks).toEqual({ lyrics: [row], poem: [row] });
	});

	it('marks on the score’s own words wait for both the words and the dictionary', () => {
		const doc = at.open({ poem: '', wordMarks: { lyrics: ROWS } });
		doc.placeMarks(OLD);
		expect(inOrder(doc.toRecord().wordMarks?.lyrics)).toEqual(inOrder(ROWS));
		at.dictionary();
		doc.placeMarks('');
		expect(doc.lyricsMarks.held).toEqual(ROWS);
		doc.placeMarks(OLD);
		expect(doc.lyricsMarks.syllables.get('0-2')).toEqual({ boundaries: [2, 5] });
	});

	it('a mark that an earlier Ilya stored under the old spelling finds its word, and is stored under today’s', () => {
		const doc = at.open({ publishedPoem: OLD, wordMarks: { poem: [['0-2', 'syllables', { boundaries: [2, 5] }, 'рѣшеткой'], ['0-4', 'spot', true, 'рѣшеткой']] } });
		at.dictionary();
		doc.placeMarks('');
		expect(doc.toRecord().wordMarks?.poem).toEqual([['0-2', 'syllables', { boundaries: [2, 5] }, 'решеткой']]);
	});

	it('a song that opens with the dictionary in has its marks at once', () => {
		at.dictionary();
		const doc = at.open({ poem: OLD, wordMarks: { lyrics: ROWS } });
		expect(doc.lyricsMarks.syllables.get('0-2')).toEqual({ boundaries: [2, 5] });
	});
});
