/**
 * Lane 176: a photographed page is turned upright from its staff lines.
 *
 * The real measurement is against the desk's 44 HEIC photographs (2026-10-27), reported in the lane
 * and in `page-orientation.ts`: 44 of 44 set the right way up. This suite has no photograph of its
 * own (none is stored in the repository), so it checks the rule on pages drawn here: staves that
 * open with a clef and a key signature, turned each of the four ways, and tilted a little; a page of
 * bare staves with no clef; a page of text; and a blank page.
 */
import { describe, expect, it } from 'vitest';
import { AS_IT_CAME, detectPageOrientation, showsMusic, stavesOf } from './page-orientation';

const W = 1200;
const H = 1600;

interface Page {
	width: number;
	height: number;
	rgba: Uint8ClampedArray;
}

/** A page of paper, with a painter that inks a rectangle after turning it `tilt` degrees clockwise about the page's centre. */
function paper(tilt = 0) {
	const grey = new Uint8Array(W * H).fill(235);
	const t = (tilt * Math.PI) / 180;
	const cos = Math.cos(t);
	const sin = Math.sin(t);
	const ink = (x0: number, y0: number, w: number, h: number) => {
		// Sampled at half-pixel steps so a turned stroke has no holes.
		for (let y = y0; y < y0 + h; y += 0.5) {
			for (let x = x0; x < x0 + w; x += 0.5) {
				const dx = x - W / 2;
				const dy = y - H / 2;
				const px = Math.round(W / 2 + dx * cos - dy * sin);
				const py = Math.round(H / 2 + dx * sin + dy * cos);
				if (px >= 0 && px < W && py >= 0 && py < H) grey[py * W + px] = 20;
			}
		}
	};
	return { grey, ink };
}

/**
 * Staves of music: five lines, a clef and a key signature at the left of each staff when `clefs`,
 * a barline at each end, and noteheads with stems between. Deterministic.
 */
function score({ tilt = 0, clefs = true } = {}): Uint8Array {
	const { grey, ink } = paper(tilt);
	const gap = 14;
	const left = 120;
	const right = W - 120;
	let seed = 11;
	const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
	for (let s = 0; s < 9; s++) {
		const top = 140 + s * 150;
		for (let k = 0; k < 5; k++) ink(left, top + k * gap, right - left, 2);
		ink(left, top, 3, 4 * gap + 2);
		ink(right - 3, top, 3, 4 * gap + 2);
		// Without a clef the first note stands well clear of the barline, as in `fixtures/staff-page.png`.
		let x = left + 100;
		if (clefs) {
			// A treble clef's mass: a tall stroke through the staff and a bowl around its lower lines.
			ink(left + 22, top - gap, 4, 6 * gap);
			ink(left + 12, top + 2 * gap, 24, 2 * gap + 4);
			// Three sharps of a key signature.
			for (let k = 0; k < 3; k++) ink(left + 52 + k * 14, top + (k % 2) * gap, 9, gap + 6);
			x = left + 110;
		}
		while (x < right - 60) {
			const y = top + Math.floor(next() * 9) * (gap / 2) - gap / 2;
			ink(x, y, 18, 11);
			ink(x + 16, y - 44, 2, 48);
			x += 60 + Math.floor(next() * 3) * 30;
		}
	}
	return grey;
}

/** The page as RGBA, turned clockwise by whole quarters. */
function asPage(grey: Uint8Array, quarters: 0 | 1 | 2 | 3): Page {
	const sideways = quarters % 2 === 1;
	const width = sideways ? H : W;
	const height = sideways ? W : H;
	const rgba = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < H; y++) {
		for (let x = 0; x < W; x++) {
			let tx = x;
			let ty = y;
			if (quarters === 1) [tx, ty] = [H - 1 - y, x];
			else if (quarters === 2) [tx, ty] = [W - 1 - x, H - 1 - y];
			else if (quarters === 3) [tx, ty] = [y, W - 1 - x];
			const i = (ty * width + tx) * 4;
			rgba[i] = rgba[i + 1] = rgba[i + 2] = grey[y * W + x];
			rgba[i + 3] = 255;
		}
	}
	return { width, height, rgba };
}

