/**
 * Where the time-signature reader looks (`metre-windows.ts`), and which
 * staves are the voice's (`metre-model.ts`), on a hand-drawn page: a staff
 * of five lines 20 pixels apart, a bar line, and a stem with a notehead.
 */
import type { GreyPage } from '../grey-page';
import { describe, expect, it } from 'vitest';
import { bandOf, barLines, isCourtesyPlace, placesOf, windowsOf } from './metre-windows';
import { inkLevels, linesAt, staffIn } from '../staff-geometry';
import { barGaps, halves, voiceBoxes } from './metre-model';

const W = 1600;
const H = 400;
const TOP = 150;
const SPACE = 20;

function page(): GreyPage {
	const data = new Uint8Array(W * H).fill(255);
	const ink = (x: number, y: number) => {
		if (x >= 0 && y >= 0 && x < W && y < H) data[y * W + x] = 0;
	};
	for (let k = 0; k < 5; k++) for (let x = 100; x < 1500; x++) for (let t = 0; t < 2; t++) ink(x, TOP + k * SPACE + t);
	// a bar line at x 800, top line to bottom line
	for (let y = TOP; y <= TOP + 4 * SPACE + 1; y++) for (let x = 800; x < 803; x++) ink(x, y);
	// a stem at x 500 rising past the staff, with a notehead at its foot
	for (let y = TOP - 40; y <= TOP + 4 * SPACE + 1; y++) for (let x = 500; x < 503; x++) ink(x, y);
	for (let y = TOP + 70; y < TOP + 90; y++) for (let x = 480; x < 502; x++) ink(x, y);
	return { width: W, height: H, data };
}

const box = { cx: 800 / W, cy: (TOP + 2 * SPACE) / H, w: 1400 / W, h: (4.4 * SPACE) / H, index: 0 };

describe('staffIn', () => {
	it('finds the five lines inside homr’s box, and the staff’s ends', () => {
		const st = staffIn(page(), box, inkLevels(page()))!;
		expect(st).not.toBeNull();
		expect(st.space).toBeCloseTo(SPACE, 0);
		// each line is two rows of ink, so its centre is half a row below its top
		linesAt(st, 800).forEach((y, k) => expect(y).toBeCloseTo(TOP + k * SPACE + 0.5, 6));
		expect(st.x0).toBe(100);
		expect(st.x1).toBe(1499);
	});
});

describe('barLines and windowsOf', () => {
	it('takes the bar line and leaves the stem', () => {
		const g = page();
		const st = staffIn(g, box, inkLevels(g))!;
		expect(barLines(g, st, inkLevels(g))).toEqual([{ x0: 800, x1: 802 }]);
		const ws = windowsOf(g, st, 0, inkLevels(g));
		expect(ws.map((w) => [w.kind, w.x0, w.x1])).toEqual([
			['start', 100, 400],
			['bar', 803, 892],
		]);
		expect(isCourtesyPlace(ws[1])).toBe(false);
	});
});

/** Rachmaninoff op. 14 no. 2, bar 6: its bar line runs more than half a space past the staff, as a stem does, and a 2/4 stands after it. */
describe('a bar line that looks like a stem', () => {
	const past = (): GreyPage => {
		const g = page();
		for (let y = TOP; y <= TOP + 4 * SPACE + 14; y++) for (let x = 1100; x < 1104; x++) g.data[y * W + x] = 0;
		return g;
	};
	const note = (x: number, y = TOP + SPACE) => `<note><!-- imgpos: ${x}, ${y} --><pitch/></note>`;
	const song = (...bars: string[]) => `<score-partwise><part id="P1">${bars.map((b, i) => `<measure number="${i + 1}">${b}</measure>`).join('')}</part></score-partwise>`;

	it('is one where homr ends a bar there, and the stem at x 500 is still a stem', () => {
		const g = past();
		const ink = inkLevels(g);
		const st = staffIn(g, box, ink)!;
		expect(barLines(g, st, ink)).toEqual([{ x0: 800, x1: 802 }]);
		const gaps = barGaps(song(note(300) + note(490), note(850) + note(1000), note(1250)), st);
		expect(gaps).toEqual([[490, 850], [1000, 1250]]);
		expect(barLines(g, st, ink, gaps)).toEqual([{ x0: 800, x1: 802 }, { x0: 1100, x1: 1103 }]);
	});

	it('takes no stroke at a note, and no boundary from another staff or across a bar with no note on this one', () => {
		const g = past();
		const ink = inkLevels(g);
		const st = staffIn(g, box, ink)!;
		expect(barLines(g, st, ink, [[1000, 1110]])).toHaveLength(1);
		expect(barGaps(song(note(300), note(500, TOP + 400), note(900)), st)).toEqual([]);
	});
});

