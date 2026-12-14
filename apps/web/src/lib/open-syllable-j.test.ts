/**
 * Lane 156: the open-syllable switch lets a syllable end in /j/. Grayson 2012, p. 207: "syllabify each word, so that each
 * syllable ends in a vowel or /j/". Before, the switch moved the ⟨й⟩ on with the consonants after it (здравствуйте
 * /ˈzdrɑ stvu jtʲɪ/, тайный /ˈtɑ jnɨj/); now the ⟨й⟩ and its /j/ stay. A ⟨й⟩ with only a vowel after it still becomes the
 * next syllable's onset. Measured on the 327 library poems: 293 word occurrences change (159 distinct words, 122 poems), every
 * one by the /j/ alone. WHEN IT FAILS: the open division moves a /j/ off its vowel, or changes a sound.
 */
import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '@ilya/phonology';
import { openSyllabify, rebuildIpaFromSyllables } from './syllable-utils';

const open = (word: string, stress: number) => {
	const s = openSyllabify(GraysonEngine.transcribe(word, stress).syllables);
	return { cy: s.map((x) => x.cyrillic).join('|'), ipa: rebuildIpaFromSyllables(s) };
};

describe('open syllables end in a vowel or /j/ (Grayson p. 207)', () => {
	it.each([
		['здравствуйте', 0, 'здра|вствуй|те', 'ˈzdrɑ stvuj tʲɪ'],
		['тайный', 0, 'тай|ный', 'ˈtɑj nɨj'],
		['дайте', 0, 'дай|те', 'ˈdɑj tʲɪ'],
		['тройка', 0, 'трой|ка', 'ˈtroj kɑ'],
	] as const)('%s', (word, stress, cy, ipa) => {
		expect(open(word, stress)).toEqual({ cy, ipa });
	});
	it('still opens the syllable before a consonant that is not й', () => {
		expect(open('поздно', 0).ipa).toBe('ˈpo znʌ');
		expect(open('весна', 1).ipa).toBe('vʲɪ ˈsnɑ');
	});
});
