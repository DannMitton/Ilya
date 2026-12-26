import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, songPage } from '../song-page.support';
import { inputViews } from './input-views.svelte';
import { ShownText } from './shown-text.svelte';

beforeAll(() => {
	loadBlurbData();
	loadShippedDictionary();
});

const words = (shown: ShownText) => shown.lines.map((line) => line.words.map((word) => word.cleanWord).join(' '));

describe('what TEXT shows', () => {
	it('is the text there is, Lyrics first', () => {
		const at = songPage();
		expect([at.shown().which, words(at.shown())]).toEqual(['lyrics', []]);
		at.entry.editPoem('стих');
		expect([at.shown().which, words(at.shown()), at.shown().differ]).toEqual(['poem', ['стих'], false]);
		at.entry.setLyrics('мой голос');
		expect([at.shown().which, words(at.shown()), at.shown().differ]).toEqual(['lyrics', ['мой голос'], true]);
	});

	it('is Poem where both are there, differ, and the singer chose it, with the words that are not sung in grey', () => {
		const at = songPage('chosen');
		at.entry.setLyrics('мой голос');
		at.entry.editPoem('мой голос для тебя');
		inputViews.witnessChoice = { chosen: 'poem' };
		expect(words(at.shown())).toEqual(['мой голос для тебя']);
		expect([...at.shown().muted]).toEqual(['0-2', '0-3']);
		expect(at.shown().marks).toBe(at.page.doc.poemMarks);
		at.entry.editPoem('Мой голос');
		expect(at.shown().which).toBe('lyrics');
		expect(at.shown().marks).toBe(at.page.doc.lyricsMarks);
	});

	it('is the score’s words where Lyrics is empty, and stores none of them', async () => {
		const at = songPage();
		at.arrival.score = (await fixture('sunless-01-engraved.musicxml')).score;
		expect(at.shown().hasLyrics).toBe(true);
		expect(words(at.shown())[0]).toMatch(/^комнатка тесная/i);
		expect([at.page.doc.inputText, at.transcriber.lines]).toEqual(['', []]);
	});

	it('lends the score’s words in the lines the placed syllables were set for, and only where the words are the same', async () => {
		const at = songPage();
		at.arrival.score = (await fixture('sunless-01-engraved.musicxml')).score;
		const oneLine = at.shown().lent;
		const inLines = oneLine.replace(/;\s*/g, ';\n');
		expect(inLines).not.toBe(oneLine);
		at.page.doc.seatedText = inLines;
		expect(at.shown().lent).toBe(inLines);
		at.page.doc.seatedText = 'другие слова';
		expect(at.shown().lent).toBe(oneLine);
	});

	it('is nothing before the dictionary is there, and nothing for a text in other letters', () => {
		const at = songPage();
		at.entry.editPoem('My voice');
		expect(words(at.shown())).toEqual([]);
		at.entry.editPoem('стих');
		at.page.dictionaryReady = false;
		expect(words(at.shown())).toEqual([]);
	});
});
