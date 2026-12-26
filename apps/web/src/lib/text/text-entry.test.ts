import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUIET_MS } from '../one-action';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, songPage } from '../song-page.support';
import { poemOffer } from './poem-offer.svelte';

const offer = vi.spyOn(poemOffer, 'offer').mockResolvedValue();

beforeAll(() => {
	loadBlurbData();
	loadShippedDictionary();
});
beforeEach(() => {
	vi.useFakeTimers();
	offer.mockClear();
});
afterEach(() => void vi.useRealTimers());

const shown = (at: ReturnType<typeof songPage>) => at.transcriber.lines.map((line) => line.words.map((word) => word.cleanWord).join(' '));

describe('when Lyrics are transcribed', () => {
	it('at once for a paste, after one pause for typing, and never for an empty field', () => {
		const at = songPage();
		at.entry.typeLyrics('мой голос', 'paste');
		expect(shown(at)).toEqual(['мой голос']);
		at.entry.typeLyrics('мой голос д', 'typing');
		vi.advanceTimersByTime(QUIET_MS - 1);
		at.entry.typeLyrics('мой голос для', 'typing');
		vi.advanceTimersByTime(QUIET_MS - 1);
		expect(shown(at)).toEqual(['мой голос']);
		vi.advanceTimersByTime(1);
		expect(shown(at)).toEqual(['мой голос для']);
		at.entry.typeLyrics('мой голос для т', 'typing');
		at.entry.typeLyrics('', 'typing');
		expect(at.transcriber.pausing).toBe(false);
	});

	it('when the dictionary arrives, where the text was there first', () => {
		const at = songPage();
		at.page.dictionaryReady = false;
		at.entry.setLyrics('мой голос');
		expect(shown(at)).toEqual([]);
		at.page.dictionaryReady = true;
		at.transcriber.dictionaryArrived();
		expect(shown(at)).toEqual(['мой голос']);
	});
});

describe('what the poem library is offered', () => {
	it('a paste into empty Lyrics, and nothing else that is typed or written there', () => {
		const at = songPage();
		at.entry.typeLyrics('м', 'typing');
		at.entry.typeLyrics('мой голос', 'paste');
		at.entry.setLyrics('мой голос для тебя');
		expect(offer).not.toHaveBeenCalled();
		const empty = songPage();
		empty.entry.typeLyrics('мой голос', 'paste');
		expect(offer).toHaveBeenCalledExactlyOnceWith('мой голос');
	});

	it('not the score’s words that a first key makes the singer’s own', async () => {
		vi.useRealTimers();
		const at = songPage();
		const { score } = await fixture('sunless-01-engraved.musicxml');
		at.arrival.score = score;
		at.entry.typeLyrics('м', 'typing');
		expect(offer).not.toHaveBeenCalled();
		at.transcriber.cancelPause();
	});

	it('is told of an edit of Poem, of Clear, and of a page that replaces it', () => {
		const edited = vi.spyOn(poemOffer, 'onPoemEdit').mockReturnValue();
		const cleared = vi.spyOn(poemOffer, 'onClear').mockReturnValue();
		const replaced = vi.spyOn(poemOffer, 'onReplace').mockReturnValue();
		vi.spyOn(poemOffer, 'heldForGuard').mockImplementation((held) => held);
		const at = songPage();
		at.entry.poemPage('стих один');
		expect(edited).toHaveBeenCalledWith('', 'стих один', 'paste');
		expect(replaced).toHaveBeenCalledOnce();
		at.entry.poemPage('стих два');
		expect(at.page.doc.publishedPoem).toBe('стих один');
		at.questions.answer(at.questions.current!.answers[0]);
		expect(at.page.doc.publishedPoem).toBe('стих два');
		at.entry.clearPoem();
		expect(at.page.doc.publishedPoem).toBe('');
		expect(cleared).toHaveBeenCalledOnce();
		for (const spy of [edited, cleared, replaced]) spy.mockRestore();
	});

	it('is attached once by the page, which asks for the open song each time, since the song can be replaced', () => {
		const page = readFileSync(join(__dirname, '../../routes/+page.svelte'), 'utf8');
		expect(page.match(/poemOffer\.attach\(/g)).toHaveLength(1);
		expect(page).toMatch(/poemOffer\.attach\(\{\s+doc: \(\) => doc,\s+library: poemLibrary/);
	});
});

describe('Poem while it is typed', () => {
	it('is held back from Text until the pause, and then follows', () => {
		const at = songPage();
		at.entry.editPoem('стих');
		at.entry.editPoem('стих о', 'typing');
		at.entry.editPoem('стих од', 'typing');
		expect(at.transcriber.settledPoem).toBe('стих');
		vi.advanceTimersByTime(QUIET_MS);
		expect(at.transcriber.settledPoem).toBeNull();
	});

	it('does not lose a pause that Lyrics is waiting out', () => {
		const at = songPage();
		at.entry.typeLyrics('мой голос', 'typing');
		at.entry.editPoem('стих', 'typing');
		vi.advanceTimersByTime(QUIET_MS);
		expect(shown(at)).toEqual(['мой голос']);
	});
});

describe('the singer’s marks', () => {
	it('follow their word when a word is added before it, and go with it when it goes', () => {
		const at = songPage();
		at.entry.setLyrics('мой голос для тебя');
		at.chosen.word = at.transcriber.lines[0].words[1];
		at.edits.setGloss('my own word');
		at.edits.assignStress(1, 'user-override');
		expect(at.page.doc.lyricsMarks.stress.has('0-1')).toBe(true);
		at.entry.setLyrics('вот мой голос для тебя');
		expect([...at.page.doc.lyricsMarks.stress.keys()]).toEqual(['0-2']);
		expect([...at.page.doc.glossOverrides.keys()]).toEqual(['0-2']);
		at.entry.setLyrics('вот мой для тебя');
		expect(at.page.doc.lyricsMarks.stress.size).toBe(0);
		expect(at.page.doc.glossOverrides.size).toBe(0);
	});

	it('leave the chosen word chosen, read afresh', () => {
		const at = songPage();
		at.entry.setLyrics('мой голос');
		at.chosen.word = at.transcriber.lines[0].words[1];
		const before = at.chosen.word;
		at.edits.assignStress(1, 'user-override');
		expect(at.chosen.word).not.toBe(before);
		expect(at.chosen.word?.cleanWord).toBe('голос');
		at.edits.reset();
		expect(at.page.doc.lyricsMarks.stress.size).toBe(0);
	});

	it('are not compared across two songs', () => {
		const at = songPage();
		at.entry.setLyrics('мой голос');
		at.transcriber.forget();
		expect([at.transcriber.lines, at.transcriber.text]).toEqual([[], null]);
	});
});
