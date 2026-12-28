/**
 * No meaning prints with half of a pair. «Понравился» printed "to please [with": the 20-character cut fell inside the
 * note "[with dative ‘someone’]". Every entry of the dictionary, as the page prints it and as its card's rows print it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { formatGlossWithSource, truncateGloss } from '@ilya/dictionary';
import { loadWholeDictionary } from '../shipped-dictionary.support';
import { cardReading } from './card-meanings';

const PAIRS = ['()', '[]', '{}', '«»', '“”'];

/** What is broken in a printed text: a bracket or a quotation mark without its partner, or a sign that joins it to nothing. */
function broken(text: string): boolean {
	const count = (mark: string) => text.split(mark).length - 1;
	return PAIRS.some(([open, close]) => count(open) !== count(close)) || count('"') % 2 === 1 || /[,;:]$|\s[/=+–-]$/.test(text);
}

describe('a printed meaning is whole', () => {
	let dictionary: Record<string, any>;
	beforeAll(() => {
		dictionary = loadWholeDictionary();
	}, 120_000);

	it('leaves a note in brackets out whole, closed or not', () => {
		expect(truncateGloss('to please [with dative ‘someone’]')).toBe('to please');
		expect(truncateGloss('to ford [with…')).toBe('to ford');
		expect(truncateGloss('reasonably [more or less] well')).toBe('reasonably well');
		expect(truncateGloss('to get [with в] by running or as if by running')).toBe('to get by running');
		expect(truncateGloss('[икру́]')).toBe('');
	});

	it('keeps phonetic letters, the word inside a link, and a quotation that fits', () => {
		expect(truncateGloss('prononcer g en [ɣ]')).toBe('prononcer g en [ɣ]');
		expect(truncateGloss('[[minou')).toBe('minou');
		expect(truncateGloss('"glory to the race"')).toBe('"glory to the race"');
	});

	it('drops the mark of a quotation it cannot finish, and a sign that joins it to nothing', () => {
		expect(truncateGloss('to cheat, to "stray from" or be unfaithful')).toBe('to cheat, to stray');
		expect(truncateGloss('« imaginer…')).toBe('imaginer');
		expect(truncateGloss('to be based / founded, to rest')).toBe('to be based');
	});

	it('holds for every word of the dictionary, on the page and in the card, in both languages', () => {
		const found = new Set<string>();
		const seen = new Set<string>();
		for (const word of Object.keys(dictionary)) {
			const entries = Array.isArray(dictionary[word]) ? dictionary[word] : [dictionary[word]];
			entries.forEach((entry: any, reading: number) => {
				for (const lang of ['en', 'fr'] as const) {
					const page = formatGlossWithSource(entry.g ?? entry.gloss, entry.l, word, lang, reading === 0);
					if (broken(page.text)) found.add(`${word}: ${page.text}`);
					// The forms of a word share its card: one form of each is enough.
					const card = [lang, entry.l, page.text, entry.E ?? '', entry.F ?? '', entry.e ?? '', entry.f ?? ''].join('|');
					if (seen.has(card)) continue;
					seen.add(card);
					const shown = { cleanWord: word, stressIndex: entry.s, gloss: page.text, glossMachine: page.machine, allDictEntries: [entry] };
					for (const { print } of cardReading(shown, entry, lang).parts) if (print !== undefined && broken(print)) found.add(`${word}, card: ${print}`);
				}
			});
		}
		expect([...found]).toEqual([]);
	}, 180_000);
});
