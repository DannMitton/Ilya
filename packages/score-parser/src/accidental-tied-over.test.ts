/**
 * Lane 180 (Dann, 2026-12-21): a note tied over a barline draws no sign inside a system, and keeps the rule's
 * sign where it opens one. Gould rule 119 (p. 81) recommends the restatement; Dann ruled it off.
 */
import { describe, expect, it } from 'vitest';
import { accidentalDrawn, carryIntoMeasure, newAccidentalCarry } from './accidental-carry';
import type { Pitch } from './types';

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });
type N = { m: number; p: Pitch; tie?: 'start' | 'stop' | 'continue' };

/** What each note draws, walking the line as the renderer does, from bar `from` (the system's first bar). */
function walk(notes: N[], fifths = 0, from = notes[0].m) {
	const carry = newAccidentalCarry(fifths);
	const turning: Record<string, number> = {};
	return notes
		.filter((n) => n.m >= from)
		.map((n) => {
			carryIntoMeasure(carry, turning, n.m);
			return accidentalDrawn({ pitch: n.p, tied: n.tie ? { type: n.tie } : undefined }, carry.fifths, carry.measureAcc, carry.prevMeasureAcc, n.m === carry.firstMeasure);
		});
}

describe('a note tied over a barline', () => {
	const tiedFs: N[] = [
		{ m: 10, p: P('F', 4, 1), tie: 'start' },
		{ m: 11, p: P('F', 4, 1), tie: 'stop' },
	];
	it('draws no sign inside a system (C major: F♯ tied into the next bar)', () => {
		expect(walk(tiedFs)).toEqual(['bare', 'none']);
	});
	it('draws no courtesy either (G major: the key\'s F♯ after an F♮ earlier in the bar)', () => {
		expect(walk([{ m: 10, p: P('F', 4, 0) }, { m: 10, p: P('F', 4, 1), tie: 'start' }, { m: 11, p: P('F', 4, 1), tie: 'stop' }], 1)).toEqual(['bare', 'bare', 'none']);
	});
	it('keeps the sign where the tied note opens a system', () => {
		expect(walk(tiedFs, 0, 11)).toEqual(['bare']);
	});
	it('a re-struck note of that pitch later in the bar still draws its sign', () => {
		expect(walk([...tiedFs, { m: 11, p: P('F', 4, 1) }])).toEqual(['bare', 'none', 'bare']);
	});
	it('a re-struck F♮ in that bar is cautioned, and so is one in the bar after', () => {
		expect(walk([...tiedFs, { m: 11, p: P('F', 4, 0) }])).toEqual(['bare', 'none', 'parens']);
		expect(walk([...tiedFs, { m: 12, p: P('F', 4, 0) }])).toEqual(['bare', 'none', 'parens']);
	});
	it('the middle of a longer tie draws nothing either', () => {
		expect(walk([...tiedFs.slice(0, 1), { m: 11, p: P('F', 4, 1), tie: 'continue' }, { m: 12, p: P('F', 4, 1), tie: 'stop' }])).toEqual(['bare', 'none', 'none']);
	});
	it('a sign the score prints, or the singer brackets, still draws', () => {
		const carry = newAccidentalCarry(0);
		carryIntoMeasure(carry, {}, 11);
		carryIntoMeasure(carry, {}, 12);
		expect(accidentalDrawn({ pitch: P('F', 4, 1), tied: { type: 'stop' }, accidentalDisplay: { print: { alter: 1, parens: true } } } as never, 0, carry.measureAcc, carry.prevMeasureAcc)).toBe('parens');
		expect(accidentalDrawn({ pitch: P('F', 4, 1), tied: { type: 'stop' }, accidentalDisplay: { form: 'parens' } } as never, 0, carry.measureAcc, carry.prevMeasureAcc)).toBe('parens');
	});
	// Desk review (2026-12-21): a scan reader can mark a tie between two different pitches (IMG_6473 bars 19 and 21,
	// IMG_6479 bar 4). Such a "tie" is a struck note: it keeps its sign.
	it('a "tie" from F to F♯ draws the ♯ (C major)', () => {
		expect(walk([{ m: 10, p: P('F', 4, 0), tie: 'start' }, { m: 11, p: P('F', 4, 1), tie: 'stop' }])).toEqual(['none', 'bare']);
	});
	it('a "tie" from E to G♯ draws the ♯ (C major)', () => {
		expect(walk([{ m: 10, p: P('E', 4, 0), tie: 'start' }, { m: 11, p: P('G', 4, 1), tie: 'stop' }])).toEqual(['none', 'bare']);
	});
	it('a "tie" between different pitches inside one bar draws as struck', () => {
		expect(walk([{ m: 10, p: P('E', 4, 0), tie: 'start' }, { m: 10, p: P('G', 4, 1), tie: 'stop' }])).toEqual(['none', 'bare']);
	});
	it('a "tie" from F♯ to F♮ draws the ♮', () => {
		expect(walk([{ m: 10, p: P('F', 4, 1), tie: 'start' }, { m: 11, p: P('F', 4, 0), tie: 'stop' }])).toEqual(['bare', 'parens']);
	});
});
