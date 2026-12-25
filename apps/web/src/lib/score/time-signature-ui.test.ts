import { describe, expect, it, vi } from 'vitest';
import { timeSignatureUi } from './time-signature-ui.svelte';
import type { HeldBar } from './time-signature';

const held = (over: Partial<HeldBar> = {}): HeldBar => ({ bar: 2, openerId: 'x', signature: { beats: 4, beatType: 8 }, reading: { beats: 4, beatType: 8 }, ...over });

describe('the time signature card\'s state (QUEUE row 138, T1)', () => {
	it('opens on the held bar with its signature and the scope she last chose in it, and does not open on nothing', () => {
		timeSignatureUi.attach({ held: () => null, commit: () => {} });
		timeSignatureUi.show();
		expect(timeSignatureUi.open).toBe(false);
		timeSignatureUi.attach({ held: () => held({ signature: { beats: 3, beatType: 4 }, mine: { beats: 3, beatType: 4, through: 'end' } }), commit: () => {} });
		timeSignatureUi.show();
		expect(timeSignatureUi.open).toBe(true);
		expect(timeSignatureUi.parsed).toEqual({ beats: 3, beatType: 4 });
		expect(timeSignatureUi.through).toBe('end');
		timeSignatureUi.close();
		timeSignatureUi.attach({ held: () => held(), commit: () => {} });
		timeSignatureUi.show();
		expect(timeSignatureUi.through).toBe('next');
		timeSignatureUi.close();
	});
	it('a listed signature fills both fields, and only a time signature can be applied', () => {
		const commit = vi.fn();
		timeSignatureUi.attach({ held: () => held(), commit });
		timeSignatureUi.show();
		timeSignatureUi.choose(6, 8);
		expect(timeSignatureUi.valid).toBe(true);
		timeSignatureUi.beatType = 5;
		expect(timeSignatureUi.valid).toBe(false);
		timeSignatureUi.apply();
		expect(commit).not.toHaveBeenCalled();
		expect(timeSignatureUi.open).toBe(true);
		timeSignatureUi.beatType = null;
		expect(timeSignatureUi.valid).toBe(false);
		timeSignatureUi.choose(2, 2);
		timeSignatureUi.through = 'end';
		timeSignatureUi.apply();
		expect(commit).toHaveBeenCalledWith({ beats: 2, beatType: 2 }, 'end', undefined, false);
		expect(timeSignatureUi.open).toBe(false);
	});
	it('gives focus back to what opened it', () => {
		const focus = vi.fn();
		const el = { focus, isConnected: true } as unknown as HTMLElement;
		timeSignatureUi.attach({ held: () => held(), commit: () => {} });
		timeSignatureUi.show(el);
		timeSignatureUi.close();
		expect(focus).toHaveBeenCalledTimes(1);
	});

	it('opened from the score it asks for the bar of the entry tapped, and commits against that entry', () => {
		const commit = vi.fn();
		const held = vi.fn((id?: string) => (id === 'tapped' ? ({ bar: 6, openerId: 'tapped', signature: { beats: 3, beatType: 4 }, reading: { beats: 3, beatType: 4 } } as HeldBar) : null));
		timeSignatureUi.attach({ held, commit });
		timeSignatureUi.show(null, 'nowhere');
		expect(timeSignatureUi.open).toBe(false);
		timeSignatureUi.show(null, 'tapped');
		expect(timeSignatureUi.open).toBe(true);
		timeSignatureUi.choose(2, 4);
		timeSignatureUi.apply();
		expect(commit).toHaveBeenCalledWith({ beats: 2, beatType: 4 }, 'next', 'tapped', false);
	});
});
