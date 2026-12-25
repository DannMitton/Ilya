import { describe, expect, it } from 'vitest';
import { EXACT_WORDS, exactWord } from '../src/exact-words';
import { countModernVowelLetters } from '../src/vowel-letters';

const plain = (w: string) => w.replaceAll('\u0301', '').toLowerCase();

describe('the exact-word list', () => {
	it('marks one vowel in each entry, names a source, and lists no word twice', () => {
		for (const [word, source] of EXACT_WORDS) {
			const acutes = word.match(/[аеиоуыэюя]\u0301/giu)?.length ?? 0;
			expect(acutes + (word.match(/ё/giu)?.length ?? 0), word).toBe(1);
			expect(source.trim(), word).not.toBe('');
			expect(exactWord(word.replaceAll('\u0301', ''))!.stress, word).toBeLessThan(countModernVowelLetters(plain(word)));
		}
		const all = EXACT_WORDS.map(([w]) => plain(w));
		expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
	});

	it('answers for the printed spelling: е for ё, a capital at the head of a line, a hyphen taken out', () => {
		expect(exactWord('Ужель')).toEqual({ word: 'ужель', stress: 1 });
		expect(exactWord('залетных')).toEqual({ word: 'залётных', stress: 1 });
		expect(exactWord('самдруг')).toEqual({ word: 'сам-друг', stress: 1 });
		expect(exactWord('дом')).toBeNull();
	});

	it('keeps a name to its capital, and a word that is also a name to its small letter', () => {
		expect(exactWord('Садко')?.stress).toBe(1);
		expect(exactWord('садко')).toBeNull();
		expect(exactWord('лия')?.stress).toBe(1);
		expect(exactWord('Лия')).toBeNull();
		expect(exactWord('Белова')).toBeNull();
	});
});
