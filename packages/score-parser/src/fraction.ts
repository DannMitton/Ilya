/**
 * Exact fractions of a whole note: the one home for rhythm arithmetic
 * (N.204, consolidation entry 11). The readers, the measurements, and the app's
 * corrections all call this file, so a length is worked out one way everywhere.
 *
 * Floats would drift on dotted values and tuplets, which is where an exact
 * answer matters. This module depends on nothing but the `Fraction` type.
 */
import type { Fraction } from './types';

export const ZERO: Fraction = { numerator: 0, denominator: 1 };

/** Greatest common divisor, always at least 1, so a caller can divide by it. */
export function gcd(a: number, b: number): number {
	let x = Math.abs(a);
	let y = Math.abs(b);
	while (y) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x || 1;
}

/**
 * `numerator / denominator` in lowest terms, the sign on the numerator.
 * A zero denominator reads as no length (0/1): a damaged file must not put an
 * impossible length into a bar's sum. `normalizeFraction` throws instead.
 */
export function frac(numerator: number, denominator: number): Fraction {
	if (denominator === 0) return { numerator: 0, denominator: 1 };
	const g = denominator < 0 ? -gcd(numerator, denominator) : gcd(numerator, denominator);
	return { numerator: numerator / g + 0, denominator: denominator / g }; // + 0 turns -0 into 0
}

/** Lowest terms with a positive denominator, refusing a fraction that is not whole numbers. */
export function normalizeFraction(f: Fraction): Fraction {
	const { numerator: n, denominator: d } = f;
	if (!Number.isInteger(n) || !Number.isInteger(d)) {
		throw new TypeError(`Fraction must be integral, got ${n}/${d}`);
	}
	if (d === 0) throw new RangeError('Fraction denominator is zero');
	return frac(n, d);
}

export function addFrac(a: Fraction, b: Fraction): Fraction {
	return frac(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
}

export function subFrac(a: Fraction, b: Fraction): Fraction {
	return frac(a.numerator * b.denominator - b.numerator * a.denominator, a.denominator * b.denominator);
}

export function mulFrac(a: Fraction, b: Fraction): Fraction {
	return frac(a.numerator * b.numerator, a.denominator * b.denominator);
}

/** Negative when `a` is shorter, 0 when equal, positive when longer. */
export function fracCompare(a: Fraction, b: Fraction): number {
	return a.numerator * b.denominator - b.numerator * a.denominator;
}

/** Decimal value of a fraction. For display and comparison only, never for accumulation. */
export function fractionToNumber(f: Fraction): number {
	return f.numerator / f.denominator;
}
