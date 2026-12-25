import { describe, expect, it } from 'vitest';
import { inPrintedOrder } from './note-order';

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
});
