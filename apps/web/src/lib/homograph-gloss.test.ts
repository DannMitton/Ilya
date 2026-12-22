/**
 * Lane 181 (2026-12-22): the printed gloss names the reading the stress names. A form whose dictionary
 * gloss only points at its headword ("inflection of му́ка (múka)") took the headword's first entry, so
 * муки moved to му́ки still printed "flour, fine meal". Real dictionary, through `processText`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { getLemmaGloss, lemmaReading } from '@ilya/dictionary';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { resolveCardGloss } from './gloss-resolve';
import { processText } from './pipeline';

beforeAll(() => void loadRealDictionary(), 120000);

/** The one word's stress and gloss after the singer sets its stress. */
const chosen = (word: string, stressIndex: number, language: 'en' | 'fr') => {
	const w = processText(word, { language, userStressOverrides: new Map([['0-0', { stressIndex, stressSource: 'user-dictionary' as const }]]) })[0].words[0];
	return [w.stressIndex, w.gloss.toLowerCase()];
};

describe('a moved stress brings its own gloss', () => {
	it.each([
		['муки', 0, 'pain, anguish', 'supplice'],
		['муки', 1, 'flour, fine meal', 'farine'],
		['мукой', 0, 'pain, anguish', 'supplice'],
		['мукой', 1, 'flour, fine meal', 'farine'],
	])('%s stressed on %i', (word, s, en, fr) => {
		expect(chosen(word, s, 'en')).toEqual([s, en]);
		expect(chosen(word, s, 'fr')).toEqual([s, fr]);
	});

	it('prints a blank, not another word’s French, where the reading has none', () => {
		expect(chosen('выхожу', 0, 'en')).not.toEqual(chosen('выхожу', 2, 'en'));
		expect(chosen('выхожу', 0, 'fr')).toEqual([0, '']);
	});

	it('an aspect partner with the same English keeps the French', () => {
		expect(chosen('отрезала', 1, 'fr')).toEqual([1, 'couper']);
		expect(chosen('отрезала', 2, 'fr')).toEqual([2, 'couper']);
	});

	it('the card takes the same headword reading', () => {
		expect(resolveCardGloss({ s: 0, e: 'x of по́ра (póra)', E: 'x of по́ра (póra)', l: 'пора' }, 'порам', 'fr')?.text).toBe('Pore de la peau.');
	});
});

describe('lemmaReading', () => {
	const entries = [{ s: 1, l: 'мука' }, { s: 0, l: 'мука' }];
	it('reads the stress mark of the headword the gloss names', () => {
		expect(lemmaReading(entries, 'мука', 'genitive of му́ка (múka)')).toBe(entries[1]);
		expect(lemmaReading(entries, 'мука', 'genitive of мука́ (muká)')).toBe(entries[0]);
	});
	it('falls back to the first entry without a mark, or with an unknown one', () => {
		expect(lemmaReading(entries, 'мука', 'genitive of мука')).toBe(entries[0]);
		expect(lemmaReading(entries, 'мука', undefined)).toBe(entries[0]);
	});
	it('a meaning finds the entry that carries it: мумия at stress 0 has no French, and is not « momie »', () => {
		expect(lemmaReading([{ s: 0, e: 'a' }, { s: 1, e: 'b' }], 'мука', 'b')).toEqual({ s: 1, e: 'b' });
		expect(chosen('мумия', 0, 'fr')).toEqual([0, '']);
	});
	it('two entries that point at each other do not loop', () => {
		for (const w of ['мука', 'отрезать', 'измерять']) for (const m of ['отре́зать', 'отреза́ть', 'изме́рять', 'измеря́ть', 'му́ка']) expect(() => getLemmaGloss(w, `imperfective of ${m}`)).not.toThrow();
	});
});
