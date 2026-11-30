/** Lane A step 3: where the page sits in the aperture and how it moves (`loupe-aperture.ts`), on synthetic numbers. */
import { describe, expect, it } from 'vitest';
import { APERTURE_MIN_PX, clampOffset, inkHeight, openOffset, resizedHeight, zoomAbout } from './loupe-aperture';

const page = { width: 2000, height: 3000, scale: 0.5 };

describe('openOffset', () => {
	it('centres the bar\'s span across the window and puts the top of the ink at the window\'s top', () => {
		// span 0.2 * 2000 * 0.5 = 200 px in a 600 px window; its centre 0.4 * 1000 = 400 px on the drawn page.
		const o = openOffset({ x0: 0.3, x1: 0.5, top: 0.1 }, page, 600, 100);
		expect(o.x).toBeCloseTo(300 - 400, 9);
		expect(o.y).toBeCloseTo(-0.1 * 3000 * 0.5, 9);
	});

	it('starts at the bar\'s start where the bar is wider than the window, so she drags for its tail (step 5 item 4, DESK DEFAULT)', () => {
		const o = openOffset({ x0: 0.3, x1: 0.9, top: 0 }, page, 300, 100);
		expect(o.x).toBeCloseTo(-0.3 * 1000, 9);
	});

	it('keeps the page inside the window at the page\'s own edges', () => {
		expect(openOffset({ x0: 0, x1: 0.1, top: 0 }, page, 600, 100).x).toBe(0);
		expect(openOffset({ x0: 0.9, x1: 1, top: 0.99 }, page, 600, 100)).toEqual({ x: 600 - 1000, y: 100 - 1500 });
	});
});

describe('clampOffset', () => {
	it('stops a drag at the page\'s edges in both axes, and centres a page smaller than the window', () => {
		expect(clampOffset({ x: 50, y: 50 }, page, 600, 100)).toEqual({ x: 0, y: 0 });
		expect(clampOffset({ x: -5000, y: -5000 }, page, 600, 100)).toEqual({ x: -400, y: -1400 });
		expect(clampOffset({ x: 7, y: 7 }, { width: 100, height: 100, scale: 1 }, 600, 300)).toEqual({ x: 250, y: 100 });
	});
});

describe('inkHeight', () => {
	it('is the system\'s own ink, top line to foot, at the scale: never a number of spaces', () => {
		expect(inkHeight({ top: 0.1, foot: 0.2 }, 3000, 0.5)).toBeCloseTo(150, 9);
		expect(inkHeight({ top: 0.3, foot: 0.2 }, 3000, 0.5)).toBe(0);
	});
});

describe('zoomAbout', () => {
	it('holds the point at the window\'s centre where the scale changes', () => {
		const before = { x: -100, y: -40 };
		const after = zoomAbout(before, 0.5, 1, 600, 100);
		// the page point at the centre: (300 + 100) / 0.5 = 800 scan px; after the zoom it still sits at 300.
		expect((300 - after.x) / 1).toBeCloseTo(800, 9);
		expect((50 - after.y) / 1).toBeCloseTo((50 + 40) / 0.5, 9);
	});
	it('leaves the offset alone for a scale that is not a number', () => {
		const o = { x: 3, y: 4 };
		expect(zoomAbout(o, 0, 1, 600, 100)).toBe(o);
	});
});

describe('resizedHeight (the stretch handle)', () => {
	it('follows the handle down and up, held between the least height and the page\'s own drawn height', () => {
		expect(resizedHeight(150, 56, 1500)).toBe(206);
		expect(resizedHeight(150, -56, 1500)).toBe(94);
		expect(resizedHeight(150, -500, 1500)).toBe(APERTURE_MIN_PX);
		expect(resizedHeight(150, 5000, 1500)).toBe(1500);
	});
	it('never goes under the least height, even for a page drawn smaller than it', () => {
		expect(resizedHeight(100, 10, 20)).toBe(APERTURE_MIN_PX);
	});
});
