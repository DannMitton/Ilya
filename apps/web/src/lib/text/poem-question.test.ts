import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { arrivals } from '../arrival-close.svelte';
import { SongDocument } from '../library/document.svelte';
import { createMemoryDriver } from '../library/driver';
import { Library } from '../library/library';
import { emptySongRecord } from '../library/types';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, ingested, songPage } from '../song-page.support';
import type { IngestedScore } from '../score/ingestion/ingest';
import { wordLine, wordLineText } from '../score/word-line';
import { poemQuestion } from './poem-question.svelte';

/** Lermontov, «На севере диком» and «Парус». */
const PINE = 'На севере диком стоит одиноко\nНа голой вершине сосна,\nИ дремлет, качаясь, и снегом сыпучим\nОдета, как ризой, она.\nИ снится ей всё, что в пустыне далёкой,\nВ том крае, где солнца восход';
const SAIL = 'Белеет парус одинокой\nВ тумане моря голубом!..\nЧто ищет он в стране далёкой?\nЧто кинул он в краю родном?..\nИграют волны, ветер свищет,\nИ мачта гнётся и скрыпит';

let sunless: { score: IngestedScore; file: File };
let wordless: { score: IngestedScore; file: File };
let ownWords: string;

beforeAll(async () => {
	loadBlurbData();
	loadShippedDictionary();
	sunless = await fixture('sunless-01-engraved.musicxml');
	wordless = await ingested((await sunless.file.text()).replace(/<lyric[\s\S]*?<\/lyric>/g, ''), 'wordless.musicxml');
	ownWords = wordLineText(wordLine(sunless.score.result.score));
});

let songs = 0;
/** A song that holds a score, joined with the question as the page joins them. */
async function song({ score = sunless, keepsMore = true, stores = true } = {}) {
	const at = songPage(`song-${++songs}`);
	const { page, entry, arrival } = at;
	await arrival.receive(score.score, score.file, 'upload');
	const first = page.doc;
	poemQuestion.attach({
		doc: () => page.doc,
		scoreText: () => (arrival.score ? wordLineText(wordLine(arrival.score.result.score)) : ''),
		keepsMore: () => keepsMore,
		put: entry.editPoem,
		setLyrics: entry.setLyrics,
		laid: { get: () => entry.lastLaid, set: (v) => (entry.lastLaid = v) },
		async startSong() {
			if (!stores) return;
			arrival.clear();
			page.doc = SongDocument.fromLoaded(new Library(createMemoryDriver()), { record: emptySongRecord(`${first.id}-new`, '2026-12-26T00:00:00.000Z') });
		},
	});
	return { ...at, first };
}
const kept = (doc: SongDocument) => ({ ...doc.toRecord(), updatedAt: '' });

