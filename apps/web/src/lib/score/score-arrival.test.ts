import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, ingested, songPage } from '../song-page.support';
import type { IngestedScore } from './ingestion/ingest';

const letters = (text: string) => text.toLowerCase().replace(/[^а-яёѣіѵъь]/gu, '');

let sunless: { score: IngestedScore; file: File };
/** The same notes without their words. */
let wordless: { score: IngestedScore; file: File };

beforeAll(async () => {
	loadBlurbData();
	loadShippedDictionary();
	sunless = await fixture('sunless-01-engraved.musicxml');
	const xml = (await sunless.file.text()).replace(/<lyric[\s\S]*?<\/lyric>/g, '');
	wordless = await ingested(xml, 'wordless.musicxml');
});

const press = (questions: ReturnType<typeof songPage>['questions'], at: number) => questions.answer(questions.current!.answers[at]);

describe('a score arrives', () => {
	it('is stored first, stands on the page, gives its header, and then its words', async () => {
		const { page, arrival, seated, seats } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(page.log).toEqual(['notices', 'header, stored: true', 'lyrics', 'words arrived', 'arrived']);
		expect(arrival.score).toBe(sunless.score);
		expect(page.doc.inputText).not.toBe('');
		expect(letters(seated().join(''))).toBe(letters(page.doc.inputText));
		expect(seats.orphaned).toBe(0);
		expect(page.doc.seatedText).toBe(page.doc.inputText);
	});

	it('never writes over the singer’s own words', async () => {
		const { page, entry, arrival } = songPage();
		entry.setLyrics('мой голос для тебя');
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(page.doc.inputText).toBe('мой голос для тебя');
		expect(page.log).not.toContain('words arrived');
	});

	it('sets words that came before it, and words that come after it', async () => {
		const before = songPage();
		before.entry.setLyrics('мой голос для тебя');
		await before.arrival.receive(wordless.score, wordless.file, 'upload');
		const after = songPage();
		await after.arrival.receive(wordless.score, wordless.file, 'upload');
		after.entry.setLyrics('мой голос для тебя');
		expect(before.seated().slice(0, 6).join('')).toBe('мойголосдлятебя');
		expect(after.seated()).toEqual(before.seated());
	});

	it('takes a poem that stands in Poem, where the score has no words and Lyrics is empty', async () => {
		const { page, entry, arrival, seated } = songPage();
		entry.editPoem('мой голос для тебя');
		await arrival.receive(wordless.score, wordless.file, 'upload');
		expect(page.doc.inputText).toBe('мой голос для тебя');
		expect(seated().length).toBeGreaterThan(0);
		expect(arrival.notice?.arg).toBe('wordless.musicxml');
	});

	it('sets the score’s words once the dictionary has loaded, where it had not', async () => {
		const { page, transcriber, arrival, seated } = songPage();
		page.dictionaryReady = false;
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(seated()).toEqual([]);
		page.dictionaryReady = true;
		transcriber.dictionaryArrived();
		expect(letters(seated().join(''))).toBe(letters(page.doc.inputText));
	});

	it('sends a poem printed in the scan to Poem last', async () => {
		const { page, arrival } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload', { file: new File(['scan'], 'scan.pdf'), reading: {} as never, poem: 'стихи' });
		expect(page.log[0]).toBe('scan');
		expect(page.log.at(-1)).toBe('poem to both: стихи');
		expect(page.doc.source?.fileName).toBe('scan.pdf');
	});

	it('keeps every placement when the song’s own score comes back', async () => {
		const { page, arrival, seated } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload');
		const placed = seated();
		arrival.score = null;
		page.log.length = 0;
		await arrival.receive(sunless.score, sunless.file, 'restore');
		expect(seated()).toEqual(placed);
		expect(page.log).toEqual(['notices', 'header, stored: true']);
	});
});

describe('the questions before a score is attached', () => {
	it('asks where the library knows the music, and changes nothing until the answer', async () => {
		const { page, questions, arrival } = songPage();
		page.known = [{ song: { id: 'other' }, label: 'Sunless' }];
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(questions.current?.body).toContain('Sunless');
		expect(arrival.score).toBeNull();
		expect(page.log).toEqual([]);
		press(questions, 0);
		expect(page.log).toEqual(['open other']);
	});

	it('asks before other music takes the notes that hold placements, and then replaces the whole song', async () => {
		const { page, questions, arrival, seated } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload');
		const other = await fixture('tchaikovsky-op38-3-voice.musicxml');
		await arrival.receive(other.score, other.file, 'upload');
		expect(questions.current?.answers).toHaveLength(3);
		expect(arrival.score).toBe(sunless.score);
		const words = page.doc.inputText;
		press(questions, 0);
		await vi.waitFor(() => expect(arrival.score).toBe(other.score));
		await vi.waitFor(() => expect(page.doc.source?.fileName).toBe(other.file.name));
		// Lyrics that hold any words are never written over, even where the last score filled them, and those words are not set under other music.
		expect(page.doc.inputText).toBe(words);
		expect(seated()).toEqual([]);
	});

	it('leaves a song that was opened meanwhile alone', async () => {
		const { page, arrival } = songPage();
		page.switching = true;
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(arrival.score).toBeNull();
		expect(page.log).toEqual([]);
	});
});

describe('the syllables follow the words', () => {
	it('moves each syllable with its word when a word is added before it', async () => {
		const { page, entry, arrival } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload');
		const [first, ...rest] = page.doc.inputText.split(' ');
		const third = Object.entries(page.doc.pairings).filter(([, p]) => p.kind === 'syllable')[8];
		entry.setLyrics([first, 'моя', ...rest].join(' '));
		const now = page.doc.pairings[third[0]];
		expect(now?.kind === 'syllable' && now.cyrillic).toBe(third[1].kind === 'syllable' && third[1].cyrillic);
		expect(page.doc.seatedText).toBe(page.doc.inputText);
	});

	it('keeps the older text in mind where no score is open to follow it on', async () => {
		const { page, entry, arrival } = songPage();
		await arrival.receive(sunless.score, sunless.file, 'upload');
		const set = page.doc.inputText;
		arrival.clear();
		entry.setLyrics('другое слово');
		expect(page.doc.seatedText).toBe(set);
	});
});
