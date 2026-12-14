/**
 * Lane 149: the French gloss fill transform's rules (scripts/french-gloss-fill-transform.mjs),
 * and its frozen copies of the display rules held equal to packages/dictionary/src/gloss.ts.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as T from '../scripts/french-gloss-fill-transform.mjs';
import { isGrammatical, extractCleanGloss, extractLemmaFromGloss, CURATED_GLOSSES } from '@ilya/dictionary';

const lookupFrom = (dict: Record<string, { core: any; gloss?: any; curated?: any }>) => (w: string) =>
	dict[w] ? { core: dict[w].core, gloss: dict[w].gloss ?? null, curated: dict[w].curated ?? null } : null;

describe('A1, the pointer resolver', () => {
	it('rule 1: the meaning after " : " in the form’s own first sense (иль)', () => {
		const r = T.resolvePointer('иль', { e: 'a shortened…', f: 'forme abrégée…', p: 'conj', l: 'иль' }, { E: 'a shortened version of и́ли : or, or else, either', F: '' },
			lookupFrom({ или: { core: { e: 'or', f: 'ou, ou bien', p: 'conj', l: 'или' } } }));
		expect(r.changes).toEqual([
			{ lang: 'en', from: 'a shortened…', to: 'or, or else, either', rule: 'own-meaning', target: '', machine: false },
			{ lang: 'fr', from: 'forme abrégée…', to: 'ou, ou bien', rule: 'target', target: 'или', machine: false },
		]);
	});
	it('rule 2 needs the same part of speech (или the river is not или the conjunction)', () => {
		const r = T.resolvePointer('чтоб', { e: 'alternative form…', f: 'variante de чтобы', p: 'conj', l: 'чтоб' }, { E: 'alternative form of что́бы' },
			lookupFrom({ чтобы: { core: { e: 'river', f: 'rivière', p: 'name', l: 'чтобы' } } }));
		expect(r.changes).toEqual([]);
		expect(r.listed.map((l: any) => l.lang)).toEqual(['en', 'fr']);
	});
	it('a ё spelling may differ in part of speech (днем → днём)', () => {
		const r = T.resolvePointer('днем', { e: 'alternative…', f: '', p: 'adv', l: 'днем' }, { E: 'alternative spelling of днём' },
			lookupFrom({ днём: { core: { e: 'day, daytime', f: 'le jour', p: 'noun', l: 'день' } } }));
		expect(r.changes.map((c: any) => c.to)).toEqual(['day, daytime', 'le jour']);
	});
	it('a target that is itself a pointer prints its curated gloss, else its lemma’s (мое → моё)', () => {
		const r = T.resolvePointer('мое', { e: 'alternative…', f: 'variante…', p: 'pron', l: 'мое' }, { E: 'alternative spelling of моё' },
			lookupFrom({ моё: { core: { e: 'my, mine', f: 'nominatif neutre…', p: 'pron', l: 'мой' }, gloss: { F: 'nominatif neutre de мой' }, curated: { en: 'my', fr: 'mon' } } }));
		expect(r.changes.map((c: any) => c.to)).toEqual(['my', 'mon']);
	});
	it('French copied from a machine-translated target carries its flag', () => {
		const r = T.resolvePointer('свиданья', { e: 'dated form of…', f: 'forme vieillie…', p: 'noun', l: 'свиданье' }, { E: 'dated form of свида́ние' },
			lookupFrom({ свидание: { core: { e: 'appointment; date', f: 'rendez-vous', t: 1, p: 'noun', l: 'свидание' } } }));
		expect(r.changes[1]).toMatchObject({ lang: 'fr', to: 'rendez-vous', machine: true });
	});
	it('a form whose short gloss is already a meaning is left alone', () => {
		const r = T.resolvePointer('любивший', { e: 'to love, to like,…', f: 'aimer', p: 'verb', l: 'любить' }, { E: 'to love, to like', F: 'participe passé actif de люби́ть' },
			lookupFrom({ любить: { core: { e: 'to love', f: 'aimer', p: 'verb', l: 'любить' } } }));
		expect(r.changes).toEqual([]);
	});
	it('idempotent: a repaired form is out of scope', () => {
		const lookup = lookupFrom({ или: { core: { e: 'or', f: 'ou, ou bien', p: 'conj', l: 'или' } } });
		const gloss = { E: 'a shortened version of и́ли : or, or else, either' };
		expect(T.resolvePointer('иль', { e: 'or, or else, either', f: 'ou, ou bien', p: 'conj', l: 'иль' }, gloss, lookup).changes).toEqual([]);
	});
});

describe('A2 and A4 fix 2: new short glosses', () => {
	it('first lexical sense, no ellipsis, cut at a comma within 20 characters', () => {
		expect(T.shortFromFullFrench('génitif singulier de собака; Gredin, vaurien, canaille, fripouille')).toBe('Gredin, vaurien');
		expect(T.shortFromFullFrench('se souvenir, se rappeler, garder en mémoire')).toBe('se souvenir');
		expect(T.shortFromFullFrench('nominatif neutre de мой; Accusatif neutre de мой')).toBe('');
	});
	it('never ends on a dangling particle', () => {
		expect(T.shortFrom('près de, à')).toBe('près de');
		expect(T.shortFrom('aller voir quelque chose de nouveau')).toBe('aller voir quelque');
	});
});

describe('MT merge: gap-fill only, the flag on what it wrote', () => {
	it('fills f and F, flags both', () => {
		const r = T.mergeMachine({ s: 1, e: 'fleeting', f: '', p: 'adj', l: 'x' }, { E: 'fleeting, passing' }, { f: 'fugace', F: 'fugace, passager' });
		expect(r.core).toEqual({ s: 1, e: 'fleeting', f: 'fugace', p: 'adj', l: 'x', t: 1 });
		expect(Object.keys(r.core)).toEqual(['s', 'e', 'f', 'p', 'l', 't']);
		expect(r.gloss).toEqual({ E: 'fleeting, passing', F: 'fugace, passager', T: 1 });
	});
	it('never overwrites Wiktionnaire French', () => {
		const r = T.mergeMachine({ s: 1, e: 'x', f: 'chien', p: 'noun', l: 'x' }, { E: 'x', F: 'chien' }, { f: 'toutou', F: 'toutou' });
		expect(r.wroteShort || r.wroteFull).toBe(false);
	});
});

describe('the frozen copies equal gloss.ts', () => {
	const samples = ['instrumental…', 'accusatif…', 'past active…', 'alternative form of и́ли', 'forme vieillie…', 'variante de чтобы', 'dog', 'enactment,…', 'Perfectif de делать', 'locatif singulier de X', 'translated as "this"', 'diminutive of ладо́нь: palm'];
	const data = join(__dirname, '../data');
	const manifest = JSON.parse(readFileSync(join(data, 'dictionary-manifest.json'), 'utf8'));
	if (existsSync(join(data, manifest.files[0]))) {
		const seen = new Set<string>();
		for (const line of readFileSync(join(data, manifest.files[0]), 'utf8').split('\n')) {
			if (!line) continue;
			const [, c] = JSON.parse(line);
			if (c.e) seen.add(c.e);
			if (c.f) seen.add(c.f);
			if (seen.size > 40000) break;
		}
		samples.push(...seen);
	}
	it(`isGrammatical, extractCleanGloss, extractLemmaFromGloss over ${samples.length} glosses`, () => {
		const diff = samples.filter((s) => T.isGrammatical(s) !== isGrammatical(s) || T.extractCleanGloss(s) !== extractCleanGloss(s) || T.extractLemmaFromGloss(s) !== extractLemmaFromGloss(s));
		expect(diff.slice(0, 20)).toEqual([]);
	});
	it('readCurated reads every curated gloss', () => {
		const c = T.readCurated(join(__dirname, '../packages/dictionary/src/curated-glosses.ts'));
		expect(c.size).toBe(CURATED_GLOSSES.size);
		for (const [w, g] of CURATED_GLOSSES) expect(c.get(w), w).toEqual({ en: g.en, fr: g.fr });
	});
});

describe('A0n, French senses captured from a name spelled the same way', () => {
	it('drops a surname gloss on a common adjective and blanks the short gloss taken from it (тонкий)', () => {
		const core = { e: 'thin', f: 'tonkiï', p: 'adj', l: 'тонкий' };
		const r = T.stripNameSenses(core, { E: 'thin; slim', F: 'Tonkiï (nom de famille russe)' });
		expect(r).toEqual({ F: '', dropped: ['Tonkiï (nom de famille russe)'] });
		expect(T.shortFromDropped(core.f, r.dropped)).toBe(true);
	});
	it('drops a pointer to a capitalised word that is not the lemma (ванна → Ванн, the town of Vannes)', () => {
		const core = { e: 'bath, bathtub', f: 'génitif singulier…', p: 'noun', l: 'ванна' };
		const r = T.stripNameSenses(core, { E: 'bath, bathtub', F: 'génitif singulier de Ванн' });
		expect(r?.dropped).toEqual(['génitif singulier de Ванн']);
		expect(T.shortFromDropped(core.f, r.dropped)).toBe(true);
		expect(T.pointerTargets('ванна', core, { F: 'génitif singulier de Ванн' })).not.toContain('ванн');
	});
	it('keeps a pointer to the capitalised lemma itself (жеребёнку → Жеребёнок)', () => {
		expect(T.stripNameSenses({ e: 'foal, colt', f: 'datif singulier de…', p: 'noun', l: 'жеребёнок' }, { F: 'datif singulier de Жеребёнок' })).toBeNull();
	});
	it('keeps the French of a name, an acronym, lower-case French, and machine French', () => {
		expect(T.stripNameSenses({ e: 'a female given…', p: 'name', l: 'Алина' }, { E: 'a female given name, Alina', F: 'Aline' })).toBeNull();
		expect(T.stripNameSenses({ e: 'tramp', p: 'noun', l: 'бомж' }, { E: 'tramp, bum', F: 'SDF, personne sans-abri' })).toBeNull();
		expect(T.stripNameSenses({ e: 'vein', p: 'noun', l: 'вена' }, { E: 'vein', F: 'veine' })).toBeNull();
		expect(T.stripNameSenses({ e: 'thin', p: 'adj', l: 'тонкий' }, { E: 'thin', F: 'Mince', T: 1 })).toBeNull();
	});
	it('keeps later senses once the name senses are dropped', () => {
		expect(T.stripNameSenses({ e: 'vein', p: 'noun', l: 'вена' }, { E: 'vein', F: 'Vienne, capitale de l’Autriche; veine' })).toEqual({ F: 'veine', dropped: ['Vienne, capitale de l’Autriche'] });
	});
	it('a short gloss not taken from a dropped sense stays', () => {
		expect(T.shortFromDropped('veine', ['Vienne, capitale de l’Autriche'])).toBe(false);
	});
});
