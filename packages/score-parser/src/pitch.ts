/**
 * What a pitch is worth: its MIDI number, its frequency, and its place on the
 * stave. The one home for all three (N.204, consolidation entry 12).
 *
 * Equal temperament at A4 = 440 Hz; middle C is C4, MIDI 60. This module
 * depends on nothing but the `Pitch` type.
 */
import type { Pitch } from './types';

type Step = Pitch['step'];

/** The seven letters in order from C. */
export const STEPS: readonly Step[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/** Semitones of each letter above C. */
export const STEP_SEMITONE: Readonly<Record<Step, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Stave steps of each letter above C. */
export const STEP_INDEX: Readonly<Record<Step, number>> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

export function isStep(x: unknown): x is Step {
	return typeof x === 'string' && (STEPS as readonly string[]).includes(x);
}

/** The stave step a pitch sits on, counted from C0. Its accidental does not move it. */
export function diatonicOf(p: Pitch): number {
	return p.octave * 7 + STEP_INDEX[p.step];
}

/** MIDI note number for a pitch (middle C = C4 = 60). */
export function pitchToMidi(p: Pitch): number {
	return (p.octave + 1) * 12 + STEP_SEMITONE[p.step] + p.alter;
}

/** `pitchToMidi` for a measurement, which must refuse a damaged pitch and not sum `NaN`. */
export function midiOf(pitch: Pitch): number {
	if (!isStep(pitch.step)) throw new RangeError(`Unknown pitch step ${JSON.stringify(pitch.step)}`);
	if (!Number.isInteger(pitch.octave)) throw new TypeError(`Pitch octave must be an integer`);
	return pitchToMidi({ ...pitch, alter: pitch.alter ?? 0 });
}

const equalTempered = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Frequency in Hz of a MIDI number (69 = A4 = 440 Hz), refusing one that is not a number. */
export function hzOf(midi: number): number {
	if (!Number.isFinite(midi)) throw new TypeError(`MIDI number must be finite, got ${String(midi)}`);
	return equalTempered(midi);
}

/** Frequency in Hz for a pitch. */
export function pitchToHz(p: Pitch): number {
	return equalTempered(pitchToMidi(p));
}

/** The nearest MIDI number to a frequency. */
export function nearestMidi(hz: number): number {
	return Math.round(69 + 12 * Math.log2(hz / 440));
}

/** Chromatic spelling for a pitch that no page spells: naturals and sharps. */
export const SHARP_SPELLING: ReadonlyArray<{ step: Step; alter: number }> = STEPS.flatMap((step): Array<{ step: Step; alter: number }> =>
	step === 'E' || step === 'B' ? [{ step, alter: 0 }] : [{ step, alter: 0 }, { step, alter: 1 }],
);

/** A MIDI number as a pitch, spelled with naturals and sharps. */
export function midiToPitch(midi: number): Pitch {
	const spelling = SHARP_SPELLING[((midi % 12) + 12) % 12];
	return { step: spelling.step, octave: Math.floor(midi / 12) - 1, alter: spelling.alter };
}

/** The nearest musical pitch to a frequency, spelled with naturals and sharps. */
export function hzToPitch(hz: number): Pitch {
	return midiToPitch(nearestMidi(hz));
}

/** Signed interval in cents from `a` to `b` (positive when b is higher). */
export function centsBetween(aHz: number, bHz: number): number {
	return 1200 * Math.log2(bHz / aHz);
}
