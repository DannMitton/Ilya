import { setDictionary } from '@ilya/dictionary';
import { beforeAll, describe, expect, it } from 'vitest';
import type { DictionaryEntry } from '@ilya/dictionary';
import { cardReading, dictionaryGloss, type CardWord } from './card-meanings';

const entry = (over: object) => ({ s: 0, l: 'слово', p: 'noun', ...over }) as unknown as DictionaryEntry;
const word = (e: DictionaryEntry, gloss: string, over: Partial<CardWord> = {}): CardWord => ({ cleanWord: 'слово', stressIndex: 0, gloss, allDictEntries: [e], ...over });
const parts = (E: string, gloss: string, lang: 'en' | 'fr' = 'en', over: object = {}) => {
	const e = entry({ [lang === 'fr' ? 'F' : 'E']: E, ...over });
	return cardReading(word(e, gloss), e, lang).parts;
};
beforeAll(() => setDictionary({} as never));

describe('the meanings of a card', () => {
	it('месяц: month opens, moon is offered once', () => {
		expect(parts('month; moon; moon', 'month')).toEqual([{ text: 'month', print: 'month', opening: true }, { text: 'moon', print: 'moon' }]);
	});
	it('French prints a lower-case letter, as the short glosses do; a name and an acronym keep theirs', () => {
		expect(parts('mois; Lune', 'mois', 'fr')[1]).toEqual({ text: 'lune', print: 'lune' });
		expect(parts('Aline; Alina', 'Aline', 'fr', { p: 'name' })[1].print).toBe('Alina');
		expect(parts('ça va; OK', 'ça va', 'fr')[1].print).toBe('OK');
	});
	it('labels and usage notes are text, and a repeated label is said once', () => {
		expect(parts('[with accusative]; onto; [with accusative]; toward; Used in set phrases; genitive singular of сло́во', 'onto').map((p) => [p.text, p.print])).toEqual([
			['[with accusative]', undefined], ['onto', 'onto'], ['toward', 'toward'], ['Used in set phrases', undefined], ['genitive singular of сло́во', undefined],
		]);
	});
	it('a long meaning prints within 20 characters', () => {
		const long = parts('how; as, however, however much', 'how')[1];
		expect(long).toEqual({ text: 'as, however, however much', print: 'as, however' });
	});
	it('a later meaning that prints the same words is text', () => {
		expect(parts('to be; to know: to be familiar with a person or a place; to know: to be in possession of a fact', 'to be').map((p) => p.print)).toEqual(['to be', 'to know', undefined]);
		expect(parts('merveilleux, tout à fait splendide; merveilleux, tout à fait excellent', 'beau', 'fr').map((p) => p.print)).toEqual(['beau', 'merveilleux', undefined]);
	});
	it('where the page prints two meanings, each can still be chosen alone', () => {
		expect(parts('month; moon', 'month, moon').map((p) => [p.print, p.opening])).toEqual([['month, moon', true], ['month', undefined], ['moon', undefined]]);
		expect(parts('mois; Lune', 'mois, lune', 'fr').map((p) => p.print)).toEqual(['mois, lune', 'mois', 'lune']);
	});
	it('the meaning the page opens on is always there, first where the card lacks it', () => {
		expect(parts('to be; there be', 'was').map((p) => [p.print, p.opening])).toEqual([['was', true], ['to be', undefined], ['there be', undefined]]);
		expect(parts('from; away from', 'from/out of')[0]).toEqual({ text: 'from', print: 'from/out of', opening: true });
	});
	it('a stray bracket and a semicolon in brackets do not break a meaning', () => {
		expect(parts('to like; to be fond of ); flame , fire', 'to like').map((p) => p.text)).toEqual(['to like', 'to be fond of', 'flame, fire']);
		expect(parts('one (a; b); two', 'one').map((p) => p.print)).toEqual(['one', 'two']);
	});
	it('the other language’s text is not a choice', () => {
		const e = entry({ E: 'guilt; blame' });
		expect(cardReading(word(e, ''), e, 'fr').parts).toEqual([{ text: 'guilt; blame' }]);
	});
	it('a machine translation keeps its flag on every meaning', () => {
		expect(parts('fugace; bref', 'fugace', 'fr', { T: 1 }).map((p) => p.machine)).toEqual([true, true]);
	});
});

describe('whose gloss it is', () => {
	it('a chosen meaning is the dictionary’s, and typed words are the singer’s', () => {
		const e = entry({ E: 'month; moon' });
		expect(dictionaryGloss(word(e, 'month'), 'moon', 'en')).toEqual({ machine: false });
		expect(dictionaryGloss(word(e, 'month'), 'the moon', 'en')).toBeNull();
		expect(dictionaryGloss({}, 'moon', 'en')).toBeNull();
	});
});
