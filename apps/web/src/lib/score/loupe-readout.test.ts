import { describe, expect, it } from 'vitest';
import type { VocalLineEvent } from '@ilya/score-parser';
import { gapFollows, gapLine, headerLine, takenLine, type TakenValue } from './loupe-readout';
import type { PairingMap } from './slot-queue';

const quarter: TakenValue = { isRest: false, label: 'F3', base: 'quarter', dots: 0 };
const words = { language: 'en' as const, word: (base: string) => base };
const na = { kind: 'syllable', cyrillic: 'на' } as unknown as PairingMap[string];
const melisma = { kind: 'melisma' } as unknown as PairingMap[string];
const note = { id: 'n1', type: 'note', pitch: { step: 'F', octave: 3, alter: 0 } } as unknown as VocalLineEvent;
const label = (p: { step: string; octave: number }) => `${p.step}${p.octave}`;

describe('the taken note', () => {
	it('is named by its pitch, its value, and its syllable where it has one', () => {
		expect(takenLine(quarter, na, words)).toBe('F3 · Quarter · на');
		expect(takenLine(quarter, undefined, words)).toBe('F3 · Quarter');
		expect(takenLine(quarter, melisma, words)).toBe('F3 · Quarter');
	});

	it('has its beat in the header, with the pulse in a compound metre', () => {
		expect(headerLine(quarter, null, words)).toBe('F3 · Quarter');
		expect(headerLine(quarter, { beat: 2 }, words)).toBe('F3 · beat 2 · Quarter');
		expect(headerLine(quarter, { beat: 2, pulse: 3 }, words)).toBe('F3 · beat 2, pulse 3 · Quarter');
	});
});

describe('a gap', () => {
	it('is named by the note before it: its syllable, else its pitch', () => {
		expect(gapFollows(note, { n1: na }, {}, label)).toBe('на');
		expect(gapFollows(note, { n1: melisma }, {}, label)).toBe('F3');
		expect(gapFollows(null, {}, {}, label)).toBeNull();
	});

	it('at the head of the line follows nothing, and says so', () => {
		expect(gapLine('на', 'en')).toContain('на');
		expect(gapLine(null, 'en')).not.toBe('');
		expect(gapLine(null, 'fr')).not.toBe(gapLine(null, 'en'));
	});
});
