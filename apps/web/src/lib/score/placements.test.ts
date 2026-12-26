import 'fake-indexeddb/auto';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadBlurbData, loadShippedDictionary } from '../shipped-dictionary.support';
import { fixture, songPage } from '../song-page.support';

let song: ReturnType<typeof songPage>;
let notes: string[];

const under = (note: string) => {
	const placed = song.page.doc.pairings[note];
	return placed?.kind === 'syllable' ? placed.cyrillic : (placed?.kind ?? null);
};
const undone = () => song.undo.undoStack.map(({ note }) => (note.kind === 'text' ? note.key : null));

beforeAll(() => {
	loadBlurbData();
	loadShippedDictionary();
});
beforeEach(async () => {
	song = songPage();
	const { score, file } = await fixture('sunless-01-engraved.musicxml');
	await song.arrival.receive(score, file, 'upload');
	notes = song.placements().targets;
});

describe('the presses on syllables', () => {
	it('clears the placements of a bar or all of them, once, and Undo brings them back', () => {
		const before = song.page.doc.pairings;
		song.page.selected = notes[0];
		song.placements().clear('measure');
		expect(under(notes[0])).toBeNull();
		song.placements().clear('measure');
		song.placements().clear('all');
		expect(song.page.doc.pairings).toEqual({});
		expect(undone()).toEqual(['loupe.undo.cleared', 'loupe.undo.cleared']);
		song.undo.undo();
		song.undo.undo();
		expect(song.page.doc.pairings).toEqual(before);
	});

	it('puts a tapped syllable on the taken note, and takes the next open one', () => {
		song.placements().clear('all');
		song.page.selected = notes[0];
		song.placements().put(song.placements().slots[0]);
		expect(under(notes[0])).toBe(song.placements().slots[0].cyrillic);
		expect(song.page.selected).toBe(notes[1]);
		expect(undone().at(-1)).toBe('loupe.undo.placed');
		expect(song.placements().placedCount).toBe(1);
	});

	it('places the score’s own words where they were printed, whichever note is taken', () => {
		const printed = song.seated();
		song.placements().clear('all');
		song.page.selected = notes[5];
		song.placements().fromHere();
		expect(song.seated()).toEqual(printed);
	});

	it('places other words from the taken note on', () => {
		song.placements().clear('all');
		song.entry.setLyrics('мой голос');
		song.placements().clear('all');
		song.page.selected = notes[5];
		song.placements().fromHere();
		expect([4, 5, 6, 7, 8].map((i) => under(notes[i]))).toEqual([null, 'мой', 'го', 'лос', null]);
	});

	it('sustains and lets go, and a sustained note draws nothing', () => {
		song.page.selected = notes[1];
		song.placements().sustain();
		expect(song.placements().isMelisma).toBe(true);
		expect(song.placements().blank?.has(notes[1])).toBe(true);
		song.placements().sustain();
		expect(song.placements().isMelisma).toBe(false);
		expect(undone().slice(-2)).toEqual(['loupe.undo.melisma', 'loupe.undo.melismaOff']);
	});

	it('shifts the syllables from the taken note, and nothing without one', () => {
		const [first, second] = [under(notes[0]), under(notes[1])];
		song.placements().shift('end', 'forward');
		expect(undone()).toEqual([]);
		song.page.selected = notes[0];
		song.placements().shift('end', 'forward');
		expect([under(notes[1]), under(notes[2])]).toEqual([first, second]);
		expect(undone()).toEqual(['loupe.undo.lyrics']);
	});
});
