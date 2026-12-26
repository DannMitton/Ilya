import { describe, expect, it } from 'vitest';
import type { WordStackData } from '$lib/types';
import { calculateDrawerWidth } from './drawer-width';

const word = (letters: number) => ({ displayLog: Array.from({ length: letters }, (_, i) => ({ syllableIndex: Math.floor(i / 2) })) }) as unknown as WordStackData;

describe('calculateDrawerWidth (N.204 unit g, 4.10)', () => {
	it('widens for a long word only into the room beside the 816 px sheet and its 64 px of desk', () => {
		expect(calculateDrawerWidth(word(16), 1600)).toBe(720);
		expect(calculateDrawerWidth(word(16), 1500)).toBe(620);
		expect(calculateDrawerWidth(word(16), 1400)).toBe(520);
		expect(calculateDrawerWidth(word(4), 1600)).toBe(520);
	});
});
