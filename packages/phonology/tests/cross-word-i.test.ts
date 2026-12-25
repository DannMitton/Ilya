/**
 * Lane 159: `applyCrossWordI` on its own (Grayson 2012, pp. 38, 102-103, 131). The boundary is the voicing rule's: `hard`
 * is not crossed. WHEN IT FAILS: a soft final, a vowel, or a hard boundary gives [ɨ], or a hard final does not.
 */
import { describe, expect, it } from 'vitest';
import { isUnstressedConjunction, GraysonEngine } from '../src/index';
import { applyCrossWordI, endsInHardConsonant } from '../src/cross-word-i';
import type { CrossWordIWord } from '../src/cross-word-i';

const word = (ipa: string, rightBoundary: CrossWordIWord['rightBoundary'] = 'soft'): CrossWordIWord => ({
	ipaSurface: ipa,
	ipaUnderlying: ipa,
	rightBoundary,
	syllables: [{ ipa: ipa.replace(/^ˈ/, '').split(' ')[0] }],
	transcriptionLog: [{ ipa: 'x', features: { type: 'consonant' } }, { ipa: ipa.replace(/^ˈ/, '')[0], features: { type: 'vowel' } }],
});

describe('endsInHardConsonant', () => {
	it.each(['brɑt', 'k', 'uʃ', 'ɑtʲɪts', 'mʲɪʒ', 'on', 'stoɫ', 'bʲɪz', 'ʃː'])('%s is hard', (ipa) => expect(endsInHardConsonant(ipa)).toBe(true));
	it.each(['brɑtʲ', 'moj', 'kɔɲ', 'nɔtʃʲ', 'ɑʃʲʃʲ', 'vɑˈdɑ', ''])('%s is not', (ipa) => expect(endsInHardConsonant(ipa)).toBe(false));
});

describe('applyCrossWordI', () => {
	it('к Ивану: [i] becomes [ɨ] in the surface, the underlying form, the first syllable, and the log entry', () => {
		const words = [word('k', 'clitic'), word('iˈvɑnu', 'hard')];
		applyCrossWordI(words);
		expect(words[1].ipaSurface).toBe('ɨˈvɑnu');
		expect(words[1].ipaUnderlying).toBe('ɨˈvɑnu');
		expect(words[1].syllables![0].ipa.startsWith('ɨ')).toBe(true);
		expect(words[1].transcriptionLog![1]).toEqual({ ipa: 'ɨ', features: { type: 'vowel', crossWordHard: true } });
	});
	it('keeps a stress mark in front', () => {
		const words = [word('kot'), word('ˈiʃʲʃʲɪt', 'hard')];
		applyCrossWordI(words);
		expect(words[1].ipaSurface).toBe('ˈɨʃʲʃʲɪt');
	});
	it.each([
		['a hard boundary', [word('brɑt', 'hard'), word('i', 'hard')]],
		['a soft final', [word('brɑtʲ'), word('i', 'hard')]],
		['a final vowel', [word('vɑˈdɑ'), word('i', 'hard')]],
		['a word that does not begin with [i]', [word('brɑt'), word('ɑˈnɑ', 'hard')]],
	])('leaves %s alone', (_why, words) => {
		const before = JSON.stringify(words);
		applyCrossWordI(words);
		expect(JSON.stringify(words)).toBe(before);
	});
	it('runs inside the engine cross-word pass', () => {
		const words: any[] = [
			{ cyrillic: 'брат', ipaUnderlying: 'ˈbrɑt', rightBoundary: 'soft', boundarySource: 'auto', skipFinalDevoicing: false },
			{ cyrillic: 'и', ipaUnderlying: 'i', rightBoundary: 'hard', boundarySource: 'auto', skipFinalDevoicing: false },
		];
		GraysonEngine.applyCrossWordAssimilation(words);
		expect(words[1].ipaSurface).toBe('ɨ');
	});
});

describe('isUnstressedConjunction', () => {
	it('is the conjunction и unless the singer stressed it', () => {
		expect(isUnstressedConjunction('и')).toBe(true);
		expect(isUnstressedConjunction('И', 'dictionary')).toBe(true);
		expect(isUnstressedConjunction('и', 'user-tap')).toBe(false);
		expect(isUnstressedConjunction('ив')).toBe(false);
		expect(isUnstressedConjunction('и', undefined, 'краткое')).toBe(false); // the letter й «и краткое»
	});
});
