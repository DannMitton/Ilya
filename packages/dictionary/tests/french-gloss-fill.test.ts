/**
 * Lane 149 (French gloss fill, lane A): A0, A4 fix 1, the machine flag, and the явиться curation.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { formatGlossForDisplay, formatGlossWithSource, isGrammatical, setGlossDictionary, truncateGloss } from '../src/gloss';
import type { StressDictionary } from '../src/types';

describe('A0: isGrammatical reads a short gloss cut with a trailing ellipsis', () => {
	it('English', () => {
		expect(isGrammatical('instrumental…')).toBe(true);
		expect(isGrammatical('prepositional…')).toBe(true);
		expect(isGrammatical('genitive...')).toBe(true);
	});
	it('French', () => {
		expect(isGrammatical('accusatif…')).toBe(true);
		expect(isGrammatical('instrumental…')).toBe(true);
	});
	it('a meaning with an ellipsis stays a meaning', () => {
		expect(isGrammatical('enactment,…')).toBe(false);
		expect(isGrammatical('…')).toBe(false);
	});
	it('the page now takes the lemma for собакой in French', () => {
		const dict: StressDictionary = {
			собака: { s: 1, e: 'dog', f: 'chien, chienne', p: 'noun', l: 'собака', g: { en: 'dog', fr: 'chien, chienne' } },
			собакой: { s: 1, e: 'dog', f: 'instrumental…', p: 'noun', l: 'собака', g: { en: 'dog', fr: 'instrumental…' } },
		};
		setGlossDictionary(dict);
		expect(formatGlossForDisplay({ en: 'dog', fr: 'instrumental…' }, 'noun', 'собака', 'собакой', 'fr')).toBe('chien, chienne');
	});
});

describe('A4 fix 1: no dangling French particle after a comma', () => {
	it.each([
		['se souvenir, se…', 'se souvenir'],
		['près de, à', 'près de'],
		['aller, au', 'aller'],
		['venir, aux', 'venir'],
		['partir, en', 'partir'],
		['aller, y', 'aller'],
		['se fier, s’', 'se fier'],
		['errer, d’un…', 'errer'],
		['parler, l’autre', 'parler'],
	])('%s → %s', (input, out) => {
		expect(truncateGloss(input)).toBe(out);
	});
	it('a particle inside the gloss stays', () => {
		expect(truncateGloss('se souvenir')).toBe('se souvenir');
		expect(truncateGloss('près de')).toBe('près de');
		expect(truncateGloss('to wander, to')).toBe('to wander');
	});
});

describe('the machine flag travels with the text (formatGlossWithSource)', () => {
	beforeEach(() => {
		setGlossDictionary({
			мимолётный: { s: 2, e: 'fleeting', f: 'fugace', t: 1, p: 'adj', l: 'мимолётный', g: { en: 'fleeting', fr: 'fugace', t: 1 } },
			мимолётное: { s: 2, e: 'fleeting', f: '', p: 'adj', l: 'мимолётный', g: { en: 'fleeting', fr: '' } },
			лес: { s: 0, e: 'forest', f: 'forêt', p: 'noun', l: 'лес', g: { en: 'forest', fr: 'forêt' } },
		} as unknown as StressDictionary);
	});
	it('the form’s own machine French is marked', () => {
		expect(formatGlossWithSource({ en: 'fleeting', fr: 'fugace', t: 1 }, 'adj', 'мимолётный', 'мимолётный', 'fr')).toEqual({ text: 'fugace', machine: true });
	});
	it('French inherited from a machine-translated lemma is marked', () => {
		expect(formatGlossWithSource({ en: 'fleeting', fr: '' }, 'adj', 'мимолётный', 'мимолётное', 'fr')).toEqual({ text: 'fugace', machine: true });
	});
	it('English is never marked', () => {
		expect(formatGlossWithSource({ en: 'fleeting', fr: 'fugace', t: 1 }, 'adj', 'мимолётный', 'мимолётный', 'en')).toEqual({ text: 'fleeting', machine: false });
	});
	it('Wiktionnaire French is not marked', () => {
		expect(formatGlossWithSource({ en: 'forest', fr: 'forêt' }, 'noun', 'лес', 'лес', 'fr')).toEqual({ text: 'forêt', machine: false });
	});
	it('a curated gloss is never marked, and formatGlossForDisplay keeps its text', () => {
		expect(formatGlossWithSource({ en: 'to report', fr: 'x', t: 1 }, 'verb', 'явиться', 'явилась', 'fr')).toEqual({ text: 'apparaître', machine: false });
		expect(formatGlossForDisplay({ en: 'to report', fr: 'x' }, 'verb', 'явиться', 'явилась', 'en')).toBe('to appear');
	});
});
