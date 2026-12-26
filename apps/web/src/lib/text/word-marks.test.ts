/**
 * word-marks.test.ts: one witness's marks, moved from `+page.svelte`'s handlers
 * with their bodies unchanged (rows 109 and 110). Two instances never share a key.
 */
import { describe, it, expect } from 'vitest';
import { WordMarks } from './word-marks.svelte';
import { diffWordGrid } from '$lib/text-diff';

describe('WordMarks, the set-aside rhyme', () => {
	it('toggles on and off, and a word with no entry keeps the matcher\'s reading', () => {
		const m = new WordMarks();
		m.toggleRhyme('1-0');
		expect(m.rhyme.get('1-0')).toBe(true);
		m.toggleRhyme('1-0');
		expect(m.rhyme.size).toBe(0);
	});

	it('loads, saves, and clears with the other maps', () => {
		const m = new WordMarks();
		m.toggleRhyme('1-0');
		const out = m.maps();
		expect([...out.rhyme]).toEqual([['1-0', true]]);
		const n = new WordMarks();
		n.load(out);
		expect(n.rhyme.get('1-0')).toBe(true);
		n.clear();
		expect(n.rhyme.size).toBe(0);
	});

	it('follows its word across an edit', () => {
		const m = new WordMarks();
		m.toggleRhyme('1-0');
		m.carry(diffWordGrid([['глубокой'], ['высокий']], [['дорогой'], ['глубокой'], ['высокий']]));
		expect([...m.rhyme.keys()]).toEqual(['2-0']);
	});
});

describe('WordMarks', () => {
	it('assigns, promotes a clitic, and reverts a stress mark', () => {
		const m = new WordMarks();
		m.assignStress('0-1', { isProclitic: true }, 1, 'user-dictionary');
		expect(m.stress.get('0-1')).toEqual({ stressIndex: 1, stressSource: 'user-dictionary', promotedFromClitic: true });
		m.assignStress('0-1', {}, 0, 'user-dictionary');
		expect(m.stress.get('0-1')?.promotedFromClitic).toBe(true);
		m.revertStress('0-1');
		expect(m.stress.size).toBe(0);
	});

	it('toggles ё, spot, and a syllable boundary', () => {
		const m = new WordMarks();
		m.toggleYo('0-0-2', 'user-dictionary');
		expect(m.yo.has('0-0-2')).toBe(true);
		m.toggleYo('0-0-2', null);
		expect(m.yo.size).toBe(0);
		// Setting off: the box offers "reconstitute", and a saved mark is the CHOICE (row 184 (word marks), Dann 22:20).
		m.toggleSpot('1-1', false);
		expect(m.spot.get('1-1')).toBe(true);
		m.toggleSpot('1-1', false);
		expect(m.spot.size).toBe(0);
		// Setting on: the box offers "reduce", and the saved choice is false.
		m.toggleSpot('1-1', true);
		expect(m.spot.get('1-1')).toBe(false);
		m.toggleSpot('1-1', true);
		expect(m.spot.size).toBe(0);
		m.setSyllable('0-0', { boundaries: [1] } as never);
		expect(m.syllables.size).toBe(1);
		m.setSyllable('0-0', null);
		expect(m.syllables.size).toBe(0);
	});

	it('keeps two witnesses\' marks apart', () => {
		const lyrics = new WordMarks();
		const poem = new WordMarks();
		poem.assignStress('0-0', {}, 1, 'user-dictionary');
		expect(lyrics.stress.size).toBe(0);
	});

	it('carries every map across a diff, the ё toggles by word', () => {
		const m = new WordMarks();
		m.assignStress('0-1', {}, 0, 'user-dictionary');
		m.toggleYo('0-1-3', 'user-dictionary');
		m.toggleSpot('0-1', false);
		m.carry(diffWordGrid([['а', 'б']], [['в'], ['а', 'б']]));
		expect([...m.stress.keys()]).toEqual(['1-1']);
		expect([...m.yo.keys()]).toEqual(['1-1-3']);
		expect([...m.spot.keys()]).toEqual(['1-1']);
		m.clear();
		expect(m.stress.size + m.yo.size + m.spot.size).toBe(0);
	});
});
