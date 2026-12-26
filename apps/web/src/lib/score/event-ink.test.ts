import { describe, expect, it } from 'vitest';
import { barlineOf, drawnSpan, marksIn, staffOfHit } from './event-ink';

/** Enough of an element for these reads: its attributes, the groups around it, and its box. */
const el = (attrs: Record<string, string | number>, o: { inside?: string; box?: [number, number, number, number]; children?: Element[] } = {}): Element =>
	({
		getAttribute: (n: string) => (n in attrs ? String(attrs[n]) : null),
		hasAttribute: (n: string) => n in attrs,
		closest: (sel: string) => (o.inside && sel.includes(`[${o.inside}]`) ? {} : null),
		children: o.children ?? [],
		getBBox: () => {
			if (!o.box) throw new Error('not rendered');
			const [x, y, width, height] = o.box;
			return { x, y, width, height };
		},
	}) as unknown as Element;

const staff = { staffTop: 85, gap: 5.5 };
const line = (x: number, y1: number, y2: number, inside?: string) => el({ x1: x, x2: x, y1, y2, 'stroke-width': 1.2 }, { inside });

describe('the staff under a hit rectangle', () => {
	it('is found from the eleven spaces the renderer draws the rectangle over', () => {
		expect(staffOfHit(el({ y: 85 - 3.5 * 5.5, height: 60.5 }))).toEqual(staff);
	});
	it('is not found from a rectangle with no height', () => {
		expect(staffOfHit(el({ y: 10 }))).toBeNull();
	});
});

describe('a barline', () => {
	it('is a vertical that spans the staff, whatever its colour', () => {
		expect(barlineOf(line(40, 85, 107), staff)).toEqual({ x: 40, width: 1.2 });
		expect(barlineOf(line(40, 85, 100), staff)).toBeNull();
		expect(barlineOf(el({ x1: 0, x2: 200, y1: 85, y2: 85 }), staff)).toBeNull();
	});
	it('is never a stem, in the first verse or a later one', () => {
		expect(barlineOf(line(151.85, 85.88, 106.95, 'data-event-id'), staff)).toBeNull();
		expect(barlineOf(line(151.85, 85.88, 106.95, 'data-verse-event-id'), staff)).toBeNull();
	});
});

describe('marks', () => {
	it('leave out the tap target, by each of its names', () => {
		const head = el({});
		const group = el({}, { children: [el({ 'data-hit': 'a' }), el({ 'data-verse-hit': 'a' }), el({ 'data-loupe-hit': 'a' }), head] });
		expect(marksIn(group)).toEqual([head]);
	});
	it('span from the leftmost to the rightmost, and pass over what is not drawn', () => {
		expect(drawnSpan([el({}, { box: [10, 0, 7, 5] }), el({}), el({}, { box: [4, 0, 3, 5] }), el({}, { box: [0, 0, 0, 0] })])).toEqual({ left: 4, right: 17 });
		expect(drawnSpan([el({})])).toBeNull();
	});
});
