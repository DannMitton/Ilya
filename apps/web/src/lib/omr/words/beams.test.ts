/** beamBetween, on pages drawn by hand: five lines, two heads with their stems, and what stands between them. */
import { describe, expect, it } from 'vitest';
import type { GreyPage } from '../grey-page';
import type { Staff } from '../staff-geometry';
import { beamBetween } from './beams';

const S = 20;
const TOP = 100;
const staff: Staff = { xs: [0, 400], ls: [0, 400].map(() => [0, 1, 2, 3, 4].map((k) => TOP + k * S)), space: S, x0: 0, x1: 399 };

/** A page with the staff's lines, `thick` pixels each, and what `draw` inks. */
function page(draw: (x: number, y: number) => boolean, thick = 2): GreyPage {
	const [width, height] = [400, 300];
	const data = new Uint8Array(width * height).fill(255);
	for (let y = 0; y < height; y++)
		for (let x = 0; x < width; x++) {
			const line = [0, 1, 2, 3, 4].some((k) => Math.abs(y - (TOP + k * S)) < thick / 2 + 0.1);
			if (line || draw(x, y)) data[y * width + x] = 0;
		}
	return { width, height, data };
}
const between = (g: GreyPage) => beamBetween(g, 128, staff, 100, 180);
/** A stroke from stem to stem, `thick` pixels thick, that rises by `rise`. */
const stroke = (y0: number, thick: number, rise = 0) => (x: number, y: number) => x >= 90 && x <= 172 && Math.abs(y - (y0 - (rise * (x - 90)) / 82)) <= thick / 2;

describe('beamBetween', () => {
	it('finds a beam, level or sloping, under the staff, over it, or on it', () => {
		expect(between(page(stroke(210, 10)))).toBe(true);
		expect(between(page(stroke(60, 10, 25)))).toBe(true);
		expect(between(page(stroke(150, 10, -20)))).toBe(true);
	});

	it('finds none between two flagged notes', () => {
		// A flag hangs from the first stem and ends before the second.
		expect(between(page((x, y) => x >= 90 && x <= 112 && y >= 60 + (x - 90) && y <= 72 + (x - 90)))).toBe(false);
		expect(between(page(() => false))).toBe(false);
	});

	it('does not take a slur or a hairpin, which are thinner, for one', () => {
		expect(between(page((x, y) => Math.abs(y - (215 + 12 * Math.sin(((x - 90) / 82) * Math.PI))) <= 2))).toBe(false);
	});

	it('does not take the lines of a bold print for one', () => {
		expect(between(page(() => false, 8))).toBe(false);
		expect(between(page(stroke(210, 18), 8))).toBe(true);
	});

	it('says nothing of two heads in one place', () => {
		expect(beamBetween(page(stroke(210, 10)), 128, staff, 100, 104)).toBe(false);
	});
});
