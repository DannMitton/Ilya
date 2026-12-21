/**
 * Lane 179: homr-web 0.2.0-ilya.12 keeps a page where one staff's crop had no
 * height. On IMG_6475 (an upright photographed score), staff 6 of 10 had a
 * neighbour whose detected lines overlap its own; homr's `_calculate_region`
 * bounded the crop by that neighbour, its bottom landed 486 px above its top,
 * and OpenCV's resize asserted "inv_scale_x > 0", so the whole page was refused
 * (CHANGES-ilya.md, 0.2.0-ilya.12). Now a neighbour that overlaps the staff is
 * ignored there; a region with any height is returned as homr has it.
 */
import { describe, expect, it } from 'vitest';
import { createStaff, createStaffPoint, staffRegion, staffRegions, createMultiStaff, type Staff } from 'homr-web/internal';

/** A straight staff from x 100 to 1100 with five lines `unit` apart, its top line at `top`. */
const staff = (top: number, unit = 10, lines = 5): Staff => {
	const ys = Array.from({ length: lines }, (_, i) => top + i * unit);
	return createStaff([createStaffPoint(100, ys, 0), createStaffPoint(1100, ys, 0)]);
};

const regionsOf = (...staffs: Staff[]) => staffRegions(staffs.map((s) => createMultiStaff([s])));

/** homr's `_calculate_region` as it was before 0.2.0-ilya.12. */
const homrRegion = (s: Staff, regions: ReturnType<typeof regionsOf>) => {
	const unit = s.averageUnitSize;
	const above = regions.filter(([minY]) => minY < s.minY).map(([, maxY]) => maxY);
	const below = regions.filter(([, maxY]) => maxY > s.maxY).map(([minY]) => minY);
	return [
		Math.trunc(s.minX - 2 * unit),
		Math.trunc(Math.max(s.minY - 4 * unit, above.length === 0 ? 0 : Math.max(...above))),
		Math.trunc(s.maxX + 2 * unit),
		Math.trunc(Math.min(s.maxY + 4 * unit, below.length === 0 ? 1e12 : Math.min(...below)))
	];
};

const height = ([, top, , bottom]: readonly number[]) => bottom - top;

describe('homr-web cuts a staff whose neighbour overlaps it', () => {
	// Staff 6: lines at 1000 to 1040. A neighbour detected from 990 to 1600
	// starts above it and ends far below it, as a misread tall staff does.
	const six = staff(1000);
	const overlapping = staff(990, 152.5);
	const failing = regionsOf(staff(700), six, overlapping);

	it('the old region has no height on this layout (the refused page)', () => {
		expect(height(homrRegion(six, failing))).toBeLessThanOrEqual(0);
	});

	it('ignores the overlapping neighbour and uses the staff\'s own margins', () => {
		const region = staffRegion(six, failing);
		expect(region).toEqual([80, 960, 1120, 1080]);
		expect(height(region)).toBeGreaterThan(0);
	});

	it('still bounds the crop by the neighbours that clear the staff', () => {
		const regions = regionsOf(staff(925), six, overlapping, staff(1050));
		expect(height(homrRegion(six, regions))).toBeLessThanOrEqual(0);
		expect(staffRegion(six, regions)).toEqual([80, 965, 1120, 1050]);
	});
});

describe('homr-web cuts every other staff as homr does', () => {
	const six = staff(1000);
	const layouts: [string, Staff[]][] = [
		['neighbours clear of the margins', [staff(800), six, staff(1200)]],
		['neighbours inside the margins', [staff(900), six, staff(1060)]],
		['a neighbour below that starts inside the staff but leaves room', [six, staff(1020, 40)]],
		['the staff alone', [six]]
	];
	for (const [name, staffs] of layouts) {
		it(name, () => {
			const regions = regionsOf(...staffs);
			expect(height(homrRegion(six, regions))).toBeGreaterThan(0);
			expect(staffRegion(six, regions)).toEqual(homrRegion(six, regions));
		});
	}
});
