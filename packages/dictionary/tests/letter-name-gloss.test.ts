/** Lane 155: a letter's name never prints as a word's gloss on the page, in either language. */
import { setDictionary } from '@ilya/dictionary';
import { describe, expect, it, beforeAll } from 'vitest';
import { isLetterNameGloss, formatGlossWithSource } from '../src/gloss';

describe('isLetterNameGloss', () => {
	it.each(['T, t', 'The Cyrillic…', 'The Cyrillic letter Х, х', 'The tenth letter…', 'The name of the…', 'the name of the letter Х, х', 'Name of the letter…', 'name of the Cyrillic letter А, а', 'A letter of the…', 'The Roman letter…', 'The archaic letter yat', 'The German letter H'])('names a letter: %s', (en) => {
		expect(isLetterNameGloss(en)).toBe(true);
	});
	it.each(['letter', 'love letter', 'letter of credit', 'capital letter or…', 'four-letter word', 'the name of the city Yerevan in Russian transcription till 1936', 'Cyrillic', 'D', 'quiet, still', ''])('is a meaning: %s', (en) => {
		expect(isLetterNameGloss(en)).toBe(false);
	});
});

describe('the page prints nothing for a letter-name entry (lane 155)', () => {
	beforeAll(() => {
		setDictionary({
			ти: { s: 0, p: 'noun', l: 'ти', g: { en: 'T, t', fr: 'T', t: 1 } },
			ха: { s: 0, p: 'noun', l: 'ха', g: { en: 'The Cyrillic…', fr: 'lettre kha', t: 1 }, E: 'The Cyrillic letter Х, х' },
			эривань: { s: 0, p: 'name', l: 'эривань', g: { en: 'the name of the…', fr: 'Erevan' }, E: 'the name of the city Yerevan in Russian transcription till 1936' },
		} as any);
	});
	for (const lang of ['en', 'fr'] as const) {
		it(`ти and ха print blank in ${lang}`, () => {
			expect(formatGlossWithSource({ en: 'T, t', fr: 'T', t: 1 } as any, 'ти', 'ти', lang).text).toBe('');
			expect(formatGlossWithSource({ en: 'The Cyrillic…', fr: 'lettre kha', t: 1 } as any, 'ха', 'ха', lang).text).toBe('');
		});
	}
	it('a truncated "the name of the…" that the full gloss shows is a city still prints', () => {
		expect(formatGlossWithSource({ en: 'the name of the…', fr: 'Erevan' } as any, 'эривань', 'эривань', 'fr').text).toBe('Erevan');
	});
});
