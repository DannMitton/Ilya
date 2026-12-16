/**
 * Lane 159: the word card for a word-initial ⟨и⟩ read [ɨ] after a hard final across the word boundary (Grayson 2012,
 * pp. 38, 102-103, 131, 254-255). Both lines RULED by Dann 2026-12-16 (EN 03:31 and 03:37 UTC, FR 03:38 and 03:39 UTC),
 * pinned verbatim by code point: the French has a no-break space (U+00A0) before the colon and none before the semicolon.
 * Ilya is plain, not italic, on the card (Dann 2026-12-16 03:39 UTC: the text also goes into the Report email).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { composeBlurb, deriveRule, setBlurbData } from '../src/index';
import type { TranscriptionLogEntry } from '../src/index';

const data = JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/blurb-composer.json', import.meta.url)), 'utf8'));
beforeAll(() => setBlurbData(data));

const NBSP = ' ';
const PROCESS_EN = 'In Russian, [i] follows only soft consonants. When a word ending in a hard consonant joins the next word in legato, and that word begins with ⟨{char}⟩, the consonant stays hard and the ⟨{char}⟩ shifts to [{ipa}]. The spelling stays ⟨{char}⟩.';
const PROCESS_FR = 'En russe, [i] suit uniquement des consonnes molles. Lorsqu’un mot terminé par une consonne dure s’enchaîne legato au mot suivant, et que ce mot commence par ⟨{char}⟩, la consonne reste dure et le ⟨{char}⟩ passe à [{ipa}]. L’orthographe reste ⟨{char}⟩.';
const IMPLICATION_EN = '[{ipa}] is the central vowel ы; see LEARN, Section 6, Velar-i [ɨ]. Legato is the key: if you breathe between the two words, ⟨{char}⟩ returns to [i]. Place a break after the first word, and Ilya shows [i] too.';
const IMPLICATION_FR = `[{ipa}] est la voyelle centrale ы; voir LEÇONS, section 6, Le i vélaire [ɨ]. Le legato est la clé${NBSP}: si vous respirez entre les deux mots, ⟨{char}⟩ redevient [i]. Placez une frontière après le premier mot, et Ilya affiche aussi [i].`;

const entry = { char: 'и', ipa: 'ɨ', features: { type: 'vowel', position: 'pretonic', crossWordHard: true } } as unknown as TranscriptionLogEntry;

describe('cross-word-hard:и, the ruled words', () => {
	it('process and implication, both languages, verbatim', () => {
		expect(data.processes['cross-word-hard:и'].en).toEqual({ template: PROCESS_EN, citation: 'pp. 38, 102–103, 131' });
		expect(data.processes['cross-word-hard:и'].fr).toEqual({ template: PROCESS_FR, citation: 'pp. 38, 102–103, 131' });
		expect(data.implications['cross-word-hard:и'].en).toEqual({ template: IMPLICATION_EN, citation: 'pp. 93–94, 254–255' });
		expect(data.implications['cross-word-hard:и'].fr).toEqual({ template: IMPLICATION_FR, citation: 'pp. 93–94, 254–255' });
	});
	it('the flag selects the rule, and the card fills in и and [ɨ]', () => {
		expect(deriveRule(entry)).toBe('cross-word-hard');
		const b = composeBlurb(entry)!.blurb as { en: string; fr: string };
		expect(b.en).toContain('begins with ⟨и⟩, the consonant stays hard and the ⟨и⟩ shifts to [ɨ]');
		expect(b.fr).toContain('⟨и⟩ redevient [i]');
	});
	it('without the flag, an unstressed и keeps its ordinary line', () => {
		expect(deriveRule({ ...entry, ipa: 'i', features: { type: 'vowel', position: 'pretonic' } } as unknown as TranscriptionLogEntry)).not.toBe('cross-word-hard');
	});
});
