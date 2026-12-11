/**
 * N.204 lane 125, step 6 (entry 2, defects N204-n-D1 and D8): a word before an
 * ellipsis, in parentheses, or in curly quotation marks keeps its stress.
 *
 * The word-ending mark sets had lost their curly quotation marks, and the
 * engine's own cleaner in `lookupStress` had no ellipsis, no parentheses, and
 * no curly quote, so «города…» reached the dictionary as «города…» and missed.
 * A small dictionary keeps the lookups to the words named here.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setStressDictionary } from '@ilya/phonology';
import { processText } from './pipeline';
import { swapYoAt } from './yo-swap';

const DICTIONARY = {
	города: { s: 1, e: 'town', p: 'noun', l: 'город' },
	друг: { s: 0, e: 'friend', p: 'noun', l: 'друг' },
	забыл: { s: 1, e: 'forgot', p: 'verb', l: 'забыть' },
	'кто-то': { s: 0, e: 'someone', p: 'pron', l: 'кто-то' },
};

beforeAll(() => setStressDictionary(DICTIONARY));
afterAll(() => setStressDictionary({}));

const first = (text: string) => processText(text)[0].words[0];
const ipa = (text: string): string => processText(text)[0].words.map((w) => w.ipaDisplay).join(' ');

describe('a word beside an ellipsis, a parenthesis, or a curly quote keeps its stress', () => {
	it.each([
		['before an ellipsis', 'города…'],
		['in parentheses', '(города)'],
		['in English double quotes', '“города”'],
		['in German double quotes', '„города“'],
		['in single quotes', '‘города’'],
	])('%s', (_label, text) => {
		const w = first(text);
		const bare = first('города');
		expect(bare.stressIndex).toBe(1);
		expect(w.stressSource).toBe('dictionary');
		expect(w.stressIndex).toBe(bare.stressIndex);
		expect(w.ipaDisplay).toBe(bare.ipaDisplay);
	});

	it('the ellipsis makes a boundary: «друг… забыл» reads as «друг, забыл», not as the bare pair', () => {
		expect(ipa('друг… забыл')).toBe(ipa('друг, забыл'));
		expect(ipa('друг… забыл')).not.toBe(ipa('друг забыл'));
	});

	it('an apostrophe inside a word reads as on the base: «д’Артаньян»', () => {
		const w = first('д’Артаньян');
		expect([w.cyrillic, w.stressIndex, w.stressSource, w.ipaDisplay]).toEqual(BASE_DARTAGNAN);
	});

	it.each([['кто-то'], ['кто-то…'], ['(кто-то)']])('«%s» keeps the hyphen and the stress', (text) => {
		const w = first(text);
		expect(w.cyrillic).toContain('кто-то');
		expect(w.stressSource).toBe('dictionary');
		expect(w.stressIndex).toBe(first('кто-то').stressIndex);
	});
});

describe('the ё toggle counts past the new marks', () => {
	it.each([['(', '(все', '(всё'], ['…', '…все', '…всё'], ['“', '“все', '“всё'], ['„', '„все', '„всё'], ['‘', '‘все', '‘всё']])(
		'after «%s»',
		(_mark, typed, toggled) => {
			expect(swapYoAt(typed, [2])).toBe(toggled);
		},
	);
});

/** «д’Артаньян» at the base, a15baeb4: no dictionary entry, so no stress is inferred and no mark is drawn. Pinned, not endorsed. */
const BASE_DARTAGNAN: unknown[] = ['д\u2019Артаньян', -2, 'inferred', 'd\u0251r t\u0251 \u0272j\u0251n'];
