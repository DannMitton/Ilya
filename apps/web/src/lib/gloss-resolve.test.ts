/**
 * Lane 180: a reading's own short gloss in the interface language comes before the other language's full gloss.
 * The homograph за́мок / замо́к is the case the last look found: the English card showed "FR serrure" on за́мок.
 */
import { describe, expect, it } from 'vitest';
import { resolveFullGloss } from '$lib/gloss-resolve';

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
