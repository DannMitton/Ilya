import { describe, expect, it } from 'vitest';
import { joinVowellessPieces } from './underlay-fragments';
import type { Seat } from './underlay-seat';
import { kindOf } from './underlay-seat';
import { sewWords } from './underlay-words';

const WORDS = new Set(['жизнь', 'мной', 'грустью', 'тот', 'моя', 'будто', 'слеза']);
const VOWEL = /[аеёиоуыэюя]/i;

/** The words the page says, from a row's tokens: the pieces are joined, those with no vowel dropped, and the rest seated one to a note. */
function page(...texts: string[]): string[] {
	const units = texts.map((text, i) => ({ text, x0: i * 100, x1: i * 100 + 40 }));
	const refused = new Set(texts.flatMap((t, i) => (/\p{L}/u.test(t) && !VOWEL.test(t) ? [i] : [])));
	const { texts: out } = joinVowellessPieces(units, refused, (w) => WORDS.has(w));
	let note = 0;
	const seats = out.flatMap((text, i): Seat[] => {
		if (refused.has(i)) return [];
		const kind = kindOf(text);
		return [{ token: i, kind, text, x: i, note: kind === 'syllable' ? note++ : null, offset: 0, by: null, unseated: false, runTogether: false, shared: false }];
	});
	return sewWords(seats).map((w) => w.syllables.map((s) => s.text).join('|'));
}

describe('joinVowellessPieces', () => {
	it('keeps «знь» on «жизнь», and the hyphen no longer joins the word to the next', () => {
		expect(page('жи-', 'знь', 'моя')).toEqual(['жизнь', 'моя']);
		expect(page('жи', '-', 'знь', 'моя')).toEqual(['жизнь', 'моя']);
	});
	it('joins forward where the word goes on, over pieces side by side', () => {
		expect(page('гру', '-', 'с-', 'т-', 'ью')).toEqual(['гру|стью']);
		expect(page('гру', '-с-', 'тью')).toEqual(['гру|стью']);
		expect(page('моя', 'сл-', 'е-', 'за')).toEqual(['моя', 'сле|за']);
		expect(page('моя', 'с', '-', 'ле-', 'за')).toEqual(['моя', 'сле|за']);
	});
	it('leaves alone a piece no hyphen joins, a word the dictionary does not know, and a long dash', () => {
		expect(page('жи', 'знь')).toEqual(['жи']);
		expect(page('буд-', 'к', 'то')).toEqual(['буд|то']);
		expect(page('т—', 'от')).toEqual(['от']);
	});
});