const read = (page: Page) => detectPageOrientation(page.rgba, page.width, page.height);

describe('detectPageOrientation', () => {
	const upright = score();

	it('leaves an upright page as it came', () => {
		const turn = read(asPage(upright, 0));
		expect(turn.quarterTurns).toBe(0);
		expect(turn.staffLines).toBeGreaterThanOrEqual(40);
		expect(turn.staves).toBeGreaterThanOrEqual(8);
	});

	it.each([
		[1, 3],
		[2, 2],
		[3, 1]
	] as const)('turns a page lying %i quarter(s) clockwise back by %i', (lying, back) => {
		expect(read(asPage(upright, lying)).quarterTurns).toBe(back);
	});

	// The tilt is followed, not levelled: a tilted page is still read the right way up.
	it.each([2.5, -2.5])('reads a page tilted %f degrees the right way up', (tilt) => {
		expect(read(asPage(score({ tilt }), 0)).quarterTurns).toBe(0);
		expect(read(asPage(score({ tilt }), 2)).quarterTurns).toBe(2);
		expect(read(asPage(score({ tilt }), 1)).quarterTurns).toBe(3);
	});

	it('does not turn over a page of staves with no clef to say which end starts', () => {
		const bare = score({ clefs: false });
		expect(read(asPage(bare, 0)).quarterTurns).toBe(0);
		expect(read(asPage(bare, 2)).quarterTurns).toBe(0);
	});

	it('still turns a sideways page of bare staves a quarter, either way', () => {
		expect([1, 3]).toContain(read(asPage(score({ clefs: false }), 1)).quarterTurns);
	});

	it('leaves a page of text, a blank page, and a tiny picture as they came', () => {
		const { grey, ink } = paper();
		for (let line = 0; line < 30; line++) {
			for (let x = 120; x < W - 160; x += 22) ink(x, 140 + line * 44, 14, line % 3 === 0 ? 24 : 16);
		}
		expect(read(asPage(grey, 0))).toEqual(AS_IT_CAME);
		expect(read(asPage(grey, 1))).toEqual(AS_IT_CAME);
		expect(read(asPage(paper().grey, 0))).toEqual(AS_IT_CAME);
		expect(detectPageOrientation(new Uint8ClampedArray(32 * 32 * 4).fill(255), 32, 32)).toEqual(AS_IT_CAME);
	});

	it('answers the same page the same way every time', () => {
		const page = asPage(upright, 3);
		expect(read(page)).toEqual(read(page));
	});
});

describe('showsMusic', () => {
	const page = (staffLines: number, staves: number) => ({ quarterTurns: 2 as const, staffLines, staves });

	it('takes three staves, or the many lines of a bent page, for music', () => {
		expect(showsMusic(page(26, 3))).toBe(true);
		expect(showsMusic(page(41, 1))).toBe(true);
	});

	it('takes the frame of a cover for none', () => {
		expect(showsMusic(page(25, 2))).toBe(false);
		expect(showsMusic(AS_IT_CAME)).toBe(false);
	});
});

describe('stavesOf', () => {
	it('counts five even lines as a staff, and the lines of a frame as none', () => {
		expect(stavesOf([10, 16, 22, 29, 35, 80, 86, 92, 98, 104])).toBe(2);
		expect(stavesOf([10, 16, 22, 28, 50, 56, 90, 130, 134, 160])).toBe(0);
		expect(stavesOf([10, 40, 70, 100, 130])).toBe(0);
	});

	it('finds a staff after a stray line', () => {
		expect(stavesOf([2, 10, 16, 22, 28, 34])).toBe(1);
	});
});
