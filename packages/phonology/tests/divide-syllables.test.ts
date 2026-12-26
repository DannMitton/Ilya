import { describe, expect, it } from 'vitest';
import { countVowelLetters } from '@ilya/dictionary';
import { divideSyllables } from '../src/divide-syllables';
import { GraysonEngine } from '../src/engine';

describe('divideSyllables: one divider, one vowel to a piece', () => {
	it("divides a modern word as the engine does, in the word's own case", () => {
		expect(divideSyllables('Непроглядная')).toEqual(['Неп', 'рог', 'ляд', 'на', 'я']);
		for (const w of ['сердце', 'боится', 'бьющемся', 'объятья', 'мгновенья']) expect(divideSyllables(w)).toEqual(GraysonEngine.syllabify(w));
	});

	it('divides the old spelling, whose ѣ, і, and ѵ the engine does not count', () => {
		expect(GraysonEngine.syllabify('мнѣчто')).toHaveLength(1);
		expect(divideSyllables('мнѣчто')).toEqual(['мнѣч', 'то']);
		expect(divideSyllables('Тѣни')).toEqual(['Тѣ', 'ни']);
		expect(divideSyllables('міръ')).toEqual(['міръ']);
		expect(divideSyllables('Россія')).toEqual(['Рос', 'сі', 'я']);
	});

	it('keeps a word with no vowel, or one, in one piece', () => {
		for (const w of ['въ', 'к', 'жизнь', 'мой']) expect(divideSyllables(w)).toEqual([w]);
	});

	it('keeps its promise on anything a reader can give: the pieces rejoin, and each holds one vowel', () => {
		for (const w of ['сиѣхът', 'ѣе', 'гѣмірс', 'иноя', 'ааа', 'ъаъеъ', 'быющемся', 'ІѢѴ', 'йойой', 'стрстра', 'аьье']) {
			const pieces = divideSyllables(w);
			expect(pieces.join('')).toBe(w);
			expect(pieces.map(countVowelLetters)).toEqual(pieces.map(() => 1));
		}
	});
});
