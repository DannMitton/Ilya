/** What both parsers share, tested once (N.204, entry 16). */
import { describe, expect, it } from 'vitest';
import { accountForLength, chooseVocalPart, keepVerses } from './parser-core';
import type { Measure, ParseWarning, SyllableInfo } from './types';

const bar = (n: number, d: number): Measure => ({ index: 0, number: '1', expectedDuration: { numerator: n, denominator: d } }) as unknown as Measure;

describe('parser core', () => {
	it('chooses the first part with lyrics, and warns where there are none or several', () => {
		const run = (...has: boolean[]) => {
			const warnings: ParseWarning[] = [];
			return [chooseVocalPart(has, warnings), warnings.map((w) => w.code)];
		};
		expect(run(false, true)).toEqual([1, []]);
		expect(run(false, false)).toEqual([0, ['no-lyrics-found']]);
		expect(run(false, true, true)).toEqual([1, ['multiple-vocal-parts']]);
	});

	it('flags a short first bar as a pickup, and warns about any other wrong length', () => {
		const run = (mi: number, n: number) => {
			const warnings: ParseWarning[] = [];
			const m = bar(4, 4);
			accountForLength(m, mi, { numerator: n, denominator: 4 }, 'P1', warnings);
			return [m.isPickup, warnings.map((w) => w.code)];
		};
		expect(run(0, 1)).toEqual([true, []]);
		expect(run(0, 5)).toEqual([undefined, ['measure-duration-mismatch']]);
		expect(run(3, 1)).toEqual([undefined, ['measure-duration-mismatch']]);
		expect(run(3, 4)).toEqual([undefined, []]);
		expect(run(3, 0)).toEqual([undefined, []]);
	});

	it('keeps every verse in verse order, and writes no list for one verse', () => {
		const s = { text: 'а', type: 'whole', verseNumber: 1 } as SyllableInfo;
		keepVerses(s, new Map([[1, { text: 'а', type: 'whole' as const }]]));
		expect(s.versesInfo).toBeUndefined();
		keepVerses(s, new Map([[2, { text: 'и', type: 'start' as const }], [1, { text: 'а', type: 'whole' as const }]]));
		expect(s.verses).toEqual(['а', 'и']);
		expect(s.versesInfo?.map((v) => v.verseNumber)).toEqual([1, 2]);
	});
});