describe('a poem of another song', () => {
	it('is asked about when it is pasted, and when it comes from a file', async () => {
		const { entry } = await song();
		entry.typePoem(PINE, 'paste');
		expect(poemQuestion.open).toBe(true);
		const other = await song();
		other.entry.poemPage(PINE);
		expect(poemQuestion.open).toBe(true);
	});

	it('moves to a song of its own, with its marks, and the first song is as it was', async () => {
		const { page, entry, first } = await song();
		entry.editPoem('Комнатка тесная');
		first.poemMarks.assignStress('0-0', {}, 1, 'user' as never);
		first.publishedGlosses = new Map([['0-0', { text: 'little room' } as never]]);
		first.publishedGlossAnchors = new Map([['0-0', 'Комнатка']]);
		const before = kept(first);
		entry.typePoem(PINE, 'paste');
		entry.typePoem(`${PINE}.`, 'typing');
		expect(poemQuestion.open).toBe(true);
		first.poemMarks.assignStress('0-1', {}, 2, 'user' as never);
		const pastes = arrivals.pastes;
		await poemQuestion.newSong();
		expect(kept(first)).toEqual(before);
		expect(page.doc).not.toBe(first);
		expect(page.doc.publishedPoem).toBe(`${PINE}.`);
		expect([...page.doc.poemMarks.stress.keys()]).toEqual(['0-1']);
		expect(page.doc.inputText).toBe('');
		expect(poemQuestion.open).toBe(false);
		expect(arrivals.pastes).toBe(pastes + 1);
	});

	it('goes past a second wrong poem to the song as it was before the first', async () => {
		const { page, entry, first } = await song();
		entry.typePoem(PINE, 'paste');
		entry.typePoem(SAIL, 'paste');
		await poemQuestion.newSong();
		expect(first.publishedPoem).toBe('');
		expect(page.doc.publishedPoem).toBe(SAIL);
	});

	it('leaves alone what the singer changed in Lyrics while the question waited', async () => {
		const { entry, first } = await song();
		entry.typePoem(PINE, 'paste');
		entry.typeLyrics(`${first.inputText} конец`, 'typing');
		entry.typePoem(`${PINE}.`, 'typing');
		await poemQuestion.newSong();
		expect(first.inputText).toMatch(/конец$/);
		expect(first.publishedPoem).toBe('');
	});

	it('is still there, and still asked about, where a new song could not be stored', async () => {
		const { page, entry, first } = await song({ stores: false });
		entry.typePoem(PINE, 'paste');
		await poemQuestion.newSong();
		expect(page.doc).toBe(first);
		expect(first.publishedPoem).toBe(PINE);
		expect(poemQuestion.open).toBe(true);
	});

	it('stays where the singer keeps it, and is not asked about again', async () => {
		const { entry, first } = await song();
		entry.typePoem(PINE, 'paste');
		poemQuestion.keep();
		expect(poemQuestion.open).toBe(false);
		expect(first.publishedPoem).toBe(PINE);
		entry.clearPoem();
		entry.typePoem(PINE, 'paste');
		entry.typePoem(PINE.replace('диком', 'тихом'), 'paste');
		expect(poemQuestion.open).toBe(false);
		entry.typePoem(SAIL, 'paste');
		expect(poemQuestion.open).toBe(true);
	});

	it('is no longer asked about once it is gone, or the right one takes its place', async () => {
		const { entry, arrival } = await song();
		entry.typePoem(PINE, 'paste');
		entry.clearPoem();
		expect(poemQuestion.open).toBe(false);
		entry.typePoem(PINE, 'paste');
		entry.typePoem(ownWords, 'paste');
		expect(poemQuestion.open).toBe(false);
		entry.typePoem(PINE, 'paste');
		arrival.clear();
		expect(poemQuestion.open).toBe(false);
	});
});

describe('no question', () => {
	it.each([
		['the score’s own poem', {}, (): string => ownWords, 'paste'],
		['a poem typed key by key', {}, (): string => PINE, 'typing'],
		['a poem too short to tell', {}, (): string => 'На севере диком стоит одиноко', 'paste'],
		['a score without words', { score: (): typeof wordless => wordless }, (): string => PINE, 'paste'],
		['a browser that keeps one song', { keepsMore: false }, (): string => PINE, 'paste'],
	] as const)('about %s', async (_, how, poem, arrivalKind) => {
		const { entry } = await song({ ...how, score: 'score' in how ? how.score() : sunless });
		entry.typePoem(poem(), arrivalKind);
		expect(poemQuestion.open).toBe(false);
	});

	it('about a poem that the singer’s own Lyrics set', async () => {
		const { entry } = await song();
		entry.setLyrics(PINE.replaceAll('\n', ' '));
		entry.typePoem(PINE, 'paste');
		expect(poemQuestion.open).toBe(false);
	});

	it('about a poem printed with the score, or one Ilya put there', async () => {
		const { entry } = await song();
		entry.poemPage(PINE, 'both', 'score');
		expect(poemQuestion.open).toBe(false);
		entry.clearPoem();
		entry.editPoem(PINE);
		expect(poemQuestion.open).toBe(false);
	});
});
