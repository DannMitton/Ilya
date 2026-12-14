/**
 * Lane 138: Find's folding and ranking. The DOM walk (`readUnits`) and the arrival are tested in the browser, in
 * e2e/reading-find.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { fold, searchable, search, snippet, type FindUnit } from './reading-find.svelte';
import { t } from './i18n';

const unit = (doc: 'guide' | 'learn', id: string, heading: string, text: string): FindUnit => {
	const { folded, map } = fold(text);
	return { doc, id, screen: heading, heading, text, folded, map };
};

describe('fold', () => {
	it('drops case, accents, and stress marks, and keeps a map back to the source', () => {
		const { folded, map } = fold('Écran  ДО́МА');
		expect(folded).toBe('ecran дома');
		expect(map[0]).toBe(0);
		expect(map[6]).toBe(7);
	});
	it('folds ё into е, but keeps й apart from и', () => {
		expect(fold('ёлка').folded).toBe('елка');
		expect(fold('Чайковский').folded).toBe('чайковский');
		expect(fold('й').folded).not.toBe(fold('и').folded);
	});
	it('treats the apostrophe’s forms, no-break spaces, and œ alike', () => {
		expect(fold('d’un cœur').folded).toBe("d'un coeur");
	});
});

describe('searchable', () => {
	it('waits for two Latin letters, but takes one Cyrillic letter or IPA symbol', () => {
		expect(searchable('a')).toBeNull();
		expect(searchable('ab')).toBe('ab');
		expect(searchable('щ')).toBe('щ');
		expect(searchable('ɨ')).toBe('ɨ');
		expect(searchable('  ')).toBeNull();
	});
});

describe('search', () => {
	const units = [
		unit('guide', 'g1', 'Install Ilya', 'Open the menu and choose Install.'),
		unit('learn', 'l1', 'Palatalization', 'Palatalization softens a consonant.'),
		unit('guide', 'g2', 'Correct a word', 'The consonant ⟨т⟩ before palatalization.'),
	];
	it('puts the current document first, and in it the units whose heading holds the query', () => {
		expect(search(units, 'palatal', 'learn').map((r) => r.unit.id)).toEqual(['l1', 'g2']);
		expect(search(units, 'palatal', 'guide').map((r) => r.unit.id)).toEqual(['g2', 'l1']);
		expect(search(units, 'consonant', 'guide').map((r) => r.unit.id)).toEqual(['g2', 'l1']);
	});
	it('finds a word typed without its accent, and marks the source text', () => {
		const fr = [unit('guide', 'g', 'Écran', 'Ouvrez l’écran principal.')];
		const [r] = search(fr, 'ecran', 'guide');
		expect(fr[0].text.slice(r.at, r.at + r.length)).toBe('écran');
		expect(snippet(r).match).toBe('écran');
	});
	it('answers nothing for an empty or one-Latin-letter query', () => {
		expect(search(units, 'p', 'guide')).toEqual([]);
	});
});

describe('the ruled wording (Dann, 2026-12-14 01:02 UTC)', () => {
	it.each([
		['find.label', 'Find in GUIDE and LEARN', 'Chercher dans le GUIDE et les LEÇONS'],
		['find.hint', 'Type a word, a Russian letter, or an IPA symbol.', 'Tapez un mot, une lettre russe ou un symbole API.'],
		['find.clear', 'Clear the Find field', 'Effacer la recherche'],
	])('%s', (key, en, fr) => {
		expect(t(key, 'en')).toBe(en);
		expect(t(key, 'fr')).toBe(fr);
	});
});
