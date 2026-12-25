/** A photograph's page levelled, and a band cut along a staff that climbs (lane 188). */
import { paperTone, type GreyPage } from '../grey-page';
import { describe, expect, it } from 'vitest';
import type { Staff } from '../staff-geometry';
import { bandAlongStaff, columnsOf, levelPage, staffDrift } from './underlay-photo';

const box = { cx: 0.5, cy: 0.5, w: 0.5, h: 0.5, index: 0 };

function drawn(width: number, height: number, tone: (x: number, y: number) => number): GreyPage {
	const data = new Uint8Array(width * height);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data[y * width + x] = tone(x, y);
	return { width, height, data };
}

const staffOf = (climb: number): Staff => {
	const xs = [...Array(21).keys()].map((i) => 100 + i * 40);
	return { xs, ls: xs.map((x) => [0, 1, 2, 3, 4].map((k) => 200 + k * 10 + ((x - 500) * climb) / 800)), space: 10, x0: 100, x1: 900 };
};

describe('levelPage', () => {
	it('gives back the page itself where the paper is even, so a scan is read as it was', () => {
		const page = drawn(400, 400, (x, y) => (y % 40 === 0 ? 20 : 250));
		expect(levelPage(page, [box])).toBe(page);
	});

	it('gives back the page itself where there is no staff to say what the paper is', () => {
		const page = drawn(400, 400, () => 14);
		expect(levelPage(page, [])).toBe(page);
	});

	it('finds the paper where a dark desk holds more of the picture than it does', () => {
		const paper = (x: number, y: number) => x > 80 && x < 320 && y > 80 && y < 320;
		const page = drawn(400, 400, (x, y) => (paper(x, y) ? (y % 40 === 0 ? 40 : 180) : 14));
		expect(paperTone(page.data)).toBe(14);
		const level = levelPage(page, [box]);
		expect(level.data[210 * 400 + 200]).toBe(255);
		expect(level.data[200 * 400 + 200]).toBeLessThan(80);
		expect(level.data[10 * 400 + 10]).toBeLessThan(60);
	});

	it('brings the lit and the dim side of a page to one white', () => {
		const page = drawn(400, 400, (x, y) => (y % 40 === 0 ? 30 : 250 - Math.round(x * 0.35)));
		const level = levelPage(page, [box]);
		expect(level.data[210 * 400 + 110]).toBe(255);
		expect(level.data[210 * 400 + 290]).toBe(255);
		expect(level.data[200 * 400 + 290]).toBeLessThan(100);
	});
});

describe('staffDrift and bandAlongStaff', () => {
	it('says nothing of a level staff', () => {
		expect(staffDrift(staffOf(0))).toBeNull();
		expect(staffDrift(staffOf(2))).toBeNull();
	});

	it('follows a staff that climbs, from its centre', () => {
		const drift = staffDrift(staffOf(-40));
		expect(drift?.(500)).toBeCloseTo(0, 3);
		expect(drift?.(100)).toBeCloseTo(20, 1);
		expect(drift?.(900)).toBeCloseTo(-20, 1);
	});

	it('brings a line that runs with the staff onto one row, at its own columns', () => {
		const staff = staffOf(-40);
		const page = drawn(1000, 400, (x, y) => (Math.abs(y - (300 - ((x - 500) * 40) / 800)) < 1.5 ? 0 : 255));
		const band = bandAlongStaff(page, staffDrift(staff), 100, 900, 280, 320);
		expect(band.x0).toBe(100);
		for (const x of [0, 200, 400, 600, 799]) expect(band.data[20 * band.width + x]).toBeLessThan(60);
	});

	it('reads the staff\'s own columns, two spaces past each end, within the page', () => {
		expect(columnsOf(staffOf(0), 1000)).toEqual([80, 920]);
		expect(columnsOf(staffOf(0), 905)).toEqual([80, 905]);
	});
});
