/**
 * Lane 180: a reading's own short gloss in the interface language comes before the other language's full gloss.
 * The homograph за́мок / замо́к is the case the last look found: the English card showed "FR serrure" on за́мок.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { setGlossDictionary } from '@ilya/dictionary';
import { namesALetter, pageGlossFor, resolveCardGloss, resolveFullGloss } from '$lib/gloss-resolve';

describe('resolveFullGloss', () => {
	it('prefers the interface language\'s full gloss', () => {
		expect(resolveFullGloss({ E: 'lock; keystone', F: 'Serrure.', e: 'lock' }, 'en')).toEqual({ text: 'lock; keystone', source: 'en', fallback: false });
		expect(resolveFullGloss({ E: 'lock; keystone', F: 'Serrure.', f: 'serrure' }, 'fr')).toEqual({ text: 'Serrure.', source: 'fr', fallback: false });
	});

	it('за́мок in English: the reading\'s own "castle", not the headword\'s French', () => {
		expect(resolveFullGloss({ e: 'castle', f: 'serrure', F: 'serrure' }, 'en')).toEqual({ text: 'castle', source: 'en', fallback: false });
	});

	it('мука́ in English: "flour, fine meal", not "FR supplice"', () => {
		expect(resolveFullGloss({ e: 'flour, fine meal', f: 'farine', F: 'supplice' }, 'en')?.text).toBe('flour, fine meal');
	});

	it('a machine-translated French short gloss keeps its mark', () => {
		expect(resolveFullGloss({ E: 'dog', f: 'chien', t: 1 }, 'fr')).toEqual({ text: 'chien', source: 'fr', fallback: false, machine: true });
	});

	it('the lemma\'s full gloss still comes before the short one', () => {
		expect(resolveFullGloss({ e: 'Earth', F: 'génitif singulier de земля' }, 'en', { E: 'earth, land, soil' })?.text).toBe('earth, land, soil');
	});

	it('falls back to the other language, marked, only when the interface language has nothing', () => {
		expect(resolveFullGloss({ E: 'third-person singular of сто́ить' }, 'fr')).toEqual({ text: 'third-person singular of сто́ить', source: 'en', fallback: true });
		expect(resolveFullGloss({}, 'en')).toBeNull();
	});
});

/** Lane 183: 1b, the French card follows the headword; 1c, the card never describes a letter where the page prints a meaning. */
describe('resolveCardGloss, lane 183', () => {
	const ya = { s: 0, l: 'Я', p: 'character', E: 'alternative letter-case form of я', F: 'ia (ou ja) : trente-troisième, dernière lettre et treizième voyelle de l’alphabet (majuscule)' };
	beforeAll(() =>
		setGlossDictionary({
			я: ya,
			окно: { s: 1, l: 'окно', E: 'window', F: 'fenêtre' },
			восток: { s: 1, l: 'восток', E: 'east', F: 'est, orient' },
			покидать: { s: 2, l: 'покидать', E: 'to leave', F: 'abandonner, quitter', T: 1 },
			узко: { s: 0, l: 'узко', E: 'narrowly', F: 'étroitement' },
		} as never),
	);
	const text = (entry: object, word: string, lang: 'en' | 'fr', page?: string) => resolveCardGloss(entry, word, lang, page === undefined ? undefined : { text: page })?.text;

	it('1b: « génitif singulier de окно » gives way to the headword’s « fenêtre », in French only', () => {
		const okna = { l: 'окно', E: 'genitive singular of окно́', F: 'génitif singulier de окно; Nominatif pluriel de окно' };
		expect(text(okna, 'окна', 'fr', 'fenêtre')).toBe('fenêtre');
		expect(text(okna, 'окна', 'en', 'window')).toBe('genitive singular of окно́');
	});
	it('1b: an aspect label follows its partner, and a machine translation keeps its T', () => {
		expect(resolveCardGloss({ l: 'покинуть', E: 'to abandon', F: 'perfectif de покидать' }, 'покинуть', 'fr')).toEqual({ text: 'abandonner, quitter', source: 'fr', fallback: false, fromLemma: true, machine: true });
	});
	it('1b: a label that names another word is not followed; the page’s gloss stands', () => {
		expect(text({ l: 'уже', E: 'already', F: 'comparatif de узко : plus étroitement' }, 'уже', 'fr', 'déjà')).toBe('déjà');
	});
	it('1b: a row with a meaning beside a label is kept whole, and so is a label nothing can replace', () => {
		expect(text({ l: 'окно', F: 'pluriel de окно; baie vitrée' }, 'окна', 'fr', 'x')).toBe('pluriel de окно; baie vitrée');
		expect(text({ l: 'нет', F: 'génitif de нет' }, 'нета', 'fr', '')).toBe('génitif de нет');
	});
	it('1c: мне shows "to me" / « à moi », not the letter я', () => {
		expect(text({ l: 'я', F: 'datif de я; Prépositionnel de я' }, 'мне', 'en', 'to me')).toBe('to me');
		expect(text({ l: 'я', F: 'datif de я; Prépositionnel de я' }, 'мне', 'fr', 'à moi')).toBe('à moi');
	});
	it('1c: в shows the page’s gloss, and never восток’s', () => {
		const v = { l: 'В', E: 'abbreviation of восто́к', F: 'vé : troisième lettre et deuxième consonne de l’alphabet' };
		expect(text(v, 'в', 'en', 'in/into')).toBe('in/into');
		expect(text(v, 'в', 'fr', 'dans/en')).toBe('dans/en');
		expect(text(v, 'в', 'en', '')).toBe('abbreviation of восто́к');
	});
	it('a card with no entry text shows the page’s gloss, where there is one', () => {
		expect(text({ l: 'сосновой' }, 'сосновой', 'fr', 'de pin')).toBe('de pin');
		expect(resolveCardGloss({ l: 'сосновой' }, 'сосновой', 'fr', { text: '' })).toBeNull();
	});
	it('1c: a letter one writes is a meaning', () => {
		expect(namesALetter('lettre, missive; Écriture')).toBe(false);
		expect(namesALetter('letter; writing')).toBe(false);
		expect(namesALetter('The tenth letter of the Russian alphabet, called и')).toBe(true);
	});
	it('the page’s gloss for a reading not in force is that reading’s own', () => {
		const wine = { s: 1, l: 'вино', p: 'noun', g: { en: 'wine', fr: 'vin' } }, veena = { s: 0, l: 'вина', p: 'noun', g: { en: 'veena', fr: '' } };
		const word = { cleanWord: 'винцо', stressIndex: 1, gloss: 'wine (page)', allDictEntries: [wine, veena] as never };
		expect(pageGlossFor(word, wine as never, 'en').text).toBe('wine (page)');
		expect(pageGlossFor(word, veena as never, 'en').text).toBe('veena');
	});
});
