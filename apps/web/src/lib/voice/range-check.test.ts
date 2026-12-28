import { describe, expect, it } from 'vitest';
import type { Pitch } from '@ilya/score-parser';
import { rangeNote } from './range-check';
import { TIER1 } from './voiceTypes';

const p = (step: string, octave: number, alter = 0) => ({ step, octave, alter }) as unknown as Pitch;

describe('the range note (approved 2026-09-30)', () => {
	it('speaks past the limit and its margin, by end, and names the limit', () => {
		expect(rangeNote('tenor', { rangeHigh: p('F', 5) }, undefined, 'en')).toBeNull();
		expect(rangeNote('tenor', { rangeHigh: p('C', 6) }, undefined, 'en')?.text).toBe(
			'Your range reaches above what Boldrey gives for tenor voices (up to E♭5; Boldrey 1994, p. 11). Some singers with that range feature a high extension, while others may find a neighbouring category suits them.'
		);
		expect(rangeNote('bass', { rangeLow: p('C', 2) }, undefined, 'en')).toBeNull();
		expect(rangeNote('baritone', { rangeLow: p('D', 2) }, undefined, 'fr')?.text).toMatch(/^Votre étendue dépasse vers le grave .* les voix de baryton \(jusqu’à G2; Boldrey 1994, p\. 11\)\./);
	});
	it('goes once answered, end by end, and returns for a new value', () => {
		const range = { rangeLow: p('C', 2), rangeHigh: p('C', 6) };
		const high = rangeNote('tenor', range, [], 'en')!;
		const low = rangeNote('tenor', range, [high.key], 'en')!;
		expect(low.text).toContain('below');
		expect(rangeNote('tenor', range, [high.key, low.key], 'en')).toBeNull();
		expect(rangeNote('tenor', { rangeHigh: p('D', 6) }, [high.key, low.key], 'en')).not.toBeNull();
	});
	it('says nothing with no type, "Not sure", no range, or a low note above the high one', () => {
		for (const type of [undefined, 'not-sure']) expect(rangeNote(type, { rangeHigh: p('C', 7) }, [], 'en')).toBeNull();
		expect(rangeNote('bass', undefined, [], 'en')).toBeNull();
		expect(rangeNote('bass', { rangeLow: p('C', 6), rangeHigh: p('C', 3) }, [], 'en')).toBeNull();
	});
	it('has limits for every named type', () => {
		for (const type of TIER1.filter((x) => x !== 'not-sure')) expect(rangeNote(type, { rangeHigh: p('C', 9) }, [], 'en'), type).not.toBeNull();
	});
});
