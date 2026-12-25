import { describe, expect, it } from 'vitest';
import { inPrintedOrder } from './note-order';
import type { NotePlace } from './underlay-seat';

describe('the notes of a staff, in printed order', () => {
	const at = (...xs: number[]) => inPrintedOrder(xs.map((x, id) => ({ id, x }) as never)).map((n) => n.x);

	it('leaves a staff that already runs left to right as it is', () => {
		const notes = [1, 2, 3].map((x, id) => ({ id, x }) as never);
		expect(inPrintedOrder(notes).map((n) => n.x)).toEqual([1, 2, 3]);
	});

	it('puts a note that the reader set to the left of the one before it back between its neighbours', () => {
		// The Lamm print of Sunless 2, bar 3: «сказал ничего» seated as «ска-че-зал».
		const xs = at(1500, 1891, 1743, 2100);
		expect(xs).toEqual([...xs].sort((a, b) => a - b));
		expect(new Set(xs).size).toBe(4);
	});

	it('moves only the note that stands out of order', () => {
		const xs = at(100, 200, 50, 300, 400);
		expect([xs[0], xs[1], xs[3], xs[4]]).toEqual([100, 200, 300, 400]);
		expect(xs[2]).toBe(250);
	});

	it('exchanges the places of two neighbours that came back the wrong way round', () => {
		expect(at(1053, 1194, 1139, 1282)).toEqual([1053, 1139, 1194, 1282]);
		expect(at(802, 848, 845, 921)).toEqual([802, 845, 848, 921]);
		expect(at(2600, 3024, 2977)).toEqual([2600, 2977, 3024]);
	});

	it('puts a note far from its place halfway between its neighbours, and leaves a lone stray at the staff’s edge', () => {
		expect(at(1245, 1762, 2092, 2248, 1751, 2822)).toEqual([1245, 1762, 2092, 2248, 2535, 2822]);
		expect(at(100, 200, 300, 50)).toEqual([100, 200, 300, 50]);
	});

	it('leaves a second voice, which starts the bar again by right', () => {
		const notes: NotePlace[] = [{ id: 0, x: 100, bar: 1 }, { id: 1, x: 200, bar: 1 }, { id: 2, x: 100, bar: 1, wouldSkip: 'voice2' }, { id: 4, x: 300, bar: 2 }];
		expect(inPrintedOrder(notes)).toEqual(notes);
	});
});
