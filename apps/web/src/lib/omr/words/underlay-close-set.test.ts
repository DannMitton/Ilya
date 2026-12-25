import { describe, expect, it } from 'vitest';
import { mendCloseSet, pageInOldSpelling } from './underlay-close-set';
import type { Token } from './underlay-seat';

const words = new Set('тѣни березъ весной ликъ твой глядя если когда глазахъ хоть разъ увидѣлъ свои объ ятія зелень поли печаль ной тон той тотъ любовь отвѣтъ объя'.split(' '));
const isWord = (w: string) => words.has(w);
/** One token for each text, ten pixels a letter, with a box for each letter. «|» is a wide hyphen, which the row gives as a long dash. */
const row = (...texts: string[]): Token[] =>
	texts.map((text, i) => {
		const x0 = i * 200;
		if (text === '|') return { text: '', x0, x1: x0 + 30, longDash: true };
		const syms = Array.from(text).flatMap((c, k) => (/\p{L}/u.test(c) ? [{ c, x0: x0 + k * 10, x1: x0 + k * 10 + 8 }] : []));
		return { text, x0, x1: x0 + text.length * 10, syms };
	});
const mend = (...texts: string[]) => mendCloseSet(row(...texts), isWord).tokens.map((t) => t.text);

describe('mendCloseSet: words set close, and «и» read as «н»', () => {
	it('does both at once: «лнкътвойгля-дя» is «ликъ твой глядя»', () => {
		const m = mendCloseSet(row('разъ,', 'лнкътвойгля-', 'дя,'), isWord);
		expect(m.tokens.map((t) => t.text)).toEqual(['разъ,', 'ликъ', 'твой', 'гля-', 'дя,']);
		expect(m.mended).toEqual([{ from: 'лнкътвойглядя', to: 'ликъ твой глядя' }]);
	});

	it('gives each word its own letters\' boxes, and moves none', () => {
		const [a, b] = mendCloseSet(row('березъто', 'разъ'), isWord).tokens;
		expect([a.x0, a.x1, b.x0, b.x1]).toEqual([0, 58, 60, 80]);
		expect(b.syms).toEqual([{ c: 'т', x0: 60, x1: 68 }, { c: 'о', x0: 70, x1: 78 }]);
	});

	it('shares the box by letters where the letters have none of their own', () => {
		const { tokens } = mendCloseSet([{ text: 'березъто', x0: 0, x1: 80 }], (w) => isWord(w));
		expect(tokens.map((t) => [t.text, t.x0, t.x1])).toEqual([['березъто', 0, 80]]); // nothing says the old spelling
		const old = mendCloseSet([{ text: 'тѣни', x0: 0, x1: 40 }, { text: 'березъто', x0: 100, x1: 180 }], isWord).tokens;
		expect(old.slice(1).map((t) => [t.text, t.x0, t.x1])).toEqual([['березъ', 100, 160], ['то', 160, 180]]);
	});

	it('gives back the only vowel of a syllable, and cuts «въ» off', () => {
		expect(mend('вътѣ-', 'нн', 'разъ')).toEqual(['въ', 'тѣ-', 'ни', 'разъ']);
	});

	it('reads a word over a wide hyphen', () => {
		expect(mend('вес', '|', 'нон,', 'разъ')).toEqual(['вес', '', 'ной,', 'разъ']);
		expect(mend('у', '|', 'вн-', 'дѣлълнкъ,', 'разъ')).toEqual(['у', '', 'ви-', 'дѣлъ', 'ликъ,', 'разъ']);
	});

	it('cuts after a vowel only where «въ», «съ», «къ», or «бъ» follows', () => {
		expect(mend('Ког-', 'давъглазахъ')).toEqual(['Ког-', 'да', 'въ', 'глазахъ']);
		expect(mend('ес-', 'лнбъты', 'разъ')).toEqual(['ес-', 'ли', 'бъ', 'ты', 'разъ']);
		expect(mend('еслиразъ')).toEqual(['еслиразъ']);
	});

	it('leaves alone a word the dictionary holds, and one that no change explains', () => {
		expect(mend('тон', 'разъ')).toEqual(['тон', 'разъ']);
		expect(mend('кнзнь', 'разъ')).toEqual(['кнзнь', 'разъ']);
	});

	it('keeps «объятія» one word, and «печальной» too, where the dictionary lacks them', () => {
		expect(mend('объятія')).toEqual(['объятія']);
		expect(mend('печальной', 'разъ')).toEqual(['печальной', 'разъ']);
	});

	it('changes nothing where two writings are equally simple', () => {
		expect(mendCloseSet(row('мнр', 'разъ'), (w) => ['мир', 'разъ'].includes(w)).mended).toHaveLength(1);
		expect(mendCloseSet(row('анна', 'разъ'), (w) => ['аина', 'ання', 'айна'].includes(w)).mended).toEqual([]);
	});

	it('never leaves a syllable without a vowel: «сво-н» is «сво-и»', () => {
		expect(mendCloseSet(row('сво-', 'н', 'разъ'), (w) => ['свои', 'свой', 'разъ'].includes(w)).tokens.map((t) => t.text)).toEqual(['сво-', 'и', 'разъ']);
	});

	it('leaves a name, and part of a word at the row\'s edge, as they were read', () => {
		expect(mend('разъ', 'Лнкъ')).toEqual(['разъ', 'Лнкъ']);
		expect(mend('разъ!', 'Лнкъ')).toEqual(['разъ!', 'Ликъ']);
		expect(mend('разъ', 'вес-', 'нон-')).toEqual(['разъ', 'вес-', 'нон-']);
	});

	it('leaves both pieces of a word whose hyphen was read with a speck: «кня .- жна» is «княжна», not «кия жна»', () => {
		const known = (w: string) => ['кия', 'разъ'].includes(w);
		expect(mendCloseSet(row('разъ', 'кня', '.-', 'жна'), known).mended).toEqual([]);
		expect(mendCloseSet(row('разъ', 'жна', '.-', 'кня'), known).mended).toEqual([]);
		expect(mendCloseSet(row('разъ', 'кня', 'разъ'), known).mended).toEqual([{ from: 'кня', to: 'кия' }]);
	});

	it('keeps a last «н» in the new spelling, where «полн» is a word', () => {
		expect(mend('полн')).toEqual(['полн']);
		expect(mend('весн', 'разъ')).toEqual(['весн', 'разъ']);
	});

	it('takes the page\'s word for the old spelling where the row has nothing that tells', () => {
		expect(mendCloseSet(row('ты', 'весн', 'о-', 'нн'), (w) => ['очи', 'они', 'весн'].includes(w), true).mended).toEqual([{ from: 'онн', to: 'они' }]);
	});
});

describe('pageInOldSpelling', () => {
	it('asks the ends of the words, and a wide hyphen ends none', () => {
		expect(pageInOldSpelling([row('лѣсъ!', 'чер', '|', 'ты', 'тан', '|', 'на'), row('слышу', 'свѣтъ,')])).toBe(true);
		expect(pageInOldSpelling([row('лес!', 'чер', '|', 'ты'), row('слышу', 'свет,')])).toBe(false);
		expect(pageInOldSpelling([])).toBe(false);
	});

	it('cuts after a vowel between two words of six letters or more, and not between shorter ones', () => {
		const known = (w: string) => ['тревогѣ', 'мірской', 'печали', 'моей', 'суеты'].includes(w);
		const cut = (...texts: string[]) => mendCloseSet(row(...texts), known, true).tokens.map((x) => x.text);
		expect(cut('вътре-', 'во-', 'гѣмірс-', 'кой', 'суеты')).toEqual(['въ', 'тре-', 'во-', 'гѣ', 'мірс-', 'кой', 'суеты']);
		expect(cut('печалимоей')).toEqual(['печалимоей']);
	});
});
