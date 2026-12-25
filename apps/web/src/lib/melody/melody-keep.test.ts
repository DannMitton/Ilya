import { beforeEach, describe, expect, it, vi } from 'vitest';

const lay = vi.hoisted(() => vi.fn(() => ({ pages: ['<svg/>'] })));
vi.mock('./melody-pages', () => ({ paginateMelody: lay }));
import { keptPages } from './melody-keep';

const prepared = {};
const input = (withheld: string[], { font = prepared, height = 756, at = '1' }: { font?: object; height?: number; at?: string } = {}) =>
	({ pageHeight: height, analyzed: { generatedAt: at }, channels: { withheldIpa: new Set(withheld) }, font: { prepared: font, family: 'Bravura' } }) as never;

describe('MELODY keeps its last layouts', () => {
	beforeEach(() => lay.mockClear());

	it('lays out once for the same inputs, though the objects and the time are new', () => {
		expect(keptPages(input(['a']))).toBe(keptPages(input(['a'], { at: '2' })));
		expect(lay).toHaveBeenCalledTimes(1);
	});

	it('keeps the three layouts of one visit', () => {
		const visit = () => { keptPages(input(['v'], { height: 862 })); keptPages(input(['v'])); keptPages(input(['v'], { font: visit })); };
		visit();
		visit();
		expect(lay).toHaveBeenCalledTimes(3);
	});

	it('lays out again when a set inside the inputs, or the font, changes', () => {
		keptPages(input(['b']));
		keptPages(input(['b', 'c']));
		keptPages(input(['b', 'c'], { font: {} }));
		expect(lay).toHaveBeenCalledTimes(3);
	});
});
