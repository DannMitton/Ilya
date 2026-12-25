import { describe, expect, it } from 'vitest';
import { mendPieces } from './underlay-piece-mends';
import type { Token } from './underlay-seat';

const words = new Set('зеленые его егозе уклоны фиалки фиал тебя себя огонь книги дни ба те бой покой покои'.split(' '));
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
