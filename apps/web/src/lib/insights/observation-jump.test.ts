/** Lane 151: which copy of an observation the jump lands on, and how far it scrolls. The DOM walk itself is Playwright's (`e2e/insights-bar-jump.test.ts`). */
import { describe, expect, it } from 'vitest';
import { landingCopy, scrollDelta } from './observation-jump';

const rect = (top: number, height: number) => ({ top, bottom: top + height, height, left: 0, right: 100, width: 100, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
/** A fake copy: its top, and the part that holds it (or none). */
const copy = (top: number, part?: { top: number; height: number }) =>
	({
		getBoundingClientRect: () => rect(top, 40),
		parentElement: { closest: () => (part ? { getBoundingClientRect: () => rect(part.top, part.height) } : null) },
	}) as unknown as HTMLElement;

describe('landingCopy', () => {
	it('a copy in no part wins', () => {
		const free = copy(500);
		expect(landingCopy([free])).toBe(free);
	});
	it('of a cut entry, the copy whose top lies inside its part', () => {
		const tail = copy(-120, { top: 0, height: 200 }); // the part on the next page shows the entry's bottom; its top is above the window
		const head = copy(900, { top: 880, height: 60 });
		expect(landingCopy([tail, head])).toBe(head);
		expect(landingCopy([head, tail])).toBe(head);
	});
	it('none: null; none unclipped: the first', () => {
		expect(landingCopy([])).toBeNull();
		const a = copy(-50, { top: 0, height: 10 });
		expect(landingCopy([a])).toBe(a);
	});
});

describe('scrollDelta', () => {
	it('an entry already in full view does not scroll', () => {
		expect(scrollDelta(rect(100, 50), rect(0, 800))).toBe(0);
	});
	it('lane 151b: an entry under the desk head is not in view; it comes clear of the head', () => {
		expect(scrollDelta(rect(20, 100), rect(0, 800), 70)).toBe(20 + 50 - (70 + 365));
		const d = scrollDelta(rect(1000, 100), rect(0, 800), 70);
		expect(1000 + 100 - d).toBeLessThanOrEqual(800);
		expect(1000 - d).toBeGreaterThanOrEqual(70);
	});
	it('lane 151b: an entry taller than the clear space starts just below the head', () => {
		expect(scrollDelta(rect(1000, 900), rect(0, 800), 70)).toBe(930);
	});
	it('otherwise the entry is centred', () => {
		expect(scrollDelta(rect(1000, 100), rect(0, 800))).toBe(650);
		expect(scrollDelta(rect(-500, 100), rect(0, 800))).toBe(-850);
	});
});
