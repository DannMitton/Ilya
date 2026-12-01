/**
 * The grow-only width (calm-loupe slice 3, 2026-09-28). Every expected value
 * is written out by hand from the ruling `loupe-hold.ts` cites.
 */
import { describe, expect, it } from 'vitest';
import { cardWidth, cleanEdges, fitRoom, followScroll, GrowOnlyWidth, HeldHeight, heldWindow } from './loupe-hold';

describe('GrowOnlyWidth', () => {
	it('the first frame on a measure is its own width, not eased', () => {
		const h = new GrowOnlyWidth();
		expect(h.hold('m2|929', 600)).toEqual({ width: 600, eased: false });
	});

	it('on the same measure it grows, and eases the growth', () => {
		const h = new GrowOnlyWidth();
		h.hold('m2|929', 600);
		expect(h.hold('m2|929', 640)).toEqual({ width: 640, eased: true });
	});

	it('on the same measure it never shrinks', () => {
		const h = new GrowOnlyWidth();
		h.hold('m2|929', 640);
		expect(h.hold('m2|929', 600)).toEqual({ width: 640, eased: true });
		expect(h.hold('m2|929', 620)).toEqual({ width: 640, eased: true });
	});

	it('a new measure starts over, narrower or wider, at once', () => {
		const h = new GrowOnlyWidth();
		h.hold('m2|929', 640);
		expect(h.hold('m3|929', 500)).toEqual({ width: 500, eased: false });
	});

	it('a new room starts over, so a width from a wider room cannot stand', () => {
		const h = new GrowOnlyWidth();
		h.hold('m2|1200', 1100);
		expect(h.hold('m2|929', 929)).toEqual({ width: 929, eased: false });
	});

	it('returning to a measure after another starts over too', () => {
		const h = new GrowOnlyWidth();
		h.hold('m2|929', 700);
		h.hold('m3|929', 500);
		expect(h.hold('m2|929', 650)).toEqual({ width: 650, eased: false });
	});
});

describe('followScroll', () => {
	it('leaves a span already in view where it is', () => {
		expect(followScroll(100, 500, 200, 260, 24)).toBe(100);
	});

	it('scrolls right just far enough to show a span past the right edge', () => {
		expect(followScroll(0, 500, 600, 660, 24)).toBe(184);
	});

	it('scrolls left just far enough to show a span past the left edge', () => {
		expect(followScroll(400, 500, 300, 360, 24)).toBe(276);
	});

	it('never scrolls before the strip begins', () => {
		expect(followScroll(50, 500, 10, 40, 24)).toBe(0);
	});
});

describe('HeldHeight', () => {
	it('holds the first height drawn on a measure, whatever comes after', () => {
		const h = new HeldHeight();
		expect(h.hold('m2|929|1.000', 225)).toBe(225);
		expect(h.hold('m2|929|1.000', 328)).toBe(225);
		expect(h.hold('m2|929|1.000', 200)).toBe(225);
	});

	it('starts over on a new measure or a new room', () => {
		const h = new HeldHeight();
		h.hold('m2|929|1.000', 225);
		expect(h.hold('m3|929|1.000', 328)).toBe(328);
		expect(h.hold('m3|1200|1.000', 250)).toBe(250);
	});
});

/* Calm-loupe slice 7, observation 3. Strip pixels, window 225 px, the pad 8,
   from «Скучай» m. 25 at A1 as measured in the pane: the follow left the
   scroll at 23, the IPA row's ink at 239 to 265, the Cyrillic's at 290 to 311. */
describe('cleanEdges', () => {
	const ipa = [239, 265] as const;
	const cyr = [290, 311] as const;

	it('moves a cut row out of the window, whole, when the note allows', () => {
		expect(cleanEdges(23, 225, [210, 222], [ipa, cyr], 8)).toBe(13);
	});

	it('takes the row in whole when the note stands too near it to leave', () => {
		expect(cleanEdges(23, 225, [200, 236], [ipa, cyr], 8)).toBe(40);
	});

	it('gives up the air around the note before it cuts a row', () => {
		expect(cleanEdges(23, 225, [30, 236], [ipa, cyr], 8)).toBe(13);
	});

	it('keeps the follow where neither keeps the note in view', () => {
		expect(cleanEdges(23, 225, [30, 240], [ipa, cyr], 8)).toBe(23);
	});

	it('does not count an overhang under a pixel as a cut', () => {
		expect(cleanEdges(0, 225, [60, 120], [[200, 225.6]], 8)).toBe(0);
	});

	it('leaves a clean edge alone', () => {
		expect(cleanEdges(0, 225, [60, 120], [ipa, cyr], 8)).toBe(0);
	});

	it('clears the top edge the same way', () => {
		expect(cleanEdges(10, 225, [100, 150], [[0, 20]], 8)).toBe(21);
	});

	it('never asks for a scroll the window cannot reach', () => {
		expect(cleanEdges(23, 225, [200, 240], [ipa], 8, 30)).toBe(23);
	});
});

