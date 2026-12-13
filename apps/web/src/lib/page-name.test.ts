/**
 * page-name.test.ts: QUEUE row 137, the name a saved or printed page takes.
 *
 * Every string is asserted as a written-out literal wherever the brief's reason applies: "the same as each other"
 * passes when both languages are wrong alike (`docs/sessions/brief-code-row137-page-name_r5_2026-12-03.md`, done-when
 * 2b and 2c). The browser's own behaviour (what it proposes from `document.title`) is not under test here and is
 * NOT ESTABLISHED by this file.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { COMPOSERS, formatEntryForDisplay, personNameForDisplay } from './composers-poets';
import { extractSurname, extractSurnameCased } from './page-config';
import { nameTail } from './library/songs';
import { pageName, type NamedPage, type PageNameInput } from './page-name';
import type { Language } from './i18n';

const BASE: PageNameInput = {
	composer: 'Mussorgsky, Modest',
	title: 'Sunless 1',
	fileName: '',
	publishedPoem: '',
	poem: '',
	createdAt: '2026-12-03T10:00:00.000Z',
	page: 'markup',
	language: 'en',
};
const name = (over: Partial<PageNameInput>) => pageName({ ...BASE, ...over });
const PAGES: NamedPage[] = ['text', 'markup', 'insights'];
const LANGS: Language[] = ['en', 'fr'];

describe('three documents by two languages (done-when 1, 2, 9)', () => {
	it('gives six different names, each the literal', () => {
		expect(name({ page: 'text', language: 'en' })).toBe('Mussorgsky - Sunless 1 - TEXT');
		expect(name({ page: 'markup', language: 'en' })).toBe('Mussorgsky - Sunless 1 - MELODY');
		expect(name({ page: 'insights', language: 'en' })).toBe('Mussorgsky - Sunless 1 - INSIGHTS');
		expect(name({ page: 'text', language: 'fr' })).toBe('Moussorgski - Sunless 1 - TEXTE');
		expect(name({ page: 'markup', language: 'fr' })).toBe('Moussorgski - Sunless 1 - CHANT');
		expect(name({ page: 'insights', language: 'fr' })).toBe('Moussorgski - Sunless 1 - APERÇUS');
		const all = PAGES.flatMap((page) => LANGS.map((language) => name({ page, language })));
		expect(new Set(all).size).toBe(6);
	});
});

describe('the composer follows the page language (2a, 2b, 2c, 2d, 2e)', () => {
	it('2a: a composer whose French form differs is spelled differently', () => {
		expect(name({ language: 'en' })).toBe('Mussorgsky - Sunless 1 - MELODY');
		expect(name({ language: 'fr' })).toBe('Moussorgski - Sunless 1 - CHANT');
	});

	it('2b: a composer whose table entry has no french field gives the same literal in both languages', () => {
		expect(COMPOSERS.find((c) => c.latin === 'Stravinsky, Igor')?.french).toBeUndefined();
		expect(name({ composer: 'Stravinsky, Igor', title: 'Petrushka', language: 'en' })).toBe('Stravinsky - Petrushka - MELODY');
		expect(name({ composer: 'Stravinsky, Igor', title: 'Petrushka', language: 'fr' })).toBe('Stravinsky - Petrushka - CHANT');
	});

	it('2c: a composer absent from the table gives its own literal surname in both languages', () => {
		expect(name({ composer: 'Anna Smith', title: 'Song', language: 'en' })).toBe('Smith - Song - MELODY');
		expect(name({ composer: 'Anna Smith', title: 'Song', language: 'fr' })).toBe('Smith - Song - CHANT');
		expect(name({ composer: 'Smith, Anna', title: 'Song', language: 'fr' })).toBe('Smith - Song - CHANT');
	});

	it('2d: the song title is byte-identical in the two languages', () => {
		const title = 'Соловей, ночью';
		const en = name({ title, language: 'en' });
		const fr = name({ title, language: 'fr' });
		expect(en).toBe('Mussorgsky - Соловей, ночью - MELODY');
		expect(fr).toBe('Moussorgski - Соловей, ночью - CHANT');
		expect(en.includes(title) && fr.includes(title)).toBe(true);
	});

	it('2e: the surname sibling on every composer matches the table, in both languages', () => {
		for (const entry of COMPOSERS) {
			for (const language of LANGS) {
				expect(extractSurnameCased(formatEntryForDisplay(entry, language))).toBe(
					personNameForDisplay(entry, language).split(',')[0].trim(),
				);
			}
		}
	});
});

describe('the cases that could empty or break the name (done-when 4)', () => {
	const differs = (over: Partial<PageNameInput>) => {
		const names = PAGES.map((page) => name({ ...over, page }));
		expect(new Set(names).size).toBe(3);
		for (const n of names) {
			expect(n.trim()).not.toBe('');
			expect(n.startsWith('-')).toBe(false);
			expect(n.includes('- -')).toBe(false);
			expect(n.startsWith(' ')).toBe(false);
		}
		return names;
	};

	it('no title: the surname, then the page', () => {
		expect(differs({ title: '' })).toEqual(['Mussorgsky - TEXT', 'Mussorgsky - MELODY', 'Mussorgsky - INSIGHTS']);
	});

	it('no composer: the title, then the page', () => {
		expect(differs({ composer: '' })).toEqual(['Sunless 1 - TEXT', 'Sunless 1 - MELODY', 'Sunless 1 - INSIGHTS']);
	});

	it('neither, with words pasted: the poem words stand in', () => {
		const poem = 'Я помню чудное мгновенье передо мной';
		expect(differs({ composer: '', title: '', poem })).toEqual([
			'Я помню чудное мгновенье - TEXT',
			'Я помню чудное мгновенье - MELODY',
			'Я помню чудное мгновенье - INSIGHTS',
		]);
	});

	it('neither, with a score file: the file base name stands in, before the poem', () => {
		expect(name({ composer: '', title: '', fileName: 'Op. 45 no. 2.musicxml', poem: 'Я помню' })).toBe('Op. 45 no. 2 - MELODY');
	});

	it('neither, with nothing at all: the ISO placeholder, in the page language, with the page still named', () => {
		expect(differs({ composer: '', title: '' })).toEqual([
			'Untitled, 2026-12-03 - TEXT',
			'Untitled, 2026-12-03 - MELODY',
			'Untitled, 2026-12-03 - INSIGHTS',
		]);
		expect(name({ composer: '', title: '', language: 'fr' })).toBe('Sans titre, 2026-12-03 - CHANT');
	});

	it('a title that sanitizes to nothing falls through the chain and is not left empty', () => {
		expect(name({ title: '///' })).toBe('Mussorgsky - MELODY');
		expect(name({ composer: '', title: ':::' , poem: 'Ночь тиха'})).toBe('Ночь тиха - MELODY');
	});

	it('a title long enough to reach the byte cap keeps the page name', () => {
		for (const title of ['Я'.repeat(200), 'a'.repeat(400)]) {
			const names = differs({ title });
			expect(names[0].endsWith(' - TEXT')).toBe(true);
			expect(names[1].endsWith(' - MELODY')).toBe(true);
			expect(names[2].endsWith(' - INSIGHTS')).toBe(true);
			// The song part is capped alone, at the binder's 180 bytes.
			for (const [i, page] of ['TEXT', 'MELODY', 'INSIGHTS'].entries()) {
				const song = names[i].slice(0, names[i].length - ` - ${page}`.length);
				expect(new TextEncoder().encode(song).length).toBeLessThanOrEqual(180);
			}
		}
	});

	it('a cap that lands right after the joining hyphen leaves no stray dash', () => {
		const surname = 'X'.repeat(177);
		const n = name({ composer: surname, title: 'T' });
		expect(n).toBe(`${surname} - MELODY`);
	});
});

describe('the literal (done-when 5)', () => {
	it('Nikolai Rimsky-Korsakov and A/B: C, MELODY, English', () => {
		expect(name({ composer: 'Nikolai Rimsky-Korsakov', title: 'A/B: C', page: 'markup', language: 'en' })).toBe('Rimsky-Korsakov - A B C - MELODY');
		expect(name({ composer: 'Rimsky-Korsakov, Nikolai', title: 'A/B: C', page: 'markup', language: 'en' })).toBe('Rimsky-Korsakov - A B C - MELODY');
	});
});

describe('the surname sibling is tied to extractSurname (done-when 9)', () => {
	it('uppercased, it equals extractSurname for each stripping rule', () => {
		for (const n of ['Modest Mussorgsky', 'Mussorgsky, Modest', 'Modest Mussorgsky (1839–1881)', 'Mussorgsky, Modest (1839–1881)', 'Rimsky-Korsakov', 'Anna  Smith ']) {
			expect(extractSurnameCased(n).toUpperCase()).toBe(extractSurname(n));
		}
		expect(extractSurnameCased('Modest Mussorgsky (1839–1881)')).toBe('Mussorgsky');
	});
});

describe('nameTail, exported from proposeName (step 2)', () => {
	it('is the file base name, then the poem words', () => {
		expect(nameTail('Op. 45 no. 2.musicxml', '', 'Я помню')).toBe('Op. 45 no. 2');
		expect(nameTail('', '', 'Я помню чудное мгновенье передо мной')).toBe('Я помню чудное мгновенье');
		expect(nameTail('', 'Опубликованный текст здесь', 'Другой')).toBe('Опубликованный текст здесь');
		expect(nameTail('', '', '')).toBe('');
	});
});

describe('the tab title and the vowel-space hold (done-when 6, 7)', () => {
	const STATIC = 'Ilya: sung Russian made easier';
	afterEach(() => vi.unstubAllGlobals());

	async function fresh() {
		vi.resetModules();
		const doc = { title: STATIC };
		vi.stubGlobal('document', doc);
		const mod = await import('./page-name');
		return { doc, mod };
	}

	it('off the studio the title is the static one, and it returns to it', async () => {
		const { doc, mod } = await fresh();
		mod.applyPageTitle('Mussorgsky - Sunless 1 - MELODY');
		expect(doc.title).toBe('Mussorgsky - Sunless 1 - MELODY');
		mod.applyPageTitle(null);
		expect(doc.title).toBe(STATIC);
	});

	it('the sheet holds the static title, and the song name is back after the dialogue closes', async () => {
		const { doc, mod } = await fresh();
		mod.applyPageTitle('Mussorgsky - Sunless 1 - MELODY');
		mod.holdStaticTitle();
		expect(doc.title).toBe(STATIC);
		mod.releaseStaticTitle();
		expect(doc.title).toBe('Mussorgsky - Sunless 1 - MELODY');
	});

	it('a second press before the first dialogue closes does not take the static title for the song\'s', async () => {
		const { doc, mod } = await fresh();
		mod.applyPageTitle('Mussorgsky - Sunless 1 - MELODY');
		mod.holdStaticTitle();
		mod.holdStaticTitle();
		mod.releaseStaticTitle();
		expect(doc.title).toBe(STATIC);
		mod.releaseStaticTitle();
		expect(doc.title).toBe('Mussorgsky - Sunless 1 - MELODY');
	});

	it('the sheet proposes its own heading, with nothing a browser replaces, and the song name comes back', async () => {
		const { doc, mod } = await fresh();
		mod.applyPageTitle('Mussorgsky - Sunless 1 - MELODY');
		mod.holdStaticTitle(mod.sheetName('en'));
		expect(doc.title).toBe('Ilya - Your vowel space');
		mod.releaseStaticTitle();
		expect(doc.title).toBe('Mussorgsky - Sunless 1 - MELODY');
		mod.holdStaticTitle(mod.sheetName('fr'));
		expect(doc.title).toBe('Ilya - Votre espace vocalique');
	});

	it('a name that changes while the sheet is held shows after the release, not during', async () => {
		const { doc, mod } = await fresh();
		mod.applyPageTitle('A - TEXT');
		mod.holdStaticTitle();
		mod.applyPageTitle('B - TEXT');
		expect(doc.title).toBe(STATIC);
		mod.releaseStaticTitle();
		expect(doc.title).toBe('B - TEXT');
	});

	it('with no document (prerender) nothing throws', async () => {
		vi.resetModules();
		vi.stubGlobal('document', undefined);
		const mod = await import('./page-name');
		expect(() => {
			mod.applyPageTitle('x');
			mod.holdStaticTitle();
			mod.releaseStaticTitle();
		}).not.toThrow();
	});
});
