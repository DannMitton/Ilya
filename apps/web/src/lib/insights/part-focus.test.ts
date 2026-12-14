import { describe, expect, it } from 'vitest';
import { outside } from './part-focus';

describe('a cut block’s clipped copies (lane 148, from lane 151)', () => {
	it('a control wholly above or below the part’s window is outside; one that shows, even in part, is not', () => {
		const frame = { top: 100, bottom: 200 };
		expect(outside({ top: 60, bottom: 100 }, frame)).toBe(true);
		expect(outside({ top: 200, bottom: 220 }, frame)).toBe(true);
		expect(outside({ top: 150, bottom: 170 }, frame)).toBe(false);
		expect(outside({ top: 190, bottom: 210 }, frame)).toBe(false);
	});
});
