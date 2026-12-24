/**
 * What each printed note value is worth, in whole notes, and what its dots add:
 * the one home for both (N.204, consolidation entry 11).
 */
import { frac } from './fraction';
import type { Fraction, NoteBase } from './types';

export const NOTE_VALUES: Readonly<Record<NoteBase, Fraction>> = {
	breve: { numerator: 2, denominator: 1 },
	whole: { numerator: 1, denominator: 1 },
	half: { numerator: 1, denominator: 2 },
	quarter: { numerator: 1, denominator: 4 },
	eighth: { numerator: 1, denominator: 8 },
	'16th': { numerator: 1, denominator: 16 },
	'32nd': { numerator: 1, denominator: 32 },
	'64th': { numerator: 1, denominator: 64 },
	'128th': { numerator: 1, denominator: 128 },
};

export function isNoteBase(x: unknown): x is NoteBase {
	return typeof x === 'string' && Object.hasOwn(NOTE_VALUES, x);
}

/** `length` with `dots`: each dot adds half of what precedes it, so n dots multiply by (2^(n+1) - 1) / 2^n. */
export function withDots(length: Fraction, dots: number): Fraction {
	const pow = 2 ** dots;
	return frac(length.numerator * (2 * pow - 1), length.denominator * pow);
}

/** The length of a printed value with its dots, before any tuplet. */
export function noteLength(base: NoteBase, dots = 0): Fraction {
	return withDots(NOTE_VALUES[base], dots);
}

/** Whether a head of this value carries a stem: every value shorter than a whole note. */
export const hasStem = (base: NoteBase): boolean => base !== 'whole' && base !== 'breve';
