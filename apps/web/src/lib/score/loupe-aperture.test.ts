/** Lane A step 3: where the page sits in the aperture and how it moves (`loupe-aperture.ts`), on synthetic numbers. */
import { describe, expect, it } from 'vitest';
import { APERTURE_MIN_PX, clampOffset, inkHeight, openOffset, pressedScale, resizedHeight, scaleFloor, zoomAbout } from './loupe-aperture';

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

/* The strip's zoom (appliance lane, step 5). Every expected value is written by hand from the brief: the page is 3,598 scan pixels wide, the aperture 880 px, so the
   page's whole width fits at 880 / 3598, about 0.245; each press is 1.25. */
describe('the strip\'s zoom range and press', () => {
	it('runs from the scale that fits the page\'s whole width to the scan\'s own pixels', () => {
		expect(scaleFloor(3598, 880)).toBeCloseTo(0.2446, 3);
		expect(scaleFloor(3598, 4000)).toBe(1);
		expect(scaleFloor(0, 880)).toBe(1);
		expect(scaleFloor(3598, 0)).toBe(1);
	});

	it('steps the scale on screen by a quarter either way', () => {
		expect(pressedScale(1, -1, 0.2446)).toBeCloseTo(0.8, 10);
		expect(pressedScale(0.8, 1, 0.2446)).toBeCloseTo(1, 10);
		expect(pressedScale(0.5, 1, 0.2446)).toBeCloseTo(0.625, 10);
	});

	it('lands on the end rather than passing it, and stays there', () => {
		expect(pressedScale(0.3, -1, 0.2446)).toBe(0.2446);
		expect(pressedScale(0.2446, -1, 0.2446)).toBe(0.2446);
		expect(pressedScale(0.9, 1, 0.2446)).toBe(1);
		expect(pressedScale(1, 1, 0.2446)).toBe(1);
	});

	it('steps from what is on screen, so a press after a tap is not dead (the brief\'s minus, tap, minus)', () => {
		// Held 0.8; the tap's pinch of 1.25 puts 1 on screen. The second minus steps FROM 1, to 0.8, and her pinch returns to 1: the drawn width changes from 1 to 0.8 of the page.
		const onScreen = 0.8 * 1.25;
		expect(onScreen).toBeCloseTo(1, 10);
		expect(pressedScale(onScreen, -1, 0.2446)).toBeCloseTo(0.8, 10);
	});
});