/**
 * A light scan: paper 230, staff lines 180, glyph ink 60. Every other page in these tests is two greys, and on those the
 * two levels read the same ink, so a reader handed the wrong one still passes. Here each of the four readers fails.
 */
function greyPage(): GreyPage {
	const data = new Uint8Array(W * H).fill(230);
	const fill = (grey: number, x0: number, x1: number, y0: number, y1: number) => {
		for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data[y * W + x] = grey;
	};
	const bottom = TOP + 4 * SPACE + 2;
	for (let k = 0; k < 5; k++) fill(180, 100, 1500, TOP + k * SPACE, TOP + k * SPACE + 2);
	fill(60, 800, 803, TOP, bottom); // a bar line
	fill(180, 795, 808, TOP - 18, TOP - 5); // pale ink above it: to the rule level, an overshoot that rules the bar line out
	fill(180, 1100, 1103, TOP, bottom); // a pale stroke from line to line: to the rule level, a second bar line
	return { width: W, height: H, data };
}

describe('the two ink levels', () => {
	it('takes the staff lines’ level from the page and, asked without homr’s boxes, keeps the glyphs’ at 140', () => {
		// anchor 180 (the staff lines are over one per cent of the page), paper 230: 180 + 0.85 × 50, rounded
		expect(inkLevels(greyPage())).toEqual({ rule: 223, glyph: 140 });
	});

	it('finds pale staff lines and their ends at the rule level, and reads the bar lines at the glyph level', () => {
		const g = greyPage();
		const ink = inkLevels(g);
		const st = staffIn(g, box, ink)!;
		expect(st).not.toBeNull();
		linesAt(st, 800).forEach((y, k) => expect(y).toBeCloseTo(TOP + k * SPACE + 0.5, 6));
		expect([st.x0, st.x1]).toEqual([100, 1499]);
		expect(barLines(g, st, ink)).toEqual([{ x0: 800, x1: 802 }]);
	});

	it('gives 255, never NaN, on a blank page and on white paper under one per cent ink', () => {
		const data = new Uint8Array(W * H).fill(255);
		expect(inkLevels({ width: W, height: H, data })).toEqual({ rule: 255, glyph: 140 });
		data.fill(0, 0, Math.floor(W * H * 0.009));
		expect(inkLevels({ width: W, height: H, data })).toEqual({ rule: 255, glyph: 140 });
	});
});

/** The page of `page()` as a pale scan: every pixel moved between `dark` for black ink and `paper` for white. */
function pale(dark: number, paper: number): GreyPage {
	const g = page();
	return { ...g, data: g.data.map((v) => Math.round(dark + ((paper - dark) * v) / 255)) };
}

describe('the glyph level of a page (QUEUE row 218)', () => {
	const glyphOf = (g: GreyPage) => inkLevels(g, [box]).glyph;

	it('finds the bar line of a pale scan, and the place after it, where 140 finds neither', () => {
		const g = pale(150, 230);
		const ink = inkLevels(g, [box]);
		expect(ink.glyph).toBe(194);
		const st = staffIn(g, box, ink)!;
		expect(barLines(g, st, { ...ink, glyph: 140 })).toEqual([]);
		expect(barLines(g, st, ink)).toEqual([{ x0: 800, x1: 802 }]);
		expect(windowsOf(g, st, 0, ink).map((w) => w.kind)).toEqual(['start', 'bar']);
	});

	it('keeps a bar line that 140 finds where thick staff lines at its end look like a notehead at the paler level', () => {
		const g = pale(120, 230);
		// a pale smudge round the bar line's top: ink at the page's level, paper at 140
		for (let y = TOP - 8; y < TOP + 9; y++) for (let x = 778; x < 799; x++) g.data[y * W + x] = Math.min(g.data[y * W + x], 160);
		const ink = inkLevels(g, [box]);
		expect(ink.glyph).toBeGreaterThan(160);
		const st = staffIn(g, box, ink)!;
		expect(barLines(g, st, ink)).toEqual([{ x0: 800, x1: 802 }]);
	});

	it('reads a clean scan and a dark photograph at 140, as before', () => {
		expect(glyphOf(page())).toBe(140);
		expect(glyphOf(pale(10, 190))).toBe(140);
	});

	it('takes the dark from the staves, so a page with little on it is judged as a full one', () => {
		const small = pale(150, 230);
		const rows = 8;
		const data = new Uint8Array(W * H * rows).fill(230);
		data.set(small.data);
		const g = { width: W, height: H * rows, data };
		expect(inkLevels(g, [{ ...box, cy: box.cy / rows, h: box.h / rows }]).glyph).toBe(194);
	});

	it('gives a level, never NaN, where the boxes hold no pixel of the page', () => {
		expect(inkLevels(page(), [{ ...box, cx: 3 }]).glyph).toBe(140);
	});
});

