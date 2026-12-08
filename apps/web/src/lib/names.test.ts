/**
 * The names record is well-formed (consistency batch 1, step 2). It asserts
 * the record's own shape; no guard reads `CONCEPTS` yet (row 171 will).
 */
import { describe, expect, it } from 'vitest';
import { hasString } from './i18n';
import { CONCEPTS } from './names';

describe('the names record', () => {
	it('names an i18n key that exists in English and in French for every concept', () => {
		const missing = CONCEPTS.filter((c) => !hasString(c.nameKey, 'en') || !hasString(c.nameKey, 'fr')).map((c) => `${c.id}: ${c.nameKey}`);
		expect(missing).toEqual([]);
	});

	it('gives no two concepts the same id', () => {
		const ids = CONCEPTS.map((c) => c.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('compiles every retired pattern with the u flag', () => {
		for (const c of CONCEPTS) for (const r of c.retired) expect(() => new RegExp(r.pattern, 'u'), `${c.id}: ${r.pattern}`).not.toThrow();
	});

	it('begins and ends every bare pattern with a word boundary', () => {
		const bad = CONCEPTS.flatMap((c) => c.retired.filter((r) => r.kind === 'bare' && !/^\\b.*\\b$/.test(r.pattern)).map((r) => `${c.id}: ${r.pattern}`));
		expect(bad).toEqual([]);
	});

	it('gives every retired pattern a reason', () => {
		for (const c of CONCEPTS) for (const r of c.retired) expect(r.why.length, `${c.id}: ${r.pattern}`).toBeGreaterThan(20);
	});
});

/* Lane 112 (brief r5, done-when 2): the genders of the two renamed names, and a plant for each new pattern. */
describe('lane 112: the drawer and IPA records', () => {
	const drawer = CONCEPTS.find((c) => c.id === 'drawer')!;
	const ipa = CONCEPTS.find((c) => c.id === 'ipa')!;
	const re = (c: typeof drawer, source: string, language: 'en' | 'fr') => {
		const r = c.retired.find((x) => x.pattern === source && x.language === language);
		expect(r, `${c.id}: ${source} ${language}`).toBeDefined();
		return new RegExp(r!.pattern, 'u');
	};

	it('« LES COMMANDES » is feminine plural and « API » is masculine', () => {
		expect(drawer.gender).toBe('f.pl');
		expect(ipa.gender).toBe('m');
		expect(ipa.nameKey).toBe('cosmetic.heading');
	});

	it('sits the IPA record directly after the drawer record', () => {
		const ids = CONCEPTS.map((c) => c.id);
		expect(ids.indexOf('ipa')).toBe(ids.indexOf('drawer') + 1);
	});

	it('each new pattern catches its retired word and passes the ordinary one', () => {
		expect(re(drawer, '\\bDRAWER\\b', 'en').test('through the DRAWER on the left')).toBe(true);
		expect(re(drawer, '\\bDRAWER\\b', 'en').test('Drawer.svelte, the drawer')).toBe(false);
		expect(re(drawer, '\\bTIROIR\\b', 'fr').test('depuis le TIROIR de gauche')).toBe(true);
		expect(re(drawer, '\\bTIROIR\\b', 'fr').test('un tiroir')).toBe(false);
		for (const lang of ['en', 'fr'] as const) {
			expect(re(ipa, '\\bNOTATION\\b', lang).test('under NOTATION')).toBe(true);
			expect(re(ipa, '\\bNOTATION\\b', lang).test('the notation of geminates')).toBe(false);
		}
	});
});
