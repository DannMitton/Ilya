/**
 * Lane 156: the engine now logs a letter that is written but not read (consonant-deletion.ts in @ilya/phonology) as its own entry,
 * instead of one row for the whole cluster. These pin that the Inspector explains such an entry with the lines it already had: the
 * deletion-cluster line (`silent:<letter>`, the cluster filled in from `clusterSource`) and русский's сс line (Grayson p. 233).
 * No wording is added or changed here. WHEN IT FAILS: a silent letter falls back to "д → " or to a softening or devoicing line.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { lookupBlurb, deriveRule, setBlurbData } from '../src/index';
import type { TranscriptionLogEntry } from '../src/types';

beforeAll(() => setBlurbData(JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/blurb-composer.json', import.meta.url)), 'utf8'))));

const silent = (char: string, features: Record<string, unknown>): TranscriptionLogEntry =>
	({ char, ipa: '', features: { type: 'consonant', soft: false, palReason: 'cluster', silent: true, ...features } }) as unknown as TranscriptionLogEntry;

describe('silent letters from the deletion rule', () => {
	it('explain a deletion-cluster letter with the silent line, naming its cluster', () => {
		const e = silent('д', { deletionCluster: true, clusterSource: 'здн' });
		expect(deriveRule(e)).toBe('silent');
		const b = lookupBlurb(e);
		expect((b.blurb as { en: string }).en).toContain('In the cluster ⟨здн⟩, the letter ⟨д⟩ is silent.');
		expect((b.blurb as { fr: string }).fr).toContain('Dans le groupe ⟨здн⟩, la lettre ⟨д⟩ est muette.');
		expect(b.citation).toContain('242');
	});
	it('explain русский’s second с with the сс line, citing p. 233', () => {
		const b = lookupBlurb(silent('с', { geminateSimplified: true, clusterSource: 'сс' }));
		expect((b.blurb as { en: string }).en).toBe('In русский and every form of it, sing ⟨сс⟩ as one consonant.');
		expect((b.blurb as { fr: string }).fr).toContain('chantez ⟨сс⟩ comme une seule consonne');
		expect(b.citation).toBe('(Grayson 2012, p. 233)'); // lane 169: formatted like every other note
	});
	it.each([
		['р', 'рр', 'p. 228'], ['в', 'вв', 'p. 228'], ['б', 'бб', 'p. 228'], ['к', 'кк', 'p. 229'],
		['л', 'лл', 'p. 229'], ['м', 'мм', 'p. 230'], ['п', 'пп', 'p. 230'], ['ф', 'фф', 'p. 231'],
	])('explain a doubled ⟨%s⟩ read as one consonant (%s, Grayson pp. 228-231), in English and French', (c, pair, page) => {
		const b = lookupBlurb(silent(c, { geminateSimplified: true, clusterSource: pair }));
		expect((b.blurb as { en: string }).en).toContain(`⟨${pair}⟩`);
		expect((b.blurb as { fr: string }).fr).toContain(`⟨${pair}⟩`);
		expect(b.citation).toBe(`(Grayson 2012, ${page})`);
	});
});
