import { describe, expect, it } from 'vitest';
import { smallInside, smallInsideWords } from './underlay-capitals';

const known = new Set(['долетает', 'каждой', 'душою', 'ночь', 'без', 'отъ', 'романс']);
const isWord = (w: string) => known.has(w);

describe('smallInside', () => {
	it('makes a capital inside a known word small', () => {
		expect(smallInside(['до', 'ле', 'Та', 'ет'], isWord)).toEqual(['до', 'ле', 'та', 'ет']);
		expect(smallInside(['каж', 'Дой,'], isWord)).toEqual(['каж', 'дой,']);
	});
	it("keeps the word's own first capital", () => {
		expect(smallInside(['Ду', 'шо', 'Ю,'], isWord)).toEqual(['Ду', 'шо', 'ю,']);
		expect(smallInside(['«Ду', 'шо', 'ю'], isWord)).toEqual(['«Ду', 'шо', 'ю']);
	});
	it('leaves a word set all in capitals', () => {
		expect(smallInside(['РО', 'МАНС'], isWord)).toEqual(['РО', 'МАНС']);
	});
	it('leaves a word the dictionary does not hold: the capital can open a second word', () => {
		expect(smallInside(['ночь', 'Без'], isWord)).toEqual(['ночь', 'Без']);
	});
	it('reads a small word folded onto its host as a word of its own', () => {
		expect(smallInside(['с\u00a0Отъ'], isWord)).toEqual(['с\u00a0Отъ']);
	});
});

describe('smallInsideWords', () => {
	const syllable = (note: number, text: string) => ({ note, text, syllabic: 'middle' as const, sustained: false });
	it('reads a word whole, with the syllables no note took', () => {
		const word = { syllables: [syllable(1, 'до'), syllable(2, 'Та'), syllable(3, 'ет')], noteless: [{ before: 1, text: 'ле' }] };
		const [now] = smallInsideWords([word], isWord);
		expect(now.syllables.map((y) => y.text)).toEqual(['до', 'та', 'ет']);
		expect(now.noteless).toEqual([{ before: 1, text: 'ле' }]);
	});
	it('hands back the word itself where nothing changes', () => {
		const word = { syllables: [syllable(1, 'ночь')] };
		expect(smallInsideWords([word], isWord)[0]).toBe(word);
	});
});
