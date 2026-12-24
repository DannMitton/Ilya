/** Syllables joined into a word where the hyphen was misread or missed (lane 188). */
import { describe, expect, it } from 'vitest';
import { joinGaps, verseWord } from './underlay-gap-join';
import { kindOf, type Seat } from './underlay-seat';
import { sewWords } from './underlay-words';

const seats = (...texts: string[]): Seat[] => {
	let note = 0;
	return texts.map((text, token) => {
		const kind = kindOf(text);
		return { token, kind, text, x: token * 50, note: kind === 'syllable' ? note++ : null, offset: null, by: null, unseated: false, runTogether: false, shared: false };
	});
};
const known = new Set(['заря', 'за', 'дай', 'дайте', 'те', 'бокалы', 'бока', 'песня', 'пес', 'ня', 'искал', 'скал', 'не', 'он', 'судьбою', 'бою', 'молчание']);
const isWord = (w: string) => known.has(w);
const words = (...texts: string[]) => sewWords(joinGaps(seats(...texts), isWord).seats).map((w) => w.syllables.map((s) => s.text).join(''));

describe('joinGaps', () => {
	it('joins two syllables with nothing between them where only the joined word is a word', () => {
		expect(words('за', 'ря')).toEqual(['заря']);
	});

	it('leaves two words that also make one word when joined, where the print says nothing', () => {
		expect(words('дай', 'те')).toEqual(['дай', 'те']);
	});

	it('takes a period between two of them for the hyphen, alone, at an end, or at a start', () => {
		expect(words('дай', '.', 'те')).toEqual(['дайте']);
		expect(words('пес.', 'ня')).toEqual(['песня']);
		expect(words('судь', '.бо-', 'ю')).toEqual(['судьбою']);
	});

	it('joins a longer run, over hyphens the reader did read', () => {
		expect(words('бо', '.', 'ка-', 'лы,')).toEqual(['бокалы,']);
	});

	it('does not join over a comma, a question mark, or into a capital', () => {
		expect(words('за,', 'ря')).toEqual(['за,', 'ря']);
		expect(words('за', '?', 'ря')).toEqual(['за', 'ря']);
		expect(words('за', 'Ря')).toEqual(['за', 'Ря']);
	});

	it('leaves no hyphen over a syllable the page dropped: «на мѳ-ня» is never «наня»', () => {
		const list = seats('на', '-', 'ня');
		const text = (dropped: Set<Seat>) => sewWords(joinGaps(list, isWord, dropped).seats).map((w) => w.syllables.map((s) => s.text).join(''));
		expect(text(new Set())).toEqual(['наня']);
		expect(text(new Set([list[2]]))).toEqual(['на', 'ня']);
		const carried = seats('вет-', 'ду');
		expect(sewWords(joinGaps(carried, isWord, new Set([carried[1]])).seats)).toHaveLength(2);
	});

	it('does not join over a line that sustains a syllable, or over letters the page dropped', () => {
		expect(words('за', '_', 'ря')).toEqual(['за', 'ря']);
		const given = seats('за', 'ря');
		expect(joinGaps(given, isWord, new Set([given[1]])).joined).toBe(0);
	});

	it('counts a word of one letter as a word', () => {
		expect(words('и', 'скал')).toEqual(['и', 'скал']);
	});

	it('moves no seat and counts its joins', () => {
		const given = seats('за', 'ря');
		const { seats: out, joined } = joinGaps(given, isWord);
		expect(joined).toBe(1);
		expect(out.filter((s) => s.kind === 'syllable')).toEqual(given);
		expect(joinGaps(seats('не', 'он'), isWord)).toEqual({ seats: seats('не', 'он'), joined: 0 });
	});
});

describe('verseWord', () => {
	it('knows the verse form of a word the dictionary lists in prose', () => {
		const verse = verseWord((w) => ['молчание', 'затмилась'].includes(w));
		expect(verse('молчанье')).toBe(true);
		expect(verse('затмилася')).toBe(true);
		expect(verse('молчать')).toBe(false);
	});
});
