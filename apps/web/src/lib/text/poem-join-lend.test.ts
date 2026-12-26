import { describe, expect, it } from 'vitest';
import type { IngestedLend } from '$lib/score/bar-ranges';
import { joinDeps, type JoinLend } from './poem-join-lend';

const ingested: IngestedLend = {
	result: {
		score: { vocalLine: [{ id: 'a', type: 'note', measureIndex: 0 }, { id: 'b', type: 'note', measureIndex: 1 }] as never, measures: [{ index: 0, number: '1' }, { index: 1, number: '2' }] },
		warnings: [{ code: 'other' }, { code: 'words-partly-read', bars: [[2, 2]] as never }],
	},
};
const doc = { id: 's', inputText: 'a', publishedPoem: 'b', readOnly: false };
const join = (over: Partial<JoinLend> = {}): JoinLend => ({ doc: () => doc, setLyrics: () => {}, ingested: () => ingested, scoreText: () => 'слова', lines: () => [], pairings: () => ({}), ready: () => true, hasScan: () => true, ...over });

describe('joinDeps', () => {
	it('lends a state with the score\'s words, events, the warning\'s bars, and readiness, for a scan', () => {
		const s = joinDeps(join()).state()!;
		expect(s.scanText).toBe('слова');
		expect(s.events).toHaveLength(2);
		expect(s.unreadBars).toEqual([[2, 2]]);
		expect(s.ready).toBe(true);
	});
	it('lends nothing without a score, without words, or without the scan\'s kept reading', () => {
		expect(joinDeps(join({ ingested: () => null })).state()).toBeNull();
		expect(joinDeps(join({ scoreText: () => '' })).state()).toBeNull();
		expect(joinDeps(join({ hasScan: () => false })).state()).toBeNull();
	});
});
