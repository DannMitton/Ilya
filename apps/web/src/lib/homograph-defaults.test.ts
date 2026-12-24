/**
 * Lane 181 (Dann, 2026-12-22): a lookalike word opens on its literary or poetic reading, and the most common words
 * keep their everyday one. The lines are the poem library's; scripts/homograph-defaults.mjs holds the table.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { resolveCardGloss } from './gloss-resolve';
import { processText } from './pipeline';

let dictionary: Record<string, any>;
beforeAll(() => void (dictionary = loadRealDictionary()), 120000);

describe('the default reading', () => {
	it.each([
		['В душе моей', 'душе', 1, 'soul', 'âme'],
		['Пощады я молю', 'молю', 1, 'to implore, to pray', 'implorer'],
		['Пусть по воле судеб', 'воле', 0, 'will, freedom', 'volonté, liberté'],
		['Увял цветущий мой венец', 'венец', 1, 'crown', 'couronne'],
		['И радость, и муки', 'муки', 0, 'pain, anguish', 'supplice'],
		['где моя голубка', 'голубка', 1, 'dove', 'colombe'],
		['Дайте вина', 'вина', 1, 'wine', 'vin'],
		['земное минет горе', 'минет', 0, 'to pass, to elapse', 'passer'],
		['Порой в ущелии шакал', 'порой', 1, 'at times', 'parfois'],
		['Как моря играющий вал', 'моря', 0, 'sea', 'mer'],
		['Как мимолётное виденье', 'виденье', 1, 'apparition, vision', 'apparition, vision'],
		['Свои минутные виденья', 'виденья', 1, 'apparition, vision', 'apparition, vision'],
		['И рой живых видений', 'видений', 1, 'apparition, vision', 'apparition, vision'],
		['И садились на сучках', 'сучках', 1, 'small branch', 'branche, rameau'],
	])('%s', (line, word, s, en, fr) => {
		const at = (language: 'en' | 'fr') => processText(line, { language })[0].words.find((w) => w.cleanWord.toLowerCase() === word)!;
		expect([at('en').stressIndex, at('en').gloss]).toEqual([s, en]);
		expect([at('fr').stressIndex, at('fr').gloss]).toEqual([s, fr]);
	});

	it('every word in the table opens on the reading the table names', async () => {
		const { DEFAULTS } = await import(/* @vite-ignore */ pathToFileURL(join(__dirname, '../../../../scripts/homograph-defaults.mjs')).href);
		for (const [word, d] of Object.entries(DEFAULTS as Record<string, { s: number; l: string }>)) {
			const first = dictionary[word][0];
			expect([word, first.s, first.l]).toEqual([word, d.s, d.l]);
		}
	});

	it('lane 183: вина́, guilt, has its French, and so do вину́ and вине́, whose headword it is', () => {
		const guilt = dictionary['вина'].find((e: any) => e.s === 1 && e.l === 'вина');
		expect([guilt.f, guilt.F]).toEqual(['culpabilité, faute', 'culpabilité, faute']);
		for (const form of ['вину', 'вине']) {
			const entry = dictionary[form].find((e: any) => e.s === 1 && e.l === 'вина');
			expect(resolveCardGloss(entry, form, 'fr')?.text).toBe('culpabilité, faute');
		}
	});
});
