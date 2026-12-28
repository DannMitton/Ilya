import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, ingested, songPage } from '../song-page.support';
import type { IngestedScore } from './ingestion/ingest';
import { PoemJoin, poemJoin } from '$lib/text/poem-join.svelte';
import { joinDeps } from '$lib/text/poem-join-lend';
import { wordLine, wordLineText } from './word-line';

const letters = (text: string) => text.toLowerCase().replace(/[^а-яёѣіѵъь]/gu, '');

let sunless: { score: IngestedScore; file: File };
/** The same notes without their words. */
let wordless: { score: IngestedScore; file: File };
/** Another song. */
let other: { score: IngestedScore; file: File };
/** Sunless 1 from another copy, a bar later, with its words and without them. */
let shifted: { score: IngestedScore; file: File };
let shiftedWordless: { score: IngestedScore; file: File };

beforeAll(async () => {
	loadBlurbData();
	loadShippedDictionary();
	sunless = await fixture('sunless-01-engraved.musicxml');
	other = await fixture('tchaikovsky-op38-3-voice.musicxml');
	const bare = (xml: string) => xml.replace(/<lyric[\s\S]*?<\/lyric>/g, '');
	const xml = await sunless.file.text();
	wordless = await ingested(bare(xml), 'wordless.musicxml');
	const [first] = /<measure[\s\S]*?<\/measure>/.exec(xml)!;
	const later = xml.replace(first, () => first.replace(/<note[\s\S]*<\/note>/, '<note><rest measure="yes"/><duration>4</duration><voice>1</voice></note>') + first);
	shifted = await ingested(later, 'cleaner.musicxml');
	shiftedWordless = await ingested(bare(later), 'cleaner-wordless.musicxml');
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

	it('asks before other music takes the notes that hold placements', async () => {
		const { questions, arrival } = await replacing(other);
		expect(questions.current?.answers).toHaveLength(3);
		expect(arrival.score).toBe(sunless.score);
	});

	/* None of these songs has a syllable that would lose its note, so only the words can say that the music is another song's (found in the song trial, 2026-12-26). */
	it.each([
		['nothing placed', () => sunless, () => other, () => {}],
		['Lyrics empty, and a poem', () => sunless, () => other, (at: ReturnType<typeof songPage>) => {
			at.entry.setLyrics('');
			at.entry.editPoem(wordLineText(wordLine(sunless.score.result.score)));
		}],
		['words typed beside a score that had none', () => wordless, () => other, (at: ReturnType<typeof songPage>) => at.entry.setLyrics(wordLineText(wordLine(sunless.score.result.score)))],
	])('asks before a score with other words joins a song whose syllables lose nothing: %s', async (_, held, next, words) => {
		const { page, questions, arrival, replaced } = await unplaced(held(), next(), words);
		expect(questions.current?.body).toContain('its poem, its lyrics,');
		expect(arrival.score).toBe(held().score);
		press(questions, 0);
		await replaced();
		expect(letters(page.doc.inputText)).toBe(letters(wordLineText(wordLine(next().score.result.score))));
		expect(page.doc.publishedPoem).toBe('');
	});

	it.each([
		['another copy of the song', () => shifted, () => {}],
		['a copy without words', () => shiftedWordless, () => {}],
		['a song set to words of the singer’s own', () => shifted, (at: ReturnType<typeof songPage>) => at.entry.setLyrics(wordLineText(wordLine(other.score.result.score)))],
	])('asks nothing where the words do not say it is another song: %s', async (_, next, words) => {
		const { questions, arrival, replaced } = await unplaced(sunless, next(), words);
		await replaced();
		expect(questions.current).toBeNull();
		expect(arrival.score).toBe(next().score);
	});

	it('asks nothing about the first score of a song that holds only a poem', async () => {
		const { page, questions, entry, arrival } = songPage();
		entry.editPoem(wordLineText(wordLine(other.score.result.score)));
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(questions.current).toBeNull();
		expect(arrival.score).toBe(sunless.score);
		expect(page.doc.publishedPoem).not.toBe('');
	});

	it('leaves a song that was opened meanwhile alone', async () => {
		const { page, arrival } = songPage();
		page.switching = true;
		await arrival.receive(sunless.score, sunless.file, 'upload');
		expect(arrival.score).toBeNull();
		expect(page.log).toEqual([]);
	});
});

