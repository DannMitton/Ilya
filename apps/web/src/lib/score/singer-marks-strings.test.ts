/**
 * The four singer's marks' strings, pinned (A6, brief r2, change 7).
 *
 * RATIFIED: the four cell labels. Dann ruled the group and the English 2026-11-29 21:48 and the French 2026-11-29 21:51
 * (`OPEN.md:5246-5264`). The French capital is the desk's, the Length row's convention applied to his words; it is
 * shown to Dann at his next sitting, and this table changes with his answer.
 *
 * DRAFT, NOT RULED: the eight Undo labels in both languages, in the shape of `loupe.undo.dotOn` / `dotOff`, lowercase
 * because the pill composes « Annuler : %s ». When Dann rules them, they move to the RATIFIED table
 * (`CONTRACT.md` §1 item 11a; French reaches the tree as marked drafts he rules on, §7).
 */
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const RATIFIED: Record<string, { en: string; fr: string }> = {
	'correct.staccato': { en: 'Staccato', fr: 'Staccato' },
	'correct.tenuto': { en: 'Tenuto', fr: 'Tenuto' },
	'correct.fermata': { en: 'Fermata', fr: 'Point d’orgue' },
	'correct.breath': { en: 'Breath', fr: 'Respiration' },
};

const DRAFT: Record<string, { en: string; fr: string }> = {
	'loupe.undo.staccatoOn': { en: 'staccato added', fr: 'staccato ajouté' },
	'loupe.undo.staccatoOff': { en: 'staccato removed', fr: 'staccato retiré' },
	'loupe.undo.tenutoOn': { en: 'tenuto added', fr: 'tenuto ajouté' },
	'loupe.undo.tenutoOff': { en: 'tenuto removed', fr: 'tenuto retiré' },
	'loupe.undo.fermataOn': { en: 'fermata added', fr: 'point d’orgue ajouté' },
	'loupe.undo.fermataOff': { en: 'fermata removed', fr: 'point d’orgue retiré' },
	'loupe.undo.breathOn': { en: 'breath added', fr: 'respiration ajoutée' },
	'loupe.undo.breathOff': { en: 'breath removed', fr: 'respiration retirée' },
};

describe('the four mark cells, RATIFIED', () => {
	for (const [key, want] of Object.entries(RATIFIED)) {
		it(`${key}, English and French`, () => {
			expect(t(key, 'en')).toBe(want.en);
			expect(t(key, 'fr')).toBe(want.fr);
		});
	}
});

describe('the eight Undo labels, DRAFT, NOT RULED', () => {
	for (const [key, want] of Object.entries(DRAFT)) {
		it(`${key}, English and French`, () => {
			expect(t(key, 'en')).toBe(want.en);
			expect(t(key, 'fr')).toBe(want.fr);
		});
	}
	it('composes into the Undo pill in both languages', () => {
		expect(t('loupe.undo', 'en').replace('%s', t('loupe.undo.fermataOn', 'en'))).toBe('Undo: fermata added');
		expect(t('loupe.undo', 'fr').replace('%s', t('loupe.undo.fermataOn', 'fr'))).toBe('Annuler : point d’orgue ajouté');
	});
});

describe('every one of them', () => {
	const all = [...Object.values(RATIFIED), ...Object.values(DRAFT)];
	it('uses U+2019 for the French apostrophe, and no em dash', () => {
		for (const want of all) {
			expect(want.fr).not.toContain("'");
			expect(want.en + want.fr).not.toContain('—');
		}
	});
});