/* STEP 6 OF THE APPLIANCE LANE. The three expressions moved out of `Loupe.svelte` unchanged. Each expected value is the `0e2d6b35` expression written
   out literally here, with the numbers the file held (MIN_WIDTH 280, APPLIANCE_WIDTH 920), and not read back from the module. */
describe('cardWidth', () => {
	it('on the phone is Math.min(maxWidth, Math.max(280, contentWidth))', () => {
		for (const [maxWidth, contentWidth] of [[299.25, 100], [299.25, 290], [299.25, 900], [160, 100], [600, 450.5]]) {
			expect(cardWidth(true, maxWidth, contentWidth)).toBe(Math.min(maxWidth, Math.max(280, contentWidth)));
		}
	});

	it('on the desktop is Math.min(maxWidth, 920), whatever the content', () => {
		for (const [maxWidth, contentWidth] of [[1120, 100], [1120, 800], [1120, 1400], [672, 1400], [920, 5]]) {
			expect(cardWidth(false, maxWidth, contentWidth)).toBe(Math.min(maxWidth, 920));
		}
	});

	it('on the desktop does not move with the content, and on the phone it does', () => {
		expect(cardWidth(false, 1120, 400)).toBe(cardWidth(false, 1120, 900));
		expect(cardWidth(true, 600, 400)).not.toBe(cardWidth(true, 600, 500));
	});
});

describe('fitRoom', () => {
	it('answers maxWidth on the phone and Math.min(maxWidth, 920) on the desktop', () => {
		for (const maxWidth of [160, 299.25, 672, 920, 1120]) {
			expect(fitRoom(true, maxWidth)).toBe(maxWidth);
			expect(fitRoom(false, maxWidth)).toBe(Math.min(maxWidth, 920));
		}
	});
});

describe('heldWindow', () => {
	const at = { measure: 8, maxWidth: 299.25, unitPx: 1.234567, factor: 1.25, fit: 0.8, drawn: 102.17, atFit: 81.73 };

	it('on the phone keys on the measure, the room, the unit and the ZOOM FACTOR, and holds what was drawn', () => {
		const got = heldWindow({ isPhone: true, ...at });
		expect(got.key).toBe(`${at.measure}|${at.maxWidth.toFixed(1)}|${at.unitPx.toFixed(3)}|${at.factor.toFixed(3)}`);
		expect(got.key).toBe('8|299.3|1.235|1.250');
		expect(got.height).toBe(at.drawn);
	});

	it('on the desktop keys on the song\'s fit, ending |fit and its three decimals, and holds the height at the fit', () => {
		const got = heldWindow({ isPhone: false, ...at });
		expect(got.key).toBe(`${at.measure}|${at.maxWidth.toFixed(1)}|${at.unitPx.toFixed(3)}|fit${at.fit.toFixed(3)}`);
		expect(got.key).toBe('8|299.3|1.235|fit0.800');
		expect(got.height).toBe(at.atFit);
	});

	it('on the desktop the key moves with the fit and not with the zoom', () => {
		const a = heldWindow({ isPhone: false, ...at });
		expect(heldWindow({ isPhone: false, ...at, factor: 1.5625, drawn: 130 }).key).toBe(a.key);
		expect(heldWindow({ isPhone: false, ...at, fit: 0.64 }).key).not.toBe(a.key);
	});

	it('on the phone the key moves with the zoom, which is the base behaviour kept', () => {
		const a = heldWindow({ isPhone: true, ...at });
		expect(heldWindow({ isPhone: true, ...at, factor: 1.5625 }).key).not.toBe(a.key);
		expect(heldWindow({ isPhone: true, ...at, fit: 0.64 }).key).toBe(a.key);
	});
});
