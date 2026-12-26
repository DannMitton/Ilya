import { describe, expect, it } from 'vitest';
import { headEnd } from './loupe-ink';
import { carryBand, headBound } from './loupe';

/**
 * Cloud lane 110, r2: `headEnd` decides per marking where the head ends and what the carry panel draws. The figures
 * are the Loupe's own one-bar renders, read in the browser on «Средь шумного бала» (the fixture) and on
 * `docs/sessions/measure-set3-four-below_2026-10-11/after/drops/V.musicxml`; the header ends at 38.26 on both.
 */
const HEADER = 38.26;
const fermata = (left: number) => ({ left, right: left + 15 });
const ink = (musicXs: number[], marks: { left: number; right: number }[] = []) => ({ musicXs, marks });

describe('headEnd, decided per marking', () => {
	it('bar 11, a fermata on either opening rest: the head ends on the music, and the fermata joins the band', () => {
		const rests = [
			{ left: 52.84, right: 58.67 },
			{ left: 97.73, right: 103.56 },
		];
		for (const f of [fermata(48.47), fermata(103.09)]) {
			const { head, band } = headEnd(ink([121.02, 123.49, 128.16], [f]), rests);
			expect(head).toBe(121.02);
			expect(band).toContainEqual(f);
			const carry = carryBand(HEADER, head, head, band);
			expect(carry).not.toBeNull();
			expect(carry!.left).toBeLessThanOrEqual(f.left);
			expect(carry!.right).toBe(121.02);
		}
	});

	it('bars 26, 58 and 93, a fermata over the first note that is the least ink: the head ends on it, as on the base', () => {
		const f = fermata(48.47);
		const { head, band } = headEnd(ink([52.25, 59.3], [f]), []);
		expect(head).toBe(48.47);
		expect(band).not.toContainEqual(f);
	});

	it('a first note on a ledger line with a fermata: the head ends on the fermata, and no carry opens', () => {
		const f = fermata(48.47);
		const ledger = { left: 49.5, right: 61.5 };
		const { head, band } = headEnd(ink([52.25], [f]), [ledger]);
		expect(head).toBe(48.47);
		expect(band).toEqual([ledger]);
		expect(carryBand(HEADER, head, head, band)).toBeNull();
	});

	it('a rest, then a note with the fermata (V, bar 22): the carry runs from the rest to the fermata, which the body draws', () => {
		const f = fermata(109.7);
		const rest = { left: 50.2, right: 56.03 };
		const { head, band } = headEnd(ink([113.48, 120], [f]), [rest]);
		expect(head).toBe(109.7);
		expect(band).not.toContainEqual(f);
		expect(carryBand(HEADER, head, head, band)).toEqual({ left: 50.2, right: 109.7 });
	});

	it('a first note on a ledger line, no marking: the head gives way to the line, so the body draws it whole and no carry opens', () => {
		const ledger = { left: 49.5, right: 61.5 };
		const { head, band } = headEnd(ink([52.25, 59.3]), [ledger]);
		expect(head).toBe(49.5);
		expect(carryBand(HEADER, head, head, band)).toBeNull();
	});

	it('no marking: the head is headBound of the ink, unchanged', () => {
		const xs = [121.02, 123.49, 128.16];
		const band = [{ left: 52.84, right: 58.67 }];
		expect(headEnd(ink(xs), band)).toEqual({ head: headBound(xs), band });
	});
});
