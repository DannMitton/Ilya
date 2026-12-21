import { describe, expect, it } from 'vitest';
import { ARRIVAL, cardScrollTop } from './word-arrival';

const win = { top: 100, bottom: 900 };

describe('the word card arrives (lane 178)', () => {
	it('a card wholly in view does not move the drawer', () => {
		expect(cardScrollTop({ scrollTop: 40, window: win, head: { top: 200, bottom: 240 }, card: { top: 300, bottom: 700 } })).toBeNull();
	});

	it('a card past the foot brings ANALYSIS to the top of the window', () => {
		expect(cardScrollTop({ scrollTop: 40, window: win, head: { top: 700, bottom: 740 }, card: { top: 800, bottom: 1200 } })).toBe(640);
	});

	it('a card above the window comes back down to it, never past the top', () => {
		expect(cardScrollTop({ scrollTop: 30, window: win, head: { top: -200, bottom: -160 }, card: { top: 0, bottom: 400 } })).toBe(0);
	});

	it('with no head found, the card itself goes to the top', () => {
		expect(cardScrollTop({ scrollTop: 0, window: win, head: null, card: { top: 950, bottom: 1300 } })).toBe(850);
	});

	it('the signal is one breath: under a second, a few pixels', () => {
		expect(ARRIVAL.durationMs).toBeLessThan(1000);
		expect(ARRIVAL.spread).toBeLessThanOrEqual(6);
	});
});
