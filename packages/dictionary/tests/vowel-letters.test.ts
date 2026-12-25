import { describe, expect, it } from 'vitest';
import { countModernVowelLetters, countVowelLetters, isModernVowelLetter, VOWEL_LETTER } from '../src/vowel-letters';

describe('the one list of vowel letters', () => {
	it('counts the old spelling in a printed text, and not in a transcribed one', () => {
		expect(countVowelLetters('тѣни')).toBe(2);
		expect(countModernVowelLetters('тѣни')).toBe(1);
	});
	it('reads й as a consonant, typed as one character or as two', () => {
		expect(countVowelLetters('мой')).toBe(1);
		expect(countVowelLetters('мо\u0438\u0306')).toBe(1);
	});
	it('reads either case, and keeps no state between calls', () => {
		expect([VOWEL_LETTER.test('Ю'), VOWEL_LETTER.test('Ю'), isModernVowelLetter('Ё')]).toEqual([true, true, true]);
	});
});