/** A song with a score and words, none of them placed, and another score dropped on it. */
async function unplaced(held: { score: IngestedScore; file: File }, next: { score: IngestedScore; file: File }, words: (at: ReturnType<typeof songPage>) => void) {
	const at = songPage();
	await at.arrival.receive(held.score, held.file, 'upload');
	words(at);
	at.page.doc.pairings = {};
	at.page.log.length = 0;
	await at.arrival.receive(next.score, next.file, 'upload');
	return { ...at, replaced: () => vi.waitFor(() => expect(at.page.log).toContain('arrived')) };
}

/** A song holding Sunless 1, and another score dropped on it: the question is open. */
async function replacing(next: { score: IngestedScore; file: File }, before: (at: ReturnType<typeof songPage>) => void = () => {}) {
	const at = songPage();
	await at.arrival.receive(sunless.score, sunless.file, 'upload');
	before(at);
	at.page.log.length = 0;
	await at.arrival.receive(next.score, next.file, 'upload');
	return { ...at, replaced: () => vi.waitFor(() => expect(at.page.log).toContain('arrived')) };
}

describe('the old words, when a new score replaces the song', () => {
	it('go where they do not match, with all that was written on them, and the new score’s words come in', async () => {
		const { page, questions, seated, seats, undo, replaced } = await replacing(other, ({ page, entry, undo }) => {
			entry.editPoem('Комнатка тесная, тихая, милая');
			page.doc.poemSource = { id: 'a', work: 'a', poemHash: '', start: 0, end: 1, answered: true, edited: false };
			page.doc.publishedGlosses = page.doc.glossOverrides = new Map([['0-0', { text: 'room' } as never]]);
			page.doc.publishedGlossAnchors = page.doc.glossAnchors = new Map([['0-0', 'Комнатка']]);
			for (const marks of [page.doc.lyricsMarks, page.doc.poemMarks]) marks.assignStress('0-0', {}, 1, 'user' as never);
			undo.push({ kind: 'text', key: 'loupe.undo.placed' });
		});
		expect(questions.current?.body).toContain('its poem, its lyrics,');
		press(questions, 0);
		await replaced();
		const { doc } = page;
		expect(letters(doc.inputText)).toBe(letters(wordLineText(wordLine(other.score.result.score))));
		expect(seated().slice(0, 4)).toEqual(['Средь', 'шум', 'но', 'го']);
		expect(seats.orphaned).toBe(0);
		expect([doc.publishedPoem, doc.poemSource, doc.lyricsMarked]).toEqual(['', null, false]);
		expect([doc.publishedGlosses.size, doc.publishedGlossAnchors.size, doc.glossAnchors.size, doc.poemMarks.stress.size]).toEqual([0, 0, 0, 0]);
		expect(undo.undoStack).toEqual([]);
	});

	it('stay where they match, though the old scan misread some, and are set under the new score’s notes', async () => {
		const { page, questions, seated, replaced } = await replacing(shifted, ({ page, entry }) => {
			entry.setLyrics(page.doc.inputText.replace('тесная', 'теснал').replace('глубокая', 'глу бокая'));
			entry.editPoem('Комнатка тесная');
		});
		const words = page.doc.inputText;
		expect(questions.current?.body).not.toContain('its poem');
		press(questions, 0);
		await replaced();
		expect(page.doc.inputText).toBe(words);
		expect(page.doc.publishedPoem).toBe('Комнатка тесная');
		expect(page.log).not.toContain('words cleared');
		expect(seated().slice(0, 3)).toEqual(['Ком', 'нат', 'ка']);
		expect(letters(seated().join(''))).toBe(letters(words));
	});

	it.each([
		['Keep the words', 1, false],
		['Clear the words', 0, true],
	])('are the singer’s to judge where the new score has none: %s', async (label, at, cleared) => {
		const { page, questions, arrival, seated, replaced } = await replacing(shiftedWordless);
		const words = page.doc.inputText;
		expect(questions.current?.body).not.toContain('its poem');
		press(questions, 0);
		await vi.waitFor(() => expect(questions.current?.title).toBe('Keep your words?'));
		expect(arrival.score).toBe(sunless.score);
		expect(questions.current?.answers[at].label).toBe(label);
		press(questions, at);
		await replaced();
		expect(page.doc.inputText).toBe(cleared ? '' : words);
		expect(seated().length > 0).toBe(!cleared);
	});

	it('stay, and the song with them, where the singer keeps this song', async () => {
		const { page, questions, arrival, seated } = await replacing(other);
		const before = [page.doc.inputText, ...seated()];
		press(questions, 2);
		expect([page.doc.inputText, ...seated()]).toEqual(before);
		expect(arrival.score).toBe(sunless.score);
	});

	it.each([
		['another song', () => other],
		['another copy of the song', () => shifted],
	])('takes the old score’s corrections with it: %s', async (_, next) => {
		const ids = new Set(next().score.result.score.vocalLine.map((ev) => ev.id));
		const shared = sunless.score.result.score.vocalLine.find((ev) => ev.type === 'note' && ids.has(ev.id))!.id;
		const { page, questions, replaced } = await replacing(next(), ({ page }) => (page.doc.corrections = { [shared]: { deleted: true } }));
		expect(page.doc.corrections).toHaveProperty(shared);
		press(questions, 0);
		await replaced();
		expect(page.doc.corrections).toEqual({});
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

describe('a saved scan that a newer reader has read again', () => {
	/** The same notes, «Вот» not read. */
	const later = async () => {
		const xml = await sunless.file.text();
		return ingested(xml.replace(/<lyric(?:(?!<\/lyric>)[\s\S])*>Вот<[\s\S]*?<\/lyric>/u, ''), 'again.musicxml');
	};

	it('takes the new places where nobody has touched the song, and keeps the old ones where the singer corrected a note', async () => {
		const again = await later();
		const opened = async (corrected: boolean) => {
			const { page, arrival } = songPage();
			await arrival.receive(sunless.score, sunless.file, 'upload');
			const saved = { ...page.doc.pairings };
			if (corrected) page.doc.corrections = { [Object.keys(saved)[2]]: { pitch: { step: 'C', octave: 5, alter: 0 } } } as typeof page.doc.corrections;
			await arrival.receive({ ...again.score, before: sunless.score }, again.file, 'restore');
			return { saved, now: page.doc.pairings };
		};
		const free = await opened(false);
		expect(free.now).not.toEqual(free.saved);
		const hers = await opened(true);
		expect(hers.now).toEqual(hers.saved);
	});

	it('takes them too where the poem joined words read in pieces, and not where the singer then changed one thing', async () => {
		// The score divides two words in two: «не проглядная», «без ответная».
		const again = await later();
		const poem = wordLineText(wordLine(sunless.score.result.score)).replace('не проглядная', 'непроглядная').replace('без ответная', 'безответная').replace(/([.,;]) /gu, '$1\n');
		const opened = async (change: (at: ReturnType<typeof songPage>, join: PoemJoin) => void) => {
			const at = songPage();
			const { page, entry, arrival, transcriber } = at;
			await arrival.receive(sunless.score, sunless.file, 'upload');
			const read = page.doc.inputText;
			page.doc.publishedPoem = poem;
			entry.layInPoemLines('paste');
			const join = new PoemJoin();
			join.attach({
				...joinDeps({ doc: () => page.doc, setLyrics: (text) => entry.setLyrics(text), ingested: () => arrival.score, scoreText: () => read, lines: () => transcriber.lines, pairings: () => page.doc.pairings, ready: () => true, hasScan: () => true }),
				silent: true,
			});
			join.run();
			expect(read).toContain('не проглядная');
			expect(page.doc.inputText).toContain('непроглядная');
			change(at, join);
			transcriber.flush();
			const saved = { text: page.doc.inputText, pairings: { ...page.doc.pairings } };
			const schedule = vi.spyOn(poemJoin, 'schedule').mockClear();
			await arrival.receive({ ...again.score, before: sunless.score }, again.file, 'restore');
			return { saved, now: { text: page.doc.inputText, pairings: page.doc.pairings }, joins: schedule.mock.calls.length > 0 };
		};
		const free = await opened(() => {});
		expect(free.joins).toBe(true);
		expect(free.now.text).not.toBe(free.saved.text);
		for (const change of [
			(_, join) => join.revert(),
			({ page }) => (page.doc.pairings = Object.fromEntries(Object.entries(page.doc.pairings).slice(1))),
			({ page, entry }) => entry.setLyrics(page.doc.inputText.replace('сомнения', 'сомненья')),
			({ page, entry }) => entry.setLyrics(page.doc.inputText.replace('\n', ' ')),
			({ page }) => (page.doc.publishedPoem = page.doc.publishedPoem.replace('сомнения', 'сомненья')),
		] as ((at: ReturnType<typeof songPage>, join: PoemJoin) => void)[]) {
			const hers = await opened(change);
			expect(hers.joins).toBe(false);
			expect(hers.now).toEqual(hers.saved);
		}
	});
});
