import { afterEach, describe, expect, it, vi } from 'vitest';
import { clickLeavesLoupe, entryTapped } from './page-tap';

const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });
const note = (id: string, left: number, verse = false) => ({
	getAttribute: (name: string) => (name === (verse ? 'data-verse-hit' : 'data-hit') ? id : null),
	getBoundingClientRect: () => box(left, 100, 10, 110),
});
const sheet = { getBoundingClientRect: () => box(0, 0, 400, 600), querySelectorAll: () => [note('n1', 40), note('n2~v2', 200, true)] };

/** A click whose target stands inside the elements named, on a page where `topmost` says what covers the sheet. */
function click(x: number, y: number, inside: string[] = []): MouseEvent {
	const closest = (selector: string) => (inside.some((name) => selector.split(', ').includes(name)) ? {} : null);
	return { clientX: x, clientY: y, target: { closest } } as unknown as MouseEvent;
}
function page({ coarse = false, covered = false } = {}): void {
	vi.stubGlobal('document', { querySelectorAll: () => [sheet], elementFromPoint: () => ({ closest: () => (covered ? null : sheet) }) });
	vi.stubGlobal('window', { matchMedia: () => ({ matches: coarse }) });
}
afterEach(() => vi.unstubAllGlobals());

describe('with the Loupe up', () => {
	it('a click on the sheet sends it away, and a click beside the sheet does not', () => {
		page();
		expect(clickLeavesLoupe(click(50, 50), false)).toBe(true);
		expect(clickLeavesLoupe(click(500, 50), false)).toBe(false);
	});

	it('a click on the Loupe or an overlay of its own does not, even where the redraw took the target out of the page', () => {
		page();
		expect(clickLeavesLoupe(click(50, 50, ['.loupe']), false)).toBe(false);
		expect(clickLeavesLoupe(click(50, 50, ['[data-ks-overlay]']), false)).toBe(false);
		expect(clickLeavesLoupe(click(50, 50), true)).toBe(false);
	});
});

describe('with the Loupe down', () => {
	it('a tap takes the nearest note, a later verse by its own name', () => {
		page();
		expect(entryTapped(click(60, 150), false, [60, 150])).toBe('n1');
		expect(entryTapped(click(190, 150), false, [190, 150])).toBe('n2~v2');
	});

	it('a tap far from every staff does nothing, and a finger may miss by more than a mouse', () => {
		page();
		expect(entryTapped(click(60, 90), false, [60, 90])).toBeNull();
		page({ coarse: true });
		expect(entryTapped(click(60, 90), false, [60, 90])).toBe('n1');
		expect(entryTapped(click(60, 500), false, [60, 500])).toBeNull();
	});

	it('a tap on a button, on the drawer over the sheet, or begun on the Loupe does nothing', () => {
		page();
		expect(entryTapped(click(60, 150, ['button']), false, [60, 150])).toBeNull();
		expect(entryTapped(click(60, 150), true, [60, 150])).toBeNull();
		page({ covered: true });
		expect(entryTapped(click(60, 150), false, [60, 150])).toBeNull();
	});
});
