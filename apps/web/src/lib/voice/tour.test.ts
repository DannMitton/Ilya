import { describe, expect, it } from 'vitest';
import type { CalibratedFormant, Vowel } from './engine/types';
import { capturedReading } from './captured-reading.support';
import { TOUR_HARDEST, TOUR_ORDER, TOUR_SEVEN, firstVowel, nextVowel, vowelAfter } from './tour';

describe('Ilya’s linear order', () => {
	it('is the seven, then the three hardest, and matches the wizard’s lists', () => {
		expect([...TOUR_ORDER]).toEqual(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ']);
		expect([...TOUR_SEVEN]).toEqual(['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u']);
		expect([...TOUR_HARDEST]).toEqual(['ɨ', 'ɪ', 'ʌ']);
	});
	it('walks the whole order from the start, one vowel at a time, then is null', () => {
		const sung: Vowel[] = [];
		let last: Vowel | null = null;
		const seen: Vowel[] = [];
		for (let k = 0; k < 12; k++) {
			const n = nextVowel(sung, last);
			if (n === null) break;
			seen.push(n);
			sung.push(n);
			last = n;
		}
		expect(seen).toEqual([...TOUR_ORDER]);
		expect(nextVowel(sung, last)).toBeNull();
	});
});

describe('after a manual pick, Ilya carries on from the singer’s lead', () => {
	it('goes round the seven from the vowel just sung, wrapping', () => {
		expect(nextVowel(['ɑ'], 'ɑ')).toBe('o');
		expect(nextVowel(['ɑ', 'o', 'u'], 'u')).toBe('i'); // wraps to the first unsung of the seven
		expect(nextVowel(['e'], 'e')).toBe('ɛ');
	});
	it('skips what is already sung', () => {
		expect(nextVowel(['i', 'e', 'ɛ'], 'i')).toBe('a');
		expect(nextVowel(['o', 'u'], 'ɑ')).toBe('i');
	});
	it('takes the seven before the three hardest even when the lead was a hard one', () => {
		expect(nextVowel(['ɨ'], 'ɨ')).toBe('i');
		expect(nextVowel(['ʌ', 'i'], 'ʌ')).toBe('e');
	});
	it('goes to the three hardest only once the seven are sung, in their order', () => {
		const seven = [...TOUR_SEVEN];
		expect(nextVowel(seven, 'u')).toBe('ɨ');
		expect(nextVowel([...seven, 'ɨ'], 'ɨ')).toBe('ɪ');
		expect(nextVowel([...seven, 'ɨ', 'ɪ'], 'ɪ')).toBe('ʌ');
		expect(nextVowel([...seven, 'ɪ'], 'ɪ')).toBe('ɨ');
	});
	it('is null when all ten are sung', () => {
		expect(nextVowel(TOUR_ORDER, 'ʌ')).toBeNull();
		expect(nextVowel(TOUR_ORDER, null)).toBeNull();
	});
});

describe('where the capture screen opens', () => {
	const f = capturedReading(300, 1700);
	const has = (...vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, f])) as Partial<Record<Vowel, CalibratedFormant>>;
	it('on the first vowel Ilya’s order lacks, and on [i] with all ten recorded', () => {
		expect(firstVowel({})).toBe('i');
		expect(firstVowel(has('i', 'e'))).toBe('ɛ');
		expect(firstVowel(has('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'))).toBe('ɨ');
		expect(firstVowel(has(...TOUR_ORDER))).toBe('i');
	});
});

describe('after a vowel, with what was put off', () => {
	const SIX: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o'];
	const SEVEN: Vowel[] = [...SIX, 'u'];
	const ALL: Vowel[] = [...SEVEN, 'ɨ', 'ɪ', 'ʌ'];
	const base = { skipped: [] as Vowel[], apart: [] as Vowel[], ending: false };
	it('keeps the frys that stood apart for the end of the session, after the three hardest', () => {
		expect(vowelAfter({ ...base, done: ['i', 'e'], last: 'e', apart: ['i'] })).toEqual({ vowel: 'ɛ', why: 'next' });
		expect(vowelAfter({ ...base, done: SEVEN, last: 'u', apart: ['i'] })).toEqual({ vowel: 'ɨ', why: 'next' });
		expect(vowelAfter({ ...base, done: ALL, last: 'ʌ', apart: ['i', 'ʌ'] })).toEqual({ vowel: 'i', why: 'apart' });
		expect(vowelAfter({ ...base, done: ALL, last: 'i' })).toEqual({ vowel: null, why: 'apart' });
	});
	it('goes to them at once when the singer ends the session at seven', () => {
		expect(vowelAfter({ ...base, done: SEVEN, last: 'u', apart: ['a'], ending: true })).toEqual({ vowel: 'a', why: 'apart' });
		expect(vowelAfter({ ...base, done: SEVEN, last: 'a', ending: true }).vowel).toBeNull();
	});
	it('brings back a core vowel skipped as unclear first', () => {
		expect(vowelAfter({ ...base, done: SIX, last: 'o', skipped: ['u'], apart: ['i'] })).toEqual({ vowel: 'u', why: 'skipped' });
	});
});
