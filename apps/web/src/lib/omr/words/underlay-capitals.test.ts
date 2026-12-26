import { describe, expect, it } from 'vitest';
import { noStopsInside, smallInside, smallInsideWords, stopInsideWord } from './underlay-capitals';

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

describe('stopInsideWord', () => {
	const row = (...texts: string[]) => texts.map((text, i) => ({ text, x0: i * 20, x1: i * 20 + 10 }));
	const holds = (...words: string[]) => (w: string) => words.includes(w.toLowerCase());
	const texts = (tokens: { text: string }[]) => tokens.map((t) => t.text);

	it('gives a word in the dictionary back its hyphen: «мгно. Ве-нье» is «мгно-Ве-нье»', () => {
		expect(texts(stopInsideWord(row('мгно.', 'Ве-', 'нье;'), holds('мгновенье')))).toEqual(['мгно-', 'Ве-', 'нье;']);
	});

	it('leaves the end of a sentence alone where either side is a word, or the whole is none', () => {
		expect(texts(stopInsideWord(row('мгно.', 'Ве-', 'нье;'), holds('мгновенье', 'мгно')))[0]).toBe('мгно.');
		expect(texts(stopInsideWord(row('мгно.', 'Ве-', 'нье;'), holds('мгновенье', 'венье')))[0]).toBe('мгно.');
		expect(texts(stopInsideWord(row('мгно.', 'Ве-', 'нье;'), holds('другое')))[0]).toBe('мгно.');
	});
});

describe('noStopsInside', () => {
	const word = (...texts: string[]) => ({ syllables: texts.map((text, note) => ({ note, text, syllabic: 'single' as const, sustained: false })) });
	const read = (...texts: string[]) => noStopsInside([word(...texts)], (w) => ['луговая', 'звезды'].includes(w))[0].syllables.map((s) => s.text);

	it('takes off a hyphen read as a stop inside a word the dictionary holds, and keeps the mark that ends it', () => {
		expect(read('лу.', 'го', 'ва', 'я...')).toEqual(['лу', 'го', 'ва', 'я...']);
		expect(read('звез', ':ды,')).toEqual(['звез', 'ды,']);
	});

	it('leaves a word the dictionary does not hold as it was read', () => {
		expect(read('Се.', 'виль')).toEqual(['Се.', 'виль']);
	});
});
