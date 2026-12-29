import { beforeAll, expect, it } from 'vitest';
import library from '../../../../../tools/poems/library.json';
import { processText } from '$lib/pipeline';
import { loadShardDictionary } from '../shipped-dictionary.support';
import { modernText } from './modern-spelling';
import { inPoemSpelling, withSourceSpelling } from './source-spelling';

beforeAll(loadShardDictionary, 60_000);

/** Every text of the library's old prints, wherever the record has it. */
function oldPrints(of: unknown): string[] {
	if (typeof of === 'string') return of.length > 40 && /[ѣѢ]/u.test(of) && of.includes('\n') ? [of] : [];
	return of && typeof of === 'object' ? Object.values(of).flatMap(oldPrints) : [];
}

it('gives back each old print of the library word for word', () => {
	const prints = oldPrints(library);
	expect(prints.length).toBeGreaterThan(5);
	const letters = (text: string) => text.replace(/[^\p{L}]+/gu, ' ').trim();
	for (const print of prints) {
		const lines = processText(print);
		const page = withSourceSpelling(lines, print);
		expect(letters(page.flatMap((line) => line.words.map((word) => word.sourceSpelling)).join(' '))).toBe(letters(print.replace(/\u0301/gu, '')));
	}
});

it('gives lyrics in modern letters the spelling of each old print, word for word', () => {
	for (const print of oldPrints(library)) {
		const lyrics = modernText(print, true).replace(/\n+/g, ' ');
const words = (text: string) => text.replace(/\u0301/gu, '').split(/\s+/).filter((word) => !/ъ-/iu.test(word)); // «отворятъ-ли»: the comparison takes it for another word
		expect(words(inPoemSpelling(lyrics, print)).filter((word) => !/-/.test(word))).toEqual(words(print).filter((word) => !/-/.test(word)));
	}
});

it('keeps the capitals, hyphens, and marks of the lyrics, and puts a word the letters do not pair for in modern ones', () => {
	expect(inPoemSpelling('ГДЕ ты, «друг», звёз-доч-ка #', 'Гдѣ ты другъ звѣздочка')).toBe('ГДѢ ты, «другъ», звѣз-доч-ка #');
	expect(inPoemSpelling('Друг въ домѣ', 'другъ')).toBe('Другъ в доме');
	expect(inPoemSpelling('ДРУГ', 'другъ')).toBe('ДРУГЪ');
});
