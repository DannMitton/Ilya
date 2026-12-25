import { describe, expect, it } from 'vitest';
import { notesInOrder } from './underlay-note-order';
import type { NotePlace } from './underlay-seat';

const notes = (...xs: number[]): NotePlace[] => xs.map((x, id) => ({ id, x, bar: 1 }));
const places = (list: readonly NotePlace[]) => notesInOrder(list).map((n) => n.x);

describe('notesInOrder: each note stands after the one sung before it', () => {
	it('exchanges the places of two notes that came back the wrong way round', () => {
		expect(places(notes(1053, 1194, 1139, 1282))).toEqual([1053, 1139, 1194, 1282]);
		expect(places(notes(802, 848, 845, 921))).toEqual([802, 845, 848, 921]);
	});

	it('puts one note that is far from its place halfway between its neighbours, and moves no other', () => {
		expect(places(notes(1245, 1762, 2092, 2248, 1751, 2822))).toEqual([1245, 1762, 2092, 2248, 2535, 2822]);
	});

	it('exchanges the last two notes of a system, and leaves a lone stray at its edge', () => {
		expect(places(notes(2600, 3024, 2977))).toEqual([2600, 2977, 3024]);
		expect(places(notes(100, 200, 300, 50))).toEqual([100, 200, 300, 50]);
	});

	it('leaves notes in order, and those that begin again by right: another voice, a grace note, a chord tone', () => {
		const list: NotePlace[] = [{ id: 0, x: 100, bar: 1 }, { id: 1, x: 200, bar: 1 }, { id: 2, x: 100, bar: 1, wouldSkip: 'voice2' }, { id: 3, x: 190, bar: 1, skip: 'grace' }, { id: 4, x: 300, bar: 2 }];
		expect(notesInOrder(list)).toEqual(list);
	});
});
