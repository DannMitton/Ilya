/**
 * The letter notes for Grayson's common exceptions (p. 288; `common-exceptions.ts` in the phonology package): the н of ангел, the г of
 * ага, the с, е, and й of сейчас, and the е of танцевать. The sentences are the lane's DRAFTS, brought to Dann for ruling with the lane;
 * this pins that each letter reaches its own note in both languages, citing p. 288, and not a neighbour's (the счастье note, a cluster
 * note, the glide identity). WHEN IT FAILS: a letter falls back to a note that misdescribes it, or a language is missing.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { composeBlurb, deriveRule, setBlurbData } from '../src/index';
import type { TranscriptionLogEntry } from '../src/types';

beforeAll(() => setBlurbData(JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/blurb-composer.json', import.meta.url)), 'utf8'))));

const entry = (char: string, ipa: string, features: Record<string, unknown>): TranscriptionLogEntry =>
	({ char, ipa, features }) as unknown as TranscriptionLogEntry;

describe("Grayson's common exceptions, p. 288", () => {
	it.each([
		['н of ангел', entry('н', 'ɲ', { type: 'consonant', soft: true, palReason: 'lexical-soft' }), 'lexical-soft', 'ангел'],
		['г of ага', entry('г', 'h', { type: 'consonant', agaAspirate: true }), 'aga-aspirate', 'ага'],
		['с of сейчас', entry('с', 's', { type: 'consonant', soft: false, palReason: 'lexical-hard' }), 'lexical-hard', 'сейчас'],
		['е of сейчас', entry('е', 'i', { type: 'vowel', exception: 'seychas' }), 'seychas', 'сейчас'],
		['й of сейчас', entry('й', '', { type: 'consonant', silent: true, silentByTradition: true, palReason: 'cluster' }), 'silent-tradition', 'сейчас'],
		['е of танцевать', entry('е', 'ɑ', { type: 'vowel', exception: 'tantsevat' }), 'tantsevat', 'танцевать'],
	])('the %s has its own note, in English and French, citing p. 288', (_name, e, rule, word) => {
		expect(deriveRule(e)).toBe(rule);
		const b = composeBlurb(e)!;
		expect(b.blurb.en).toContain(word);
		expect(b.blurb.fr).toContain(word);
		expect(b.citation).toContain('288');
		expect(b.blurb.en).not.toMatch(/счастье|cluster/);
	});
});

describe('the чн and чт notes, pp. 239 and 240', () => {
	it.each([
		['чн', 'p. 239', 'конечно'],
		['чт', 'p. 240', 'что-то'],
	])('⟨%s⟩ has its note in English and French, citing %s, with words bare and [tʃʲ] soft', async (cluster, page, word) => {
		const { lookupClusterCharBlurb } = await import('../src/composer');
		const b = lookupClusterCharBlurb({ char: 'ч', ipa: 'ʃ', features: { type: 'consonant', clusterAssimilation: true } } as never, cluster);
		const blurb = b.blurb as { en: string; fr: string };
		expect(blurb.en).toContain(word);
		expect(blurb.fr).toContain(word);
		expect(b.citation).toBe(`(Grayson 2012, ${page})`); // lane 169: formatted like every other note
		for (const text of [blurb.en, blurb.fr]) {
			expect(text).not.toMatch(/⟨[а-яё-]{3,}⟩/);
			expect(text).not.toMatch(/tʃ[nt]/);
		}
	});
});
