/**
 * printedHeads, on pages drawn by hand: five lines, and heads as ellipses. homr's places are given wrong on purpose.
 */
import { describe, expect, it } from 'vitest';
import type { GreyPage } from '../grey-page';
import type { Staff } from '../staff-geometry';
import { printedHeads as headsOf, type HeadSought } from './printed-heads';

const S = 20;
const TOP = 100;
const INK = 128;
const staff: Staff = { xs: [0, 800], ls: [0, 800].map(() => [0, 1, 2, 3, 4].map((k) => TOP + k * S)), space: S, x0: 0, x1: 799 };
const yOf = (step: number): number => TOP + 4 * S - (step * S) / 2;

/** A page with the staff's lines and what `draw` inks. */
function page(...inked: ((x: number, y: number) => boolean)[]): GreyPage {
	const [width, height] = [800, 300];
	const data = new Uint8Array(width * height).fill(255);
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) {
			const line = y >= TOP - 1 && y <= TOP + 4 * S + 1 && Math.min((y - TOP + S) % S, S - ((y - TOP + S) % S)) <= 1;
			if (line || inked.some((f) => f(x, y))) data[y * width + x] = 0;
		}
	return { width, height, data };
}

/** A leaning ellipse, as a head is, `size` times a head of the voice. */
const oval = (cx: number, step: number, size = 1) => (x: number, y: number) => {
	const [dx, dy] = [x - cx, y - yOf(step)];
	const [u, v] = [dx * 0.94 - dy * 0.34, dx * 0.34 + dy * 0.94];
	return (u / (0.62 * S * size)) ** 2 + (v / (0.44 * S * size)) ** 2 <= 1;
};
/** An open head: the ellipse with a thinner one, leaning more, cut out. */
const open = (cx: number, step: number) => (x: number, y: number) => {
	const [dx, dy] = [x - cx, y - yOf(step)];
	const [u, v] = [dx * 0.8 - dy * 0.6, dx * 0.6 + dy * 0.8];
	return oval(cx, step)(x, y) && (u / (0.55 * S)) ** 2 + (v / (0.2 * S)) ** 2 > 1;
};
/** A beam: a bar of ink that runs across. */
const beam = (x0: number, x1: number, y0: number) => (x: number, y: number) => x >= x0 && x <= x1 && y >= y0 && y <= y0 + 0.5 * S;

/** With homr's heights right, unless a test says another. */
const printedHeads = (g: GreyPage, ink: number, st: Staff, notes: (Omit<HeadSought, 'y'> & { y?: number })[]) => headsOf(g, ink, st, notes.map((n) => ({ y: yOf(n.step), ...n })));

const near = (got: { x: number }[], want: number[]) => got.forEach((g, i) => expect(Math.abs(g.x - want[i]), `note ${i} at ${g.x}, printed at ${want[i]}`).toBeLessThan(0.3 * S));

describe('printedHeads', () => {
	it('finds each head, filled or open, on a line or in a space, where homr put the notes to the left of them', () => {
		const got = printedHeads(page(oval(200, 3), open(300, 4), oval(400, 6), oval(500, 1)), INK, staff, [
			{ x: 180, step: 3 },
			{ x: 275, step: 4 },
			{ x: 365, step: 6 },
			{ x: 485, step: 1 },
		]);
		near(got, [200, 300, 400, 500]);
		expect(got.every((g) => g.seen && !g.small)).toBe(true);
	});

	it('keeps two notes of one pitch on their own heads where homr put both on one place', () => {
		const got = printedHeads(page(oval(200, 3), oval(300, 3), oval(400, 3), oval(500, 3)), INK, staff, [200, 385, 385, 490].map((x) => ({ x, step: 3 })));
		near(got, [200, 300, 400, 500]);
	});

	it('does not take a beam for a head', () => {
		const got = printedHeads(page(oval(200, 3), beam(230, 390, yOf(5) - 5)), INK, staff, [
			{ x: 190, step: 3 },
			{ x: 300, step: 5 },
		]);
		near([got[0]], [200]);
		expect(got[1].seen).toBe(false);
	});

	it('does not take a flat for a head: a stroke rises from the left of its bowl', () => {
		const stroke = (x: number, y: number) => Math.abs(x - 269) <= 1 && y >= yOf(3) - 2.2 * S && y <= yOf(3) + 0.4 * S;
		near(printedHeads(page(oval(200, 3), oval(278, 3, 0.8), stroke, oval(310, 3)), INK, staff, [195, 275].map((x) => ({ x, step: 3 }))), [200, 310]);
	});

	it('says that a note with no head was not seen, and moves it as far as the others stand from homr', () => {
		const got = printedHeads(page(oval(200, 3), oval(300, 3)), INK, staff, [
			{ x: 180, step: 3 },
			{ x: 280, step: 3 },
			{ x: 600, step: 5 },
		]);
		expect(got.map((g) => g.seen)).toEqual([true, true, false]);
		near(got, [200, 300, 620]);
	});

	it('tells a cue note, printed small, from the voice\'s own', () => {
		const got = printedHeads(page(oval(200, 3), oval(240, 3, 0.62), oval(400, 3)), INK, staff, [195, 235, 395].map((x) => ({ x, step: 3 })));
		expect(got.map((g) => g.small)).toEqual([false, true, false]);
	});

	it('takes a head for the step it stands on, not for the step beside it', () => {
		const got = printedHeads(page(oval(200, 3), oval(300, 2), oval(400, 3)), INK, staff, [
			{ x: 195, step: 3 },
			{ x: 295, step: 3 },
			{ x: 395, step: 3 },
		]);
		expect(got.map((g) => g.seen)).toEqual([true, false, true]);
	});

	it('leaves the notes where homr put them where their heights belong to another staff', () => {
		const got = printedHeads(page(oval(200, 3), oval(300, 4)), INK, staff, [
			{ x: 180, step: 3, y: yOf(3) + 9 * S },
			{ x: 280, step: 4, y: yOf(4) + 9 * S },
		]);
		expect(got).toEqual([180, 280].map((x) => ({ x, seen: false, small: false })));
	});

	it('gives no places for no notes', () => expect(printedHeads(page(), INK, staff, [])).toEqual([]));
});
