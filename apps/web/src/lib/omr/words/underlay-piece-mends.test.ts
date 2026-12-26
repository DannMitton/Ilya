import { describe, expect, it } from 'vitest';
import { joinSpacedLetters, mendPieces, mendVowelless, mendYatAndHardSign } from './underlay-piece-mends';
import type { Token } from './underlay-seat';

const words = new Set('зеленые его егозе уклоны фиалки фиал тебя себя огонь книги дни ба те бой покой покои тростнику трости'.split(' '));
const isWord = (w: string) => words.has(w);
const row = (...texts: string[]): Token[] => texts.map((text, i) => ({ text, x0: i * 100, x1: i * 100 + 40, syms: Array.from(text).map((c, k) => ({ c, x0: i * 100 + k * 8, x1: i * 100 + k * 8 + 7 })) }));
const mend = (texts: string[], today = true) => mendPieces(row(...texts), isWord, today).tokens.map((t) => t.text);

describe('mendPieces: one letter, in a word that came back in pieces', () => {
	it('reads a letter dropped in 1918 as the letter that makes the word, on a page in today\'s spelling only', () => {
		expect(mend(['е', '-', 'го', 'ѳе', '.', 'ле', 'ны', '-', 'е', 'ук', '-', 'ло', '-', 'ны'])).toEqual(['е', '-', 'го', 'зе', '.', 'ле', 'ны', '-', 'е', 'ук', '-', 'ло', '-', 'ны']);
		expect(mend(['его', 'уклоны', 'ѳ', '-', 'гонь'])).toEqual(['его', 'уклоны', 'о', '-', 'гонь']);
		expect(mend(['его', 'уклоны', 'ѳ', '-', 'гонь'], false)).toEqual(['его', 'уклоны', 'ѳ', '-', 'гонь']);
	});

	it('leaves a row full of such letters alone: it is another language', () => {
		expect(mend(['ѣе', 'ѳ', '-', 'гонь', 'пірѣ'])).toEqual(['ѣе', 'ѳ', '-', 'гонь', 'пірѣ']);
	});

	it('takes out an «н» read out of the «и» after it, with its box', () => {
		expect(mend(['фи', '-', 'ал', '.кни,'])).toEqual(['фи', '-', 'ал', '.ки,']);
		expect(mendPieces(row('фи-', 'ал', '.кни,'), isWord, true).tokens[2].syms?.map((y) => y.c).join('')).toBe('.ки,');
	});

	it('reads «яа» as «я», and «теба» as «тебя», whole or in pieces', () => {
		expect(mend(['те', '-', 'бяа'])).toEqual(['те', '-', 'бя']);
		expect(mend(['те', '-', 'ба'])).toEqual(['те', '-', 'бя']);
		expect(mend(['се-', 'ба'])).toEqual(['се-', 'бя']);
	});

	it('changes no word the dictionary holds, and none that a mark ends', () => {
		expect(mend(['книги', 'дни'])).toEqual(['книги', 'дни']);
		expect(mend(['те,', 'ба'])).toEqual(['те,', 'ба']);
	});

	it('changes nothing where two words are possible', () => {
		expect(mend(['его', 'уклоны', 'поко', '-', 'ѣ'])).toEqual(['его', 'уклоны', 'поко', '-', 'ѣ']);
	});
});

describe('mendPieces: a word read whole', () => {
	it('is left alone where a part of it is one letter from another: «трост-ни - ку» is «тростнику»', () => {
		expect(mend(['трост-', 'ни', '', 'ку.'])).toEqual(['трост-', 'ни', '', 'ку.']);
		expect(mend(['трост-', 'ни', '', 'дни'])).toEqual(['трост-', 'и', '', 'дни']);
	});
});

describe('mendVowelless: a syllable that came back with no vowel', () => {
	const mended = (...texts: string[]) => mendVowelless(row(...texts), (w) => ['роковой', 'огонь'].includes(w));

	it('reads «ѳ» as «е», and «н» after a consonant as «и», in the letters\u2019 boxes too', () => {
		expect(mended('лѳй', 'ѳшь', 'лн,', 'Нн', 'внль').map((t) => t.text)).toEqual(['лей', 'ешь', 'ли,', 'Ни', 'виль']);
		expect(mended('ѳшь')[0].syms?.map((y) => y.c).join('')).toBe('ешь');
	});

	it('leaves a piece with neither, one whose «н» stands after a soft sign, and every piece with a vowel', () => {
		const texts = ['бъ', 'рь', 'нь', 'ньцн', 'ѳе', 'льны', '-'];
		expect(mended(...texts).map((t) => t.text)).toEqual(texts);
	});

	it('leaves a smudge read as «ѳ» twice, since a syllable has one vowel (Sunless 6)', () => {
		expect(mended('лю', '-', 'Ѳѳ', 'у', '-', 'ют').map((t) => t.text)).toEqual(['лю', '-', 'Ѳѳ', 'у', '-', 'ют']);
	});

	it('reads «ѳ» as «о» where only that makes the word', () => {
		expect(mended('ро', '-', 'кѳ', '-', 'вой').map((t) => t.text)).toEqual(['ро', '-', 'ко', '-', 'вой']);
	});

	it('asks for the word past a wide hyphen: «ѳ — гонь» is «огонь» (Glazunov op. 27 no. 2)', () => {
		const wide = row('ритъ', '', 'ѳ', '', 'гонь').map((t) => (t.text === '' ? { ...t, longDash: true } : t));
		expect(mendVowelless(wide, (w) => w === 'огонь').map((t) => t.text)).toEqual(['ритъ', '', 'о', '', 'гонь']);
	});
});

describe('mendYatAndHardSign: one letter written as «ѣ» and «ъ»', () => {
	it('is «ъ» after another vowel, and «ѣ» where that makes the word or the only vowel', () => {
		const read = (...texts: string[]) => mendYatAndHardSign(row(...texts), (w) => ['тебѣ', 'ритѣ'].includes(w)).map((t) => t.text);
		expect(read('ритѣъ', 'тебѣъ,', 'гдѣъ', 'теръ')).toEqual(['ритъ', 'тебѣ,', 'гдѣ', 'теръ']);
	});
});

describe('joinSpacedLetters: a word printed with its letters spaced out', () => {
	const joined = (...texts: string[]) => joinSpacedLetters(row(...texts), (w) => ['кажется', 'небу', 'ней', 'я', 'во', 'один'].includes(w)).map((t) => t.text);

	it('reads «К а - жет - с я» as «Ка-жет-ся»', () => {
		expect(joined('К', 'а', '-', 'жет', '-', 'с', 'я')).toEqual(['Ка', '-', 'жет', '-', 'ся']);
	});

	it('leaves a small word that stands before a word', () => {
		expect(joined('к', 'не', '-', 'бу', 'с', 'ней', 'с', 'я')).toEqual(['к', 'не', '-', 'бу', 'с', 'ней', 'с', 'я']);
	});

	it('leaves «в» before a word that goes on past a long dash: «в о — дин» is «в о-дин»', () => {
		expect(joined('в', 'о', '', 'дин')).toEqual(['в', 'о', '', 'дин']);
		expect(joined('в', 'о', '', 'тот')).toEqual(['во', '', 'тот']);
	});

	it('leaves a consonant before a syllable that opens with one: «в ши-том» stays two words', () => {
		expect(joined('бе', '-', 'реж', '-', 'ку', '-', 'в', 'ши', '-', 'том')).toEqual(['бе', '-', 'реж', '-', 'ку', '-', 'в', 'ши', '-', 'том']);
	});
});
