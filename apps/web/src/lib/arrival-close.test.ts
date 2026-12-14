import { describe, expect, it } from 'vitest';
import { closesDrawer, isRealPaste } from './arrival-close.svelte';

describe('CONTROLS steps aside after an arrival (lane 148 fix 1)', () => {
	it('only a real paste that changed the text counts', () => {
		expect(isRealPaste('insertFromPaste', 'a', 'ab')).toBe(true);
		expect(isRealPaste('insertFromPaste', 'a', 'a')).toBe(false);
		for (const kind of ['insertReplacementText', 'insertFromDrop', 'historyUndo', 'historyRedo', 'insertText', 'insertFromPasteAsQuotation', undefined])
			expect(isRealPaste(kind, 'a', 'b')).toBe(false);
	});
	it('closes only where the pull exists and the drawer is up', () => {
		expect(closesDrawer(true, true)).toBe(true);
		expect(closesDrawer(true, false)).toBe(false);
		expect(closesDrawer(false, true)).toBe(false);
	});
});
