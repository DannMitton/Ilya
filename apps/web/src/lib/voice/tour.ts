/**
 * Which vowel comes next (N.199 Step 1; ruling 11, Dann 2026-11-12 22:39 and 22:43). Ilya's linear order stays: the seven
 * the tour has always asked, [i e ɛ a ɑ o u], then the three hardest for a new singer to produce on demand, [ɨ ɪ ʌ].
 * None of the ten is optional (Dann, 2026-08-04): Ilya derives the three as an assistance until the singer chooses to sing them. After a manual pick Ilya carries on from
 * the singer's lead: round the seven from the vowel just sung, wrapping, and only then the three. It never starts a
 * take; the screen moves its selection and waits.
 */
import { CORE_VOWELS, isSung } from './engine/sung';
import type { CalibratedFormant, Vowel } from './engine/types';

export const TOUR_SEVEN: readonly Vowel[] = CORE_VOWELS;
export const TOUR_HARDEST: readonly Vowel[] = ['ɨ', 'ɪ', 'ʌ'];
export const TOUR_ORDER: readonly Vowel[] = [...TOUR_SEVEN, ...TOUR_HARDEST];

/**
 * @param sung the vowels with a stored reading, including the one just captured.
 * @param last the vowel just sung or picked, or null at the start.
 * @returns the next vowel, or null when none is left.
 */
export function nextVowel(sung: Iterable<Vowel>, last: Vowel | null): Vowel | null {
	const done = new Set<Vowel>(sung);
	const n = TOUR_ORDER.length;
	const at = last === null ? -1 : TOUR_ORDER.indexOf(last);
	// Round the seven from the singer's last vowel, wrapping.
	for (let q = 1; q <= n; q++) {
		const k = TOUR_ORDER[(at + q) % n];
		if (!done.has(k) && TOUR_SEVEN.includes(k)) return k;
	}
	// Then the three hardest, in their order.
	for (const k of TOUR_HARDEST) if (!done.has(k)) return k;
	return null;
}

/**
 * Which vowel comes after `last`, with what the singer put off in view. The core vowels come first, then the core vowels skipped as unclear, then the three hardest; and
 * the vowels whose two frys stood apart only once the rest is done (Dann 2026-12-26 07:27 UTC: "Ilya asks for a third at the end of your sample session").
 * `ending`: the singer has asked to finish without the three hardest, so what is left is what stood apart.
 */
export function vowelAfter(s: { done: Iterable<Vowel>; last: Vowel | null; skipped: readonly Vowel[]; apart: readonly Vowel[]; ending: boolean }): { vowel: Vowel | null; why: 'next' | 'skipped' | 'apart' } {
	const next = nextVowel([...s.done, ...s.skipped], s.last);
	if (next !== null && TOUR_SEVEN.includes(next)) return { vowel: next, why: 'next' };
	if (s.skipped.length > 0) return { vowel: s.skipped[0], why: 'skipped' };
	if (next !== null && !s.ending) return { vowel: next, why: 'next' };
	return { vowel: s.apart[0] ?? null, why: 'apart' };
}

/** Where the capture screen opens: the first vowel the order has not got, or [i] with all ten recorded. */
export const firstVowel = (profile: Partial<Record<Vowel, CalibratedFormant>>): Vowel => nextVowel(TOUR_ORDER.filter((v) => isSung(profile[v])), null) ?? 'i';
