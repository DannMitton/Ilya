/** The one home for pitch arithmetic (N.204, entry 12): what every former copy answered. */
import { describe, expect, it } from 'vitest';
import { diatonicOf, hzOf, hzToPitch, isStep, midiOf, midiToPitch, pitchToHz, pitchToMidi, STEP_INDEX, STEPS } from './pitch';
import type { Pitch } from './types';

const p = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });

describe('pitch arithmetic', () => {
	it('counts MIDI numbers and stave steps from C', () => {
		expect([pitchToMidi(p('C', 4)), pitchToMidi(p('A', 4)), pitchToMidi(p('C', 4, -1))]).toEqual([60, 69, 59]);
		expect([diatonicOf(p('C', 4)), diatonicOf(p('B', 4)), diatonicOf(p('B', 4, -1))]).toEqual([28, 34, 34]);
		expect(STEPS.map((s) => STEP_INDEX[s])).toEqual([0, 1, 2, 3, 4, 5, 6]);
	});

	it('gives one frequency for a pitch, whichever door is used', () => {
		for (let midi = 24; midi <= 96; midi++) {
			const pitch = midiToPitch(midi);
			expect(pitchToMidi(pitch)).toBe(midi);
			expect(pitchToHz(pitch)).toBe(hzOf(midi));
			expect(hzToPitch(hzOf(midi))).toEqual(pitch);
		}
	});

	it('spells an unprinted pitch with naturals and sharps', () => {
		expect(Array.from({ length: 12 }, (_, i) => midiToPitch(60 + i)).map((x) => x.step + (x.alter ? '#' : ''))).toEqual(
			['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
		);
	});

	it('a measurement refuses a damaged pitch', () => {
		expect(() => midiOf({ step: 'H' as 'A', octave: 4, alter: 0 })).toThrow(RangeError);
		expect(() => midiOf(p('A', 4.5))).toThrow(TypeError);
		expect(() => hzOf(NaN)).toThrow(/finite/);
		expect([isStep('G'), isStep('H'), isStep(undefined)]).toEqual([true, false, false]);
	});
});
