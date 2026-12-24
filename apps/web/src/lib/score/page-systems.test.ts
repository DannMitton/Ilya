import { describe, expect, it } from 'vitest';
import { systemIndexOf } from './loupe';
import { pageSystemOf, pageSystemRanges } from './page-systems';

describe('pageSystemRanges', () => {
	it('counts a system of later-pass bars only, so the ending of a six-system page is system 6 of 6', () => {
		// the strophic repeat fixture: two plain systems, a mixed one, two later-pass-only ones, the ending's
		const ranges = pageSystemRanges(['0-3', '4-7', '8-8', null, null, '9-10']);
		expect(ranges).toHaveLength(6);
		expect(systemIndexOf(ranges, 9) + 1).toBe(6);
		expect(systemIndexOf(ranges, 8) + 1).toBe(3);
	});
	it('gives a page with no later-pass system the numbers it always had', () => {
		const ranges = pageSystemRanges(['0-3', '4-7', '8-10']);
		expect(ranges).toHaveLength(3);
		expect(systemIndexOf(ranges, 5) + 1).toBe(2);
	});
	it('still drops a data-system value that does not parse', () => {
		expect(pageSystemRanges(['0-3', 'x', '4-7'])).toHaveLength(2);
	});
	it('no measure belongs to a later-pass-only system', () => {
		expect(systemIndexOf(pageSystemRanges([null]), 0)).toBe(-1);
	});
});

describe('pageSystemOf', () => {
	const own = ['0-3', '4-7', '8-8', null, null, '9-10'];
	const copies = [[], [], ['m3-0-1~v2', 'm4-0-1~v2'], ['m5-0-1~v2', 'm3-0-1~v3'], [], []];
	const page = { querySelectorAll: () => copies.map((ids) => ({ querySelectorAll: () => ids.map((id) => ({ getAttribute: () => id })) })) } as unknown as Element;
	const readingScore = { vocalLine: [3, 4, 5, 9].map((m) => ({ id: `m${m}-0-1`, measureIndex: m })) } as never;
	const at = (measure: number, place?: number) => pageSystemOf(page, pageSystemRanges(own), measure, { place, readingScore }) + 1;

	it('names the system the tapped verse stands on, not verse 1\'s', () => {
		expect([at(3), at(3, 1), at(3, 2), at(5, 2), at(3, 3)]).toEqual([1, 1, 3, 4, 4]);
	});
	it('names the notated system for a bar sung once', () => {
		expect(at(9, 2)).toBe(6);
	});
});
