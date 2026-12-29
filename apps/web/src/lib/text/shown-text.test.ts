import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, songPage } from '../song-page.support';
import { fieldSpelling } from './field-spelling.svelte';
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

	it('prints Poem in its source’s spelling where the singer chose it, and changes nothing else of a word', () => {
		const at = songPage('spelt');
		const poem = 'Гдѣ ты, звѣздочка?\n\nТучей черною, «другъ» милаго #\nКто-то все спитъ: онѣ, большія.';
		at.entry.editPoem(poem);
		const printed = () => at.shown().lines.map((line) => line.words.map((word) => word.sourceSpelling ?? word.cyrillic).join(' '));
		const modern = at.shown().lines;
		expect(printed().slice(0, 2)).toEqual(['Где ты, звёздочка?', 'Тучей чёрною, «друг» милого']);
		fieldSpelling.choosePoem('spelt', true);
		expect(printed()).toEqual(['Гдѣ ты, звѣздочка?', 'Тучей черною, «другъ» милаго', 'Кто-то все спитъ: онѣ, большія.']);
		expect(at.shown().lines.map((line) => ({ ...line, words: line.words.map(({ sourceSpelling: _, ...word }) => word) }))).toEqual(modern);
		at.entry.setLyrics('Гдѣ ты, другъ');
		expect(printed()).toEqual(['Где ты, друг']); // LYRICS stays modern
		fieldSpelling.choosePoem('spelt', false);
	});

	it('prints Lyrics in Poem’s spelling where both have the same words and the singer is on Poem, with Lyrics’ own marks', () => {
		const at = songPage('both');
		at.entry.editPoem('Гдѣ ты, звѣздочка?\nТучей черною, другъ');
		at.entry.setLyrics('где ты, звёз-доч-ка, Тучей чёрною другъ!');
		const printed = () => at.shown().lines.map((line) => line.words.map((word) => word.sourceSpelling ?? word.cyrillic).join(' '));
		const modern = at.shown().lines;
		expect(at.shown().which).toBe('lyrics');
		expect(printed()).toEqual(['где ты, звёз-доч-ка, Тучей чёрною друг!']);
		inputViews.witnessChoice = { both: 'poem' };
		fieldSpelling.choosePoem('both', true);
		expect(printed()).toEqual(['гдѣ ты, звѣз-доч-ка, Тучей черною другъ!']);
		expect([at.shown().which, at.shown().named]).toEqual(['lyrics', 'poem']);
		expect(at.shown().marks).toBe(at.page.doc.lyricsMarks);
		expect(at.shown().lines.map((line) => ({ ...line, words: line.words.map(({ sourceSpelling: _, ...word }) => word) }))).toEqual(modern);
		inputViews.witnessChoice = { both: 'lyrics' };
		expect(printed()).toEqual(['где ты, звёз-доч-ка, Тучей чёрною друг!']); // LYRICS and its page stay modern
		expect(at.shown().named).toBe('lyrics');
		fieldSpelling.choosePoem('both', false);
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
