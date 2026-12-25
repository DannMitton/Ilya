/** N.204, entry 7: a slot's key begins with its word's key. `reseat.ts` moves a seat by swapping the word's half, and `text-diff.ts` re-keys by it. */
import { describe, expect, it } from 'vitest';
import { wordKey } from '$lib/text-diff';
import { slotKey } from './pairings';

describe('the word key and the slot key', () => {
	it('spell a word and a slot as stored songs do', () => {
		expect(wordKey(3, 12)).toBe('3-12');
		expect(slotKey({ lineIndex: 3, wordIndex: 12, slotIndex: 1 })).toBe('3-12-1');
	});
	it('agree on the word', () => {
		expect(slotKey({ lineIndex: 0, wordIndex: 7, slotIndex: 2 })).toBe(`${wordKey(0, 7)}-2`);
	});
});
