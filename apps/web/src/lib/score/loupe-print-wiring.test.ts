import { describe, expect, it, vi } from 'vitest';
import type { IngestedLend } from './bar-ranges';
import { printDeps, type PrintLend } from './loupe-print-wiring';

const ingested: IngestedLend = {
	result: {
		score: { vocalLine: [{ id: 'a', type: 'note', measureIndex: 0 }, { id: 'b', type: 'note', measureIndex: 1 }] as never, measures: [{ index: 0, number: '1' }, { index: 1, number: '2' }] },
		warnings: [{ code: 'other' }, { code: 'words-partly-read', bars: [[2, 2]] as never }],
	},
};

describe('printDeps', () => {
	const print = (over: Partial<PrintLend> = {}): PrintLend => ({ songId: () => 's', ingested: () => ingested, stored: () => null, line: () => ingested.result.score.vocalLine as never, markupOn: true, show: () => {}, ...over });
	it('lends the stored scan only where its reading has bands, as a pdf or an image by its name', () => {
		expect(printDeps(print()).scan()).toBeNull();
		const bands = [{ page: 1 }] as never;
		expect(printDeps(print({ stored: () => ({ reading: { bands }, bytes: new ArrayBuffer(1), fileName: 'a.PDF' }) })).scan()).toMatchObject({ systems: bands, kind: 'pdf' });
		expect(printDeps(print({ stored: () => ({ reading: { bands }, bytes: new ArrayBuffer(1), fileName: 'a.png' }) })).scan()?.kind).toBe('image');
		expect(printDeps(print({ stored: () => ({ reading: {}, bytes: new ArrayBuffer(1), fileName: 'a.png' }) })).scan()).toBeNull();
	});
	it('lists the banner\'s bars as song bars', () => {
		expect(printDeps(print()).toCheck()).toEqual([2]);
		expect(printDeps(print({ ingested: () => null })).toCheck()).toEqual([]);
	});
	it('opens the Loupe on the first note of the bar, and not with the wall down or on a bar with no note', () => {
		const show = vi.fn();
		printDeps(print({ show })).openAt(2);
		expect(show).toHaveBeenCalledWith('b');
		printDeps(print({ show, markupOn: false })).openAt(2);
		printDeps(print({ show })).openAt(9);
		expect(show).toHaveBeenCalledTimes(1);
	});

	it('opens a bar of rests on its rest, and says what the song\'s bars are', () => {
		const withRests: IngestedLend = {
			result: {
				score: { vocalLine: [{ id: 'r1', type: 'rest', measureIndex: 0 }, { id: 'r2', type: 'rest', measureIndex: 1 }, { id: 'n3', type: 'note', measureIndex: 2 }] as never, measures: [{ index: 0, number: '1' }, { index: 1, number: '2' }, { index: 2, number: '3' }] },
				warnings: [],
			},
		};
		const show = vi.fn();
		const deps = printDeps(print({ show, ingested: () => withRests, line: () => withRests.result.score.vocalLine as never }));
		deps.openAt(2);
		expect(show).toHaveBeenCalledWith('r2');
		deps.openAt(3);
		expect(show).toHaveBeenCalledWith('n3');
		expect(deps.bars()).toEqual([1, 2, 3]);
		expect(printDeps(print({ ingested: () => null })).bars()).toEqual([]);
	});
});