describe('bandOf and placesOf', () => {
	it('spreads a pale page’s greys to black and white for the network, and leaves a clean page alone', () => {
		const g = pale(150, 230);
		const ink = inkLevels(g, [box]);
		expect(ink.pale).toEqual({ dark: 150, paper: 230 });
		const st = staffIn(g, box, ink)!;
		const clean = bandOf(page(), st).band.data;
		const spread = bandOf(g, st, ink.pale).band.data;
		expect(Math.max(...spread.map((v, i) => Math.abs(v - clean[i])))).toBeLessThanOrEqual(2);
		expect(inkLevels(page(), [box])).toEqual({ rule: 217, glyph: 140 });
	});

	it('shrinks the staff to ten pixels a space, and places the seats on the second, middle, and fourth lines', () => {
		const g = page();
		const st = staffIn(g, box, inkLevels(g))!;
		const { band, y0, k } = bandOf(g, st);
		expect(k).toBeCloseTo(0.5, 2);
		expect(band.width).toBe(Math.trunc(W * k));
		const { xs, seats } = placesOf(windowsOf(g, st, 0, inkLevels(g))[0], y0, k);
		expect(xs.length).toBe(75);
		const s = seats(xs[10]);
		expect(s[1] - s[0]).toBeCloseTo(10, 0);
		expect(s[2] - s[1]).toBeCloseTo(10, 0);
		// the band is page ink, averaged: the top line's row is dark
		const row = Math.round((linesAt(st, 800)[0] - y0) * k);
		expect(band.data[row * band.width + 300]).toBeLessThan(160);
	});
});

describe('voiceBoxes', () => {
	it('takes the boxes nearest the first part’s notes', () => {
		const xml = `<score-partwise><part id="P1"><measure><note><!-- imgpos: 300, 190 --><pitch/></note></measure></part><part id="P2"><measure><note><!-- imgpos: 300, 320 --></note></measure></part></score-partwise>`;
		const staves = [
			{ cx: 0.5, cy: 190 / H, w: 0.8, h: 0.2, index: 0 },
			{ cx: 0.5, cy: 330 / H, w: 0.8, h: 0.2, index: 1 },
		];
		expect(voiceBoxes(xml, staves, H)).toEqual([0]);
	});

	/* QUEUE row 226: a page homr reads as one part, the voice resting over the piano's grand staves (song 3, page 6). */
	const onePart = `<score-partwise><part id="P1"><measure><attributes><staves>2</staves></attributes>${[100, 200, 300].map((y) => `<note><!-- imgpos: 300, ${y} --></note>`).join('')}</measure></part></score-partwise>`;
	const box = (y: number, h: number, index: number) => ({ cx: 0.5, cy: y / H, w: 0.8, h, index });

	it('leaves the piano out where one part covers the voice staff and the grand staves', () => {
		expect(voiceBoxes(onePart, [box(100, 0.025, 0), box(200, 0.087, 1), box(300, 0.087, 2)], H)).toEqual([0]);
	});

	it('finds no voice on a page of grand staves alone', () => {
		expect(voiceBoxes(onePart, [box(100, 0.087, 0), box(200, 0.085, 1), box(300, 0.088, 2)], H)).toEqual([]);
	});

	it('keeps every staff of a page that prints the voice alone', () => {
		expect(voiceBoxes(onePart.replace('<staves>2</staves>', ''), [box(100, 0.025, 0), box(200, 0.024, 1), box(300, 0.026, 2)], H)).toEqual([0, 1, 2]);
	});
});

describe('halves', () => {
	it('reads float16 little-endian bytes', () => {
		const b = new Uint16Array([0x3c00, 0xc000, 0x3555, 0x0001]);
		const f = halves(b.buffer);
		expect(f[0]).toBe(1);
		expect(f[1]).toBe(-2);
		expect(f[2]).toBeCloseTo(0.33325, 5);
		expect(f[3]).toBeCloseTo(2 ** -24, 30);
	});
});
