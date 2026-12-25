/** LEARN prints an example as TEXT does, or says beside it why not (the newcomer walk of 2026-12-24, lane 201). */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { applyNotationPreferences, type NotationPreferences } from '@ilya/phonology';
import { processText } from '$lib/pipeline';
import { applyOpenSyllabificationToLines } from './syllable-utils';

beforeAll(() => loadRealDictionary());

const learn = readFileSync(new URL('./components/Reading/LearnContent.svelte', import.meta.url), 'utf8').replace(/<[^>]+>/g, '');
const text = (word: string) => processText(word, { language: 'en' })[0].words[0].ipaDisplay.replace(/ /g, '');
/** The IPA LEARN gives for `word`, spaces out, in each place it gives one: twice per example, French and English. */
const given = (word: string) => [...learn.matchAll(new RegExp(`${word} \\[([^\\]]+)\\]`, 'g'))].map((m) => m[1].replace(/ /g, ''));

describe('⟨и⟩ keeps its [i] without the stress (LEARN, Section 4; Grayson 2012, p. 101)', () => {
	it.each(['мальчик', 'ничто'])('%s', (word) => {
		const forms = given(word);
		expect(forms).toHaveLength(2);
		// ничто: the division is not compared here; cloud-lane-191 repairs it in TEXT.
		for (const form of forms) expect(form.replace('ˈ', '')).toBe(text(word).replace('ˈ', ''));
	});
});

describe('⟨-ский⟩: LEARN says beside Grayson\u2019s forms what TEXT prints', () => {
	it('names the reading TEXT gives голландский, in English and French', () => {
		const shown = processText('голландский', { language: 'en' })[0].words[0].ipaDisplay;
		expect(shown.endsWith('s kɨj')).toBe(true); // the ending the two lines name
		expect(learn).toContain('TEXT shows it as [s kɨj].');
		expect(learn).toContain('TEXTE affiche [s kɨj].');
	});
});

/**
 * EVERY EXAMPLE, AS THE PAGE DRAWS IT (row 52, 2026-12-25): a singer who compares LEARN with TEXT meets one answer.
 *
 * Reads each `word [IPA]` LEARN gives, in prose, tables, and both languages, and compares it with TEXT's own path: the engine, the
 * default division (`applyOpenSyllabificationToLines`, open syllables off), and the geminate toggle in either position, because
 * LEARN shows long consonants both ways and says so. Slashed forms are Grayson's and are left out (`bracket-convention.test.ts`).
 * WHEN IT FAILS: an example was typed by hand, or the engine moved. Copy TEXT's form into LEARN; if Grayson's page is on LEARN's
 * side, the engine is wrong, and the word goes on `OWED` with the page.
 */
describe('every bracketed example is the form TEXT shows', () => {
	/** LEARN follows Grayson, and TEXT does not yet: engine faults, listed in `rulings/row-52/learn-and-text_r1_2026-12-25.md`. */
	const OWED: Record<string, string> = {
		объедать: 'ɑb jɪ ˈdɑtʲ', // p. 194: the prefix stays whole before ⟨ъ⟩
		подъезд: 'pɑd ˈjɛst', // as подъём, p. 194, and отъезд, p. 201
		отстоять: 'ɑt stɑ ˈjatʲ', // p. 238: the [t] of the prefix and the [s] of the root stay apart
		отцветать: 'ɑ tʲːsʲvʲɪ ˈtɑtʲ', // p. 238: the long consonant opens the later syllable
	};
	const prose = readFileSync(new URL('./components/Reading/LearnContent.svelte', import.meta.url), 'utf8')
		.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]*>/g, '')
		.replace(/&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ');
	const NUCLEUS = /[ɑaeɛiɨɪouʌ]/g;
	const examples = [...prose.matchAll(/([а-яё][а-яё\u0301 -]*?)[»”]?(?: \([^()]*\))?[ |,:→]*(?:⟨[^⟩]*⟩ → \[[^\]]*\][ |]*)?\[([^[\]]{2,60})\]/giu)]
		.map((m) => ({ word: m[1].trim(), form: m[2] }))
		.filter(({ form }) => (form.match(NUCLEUS) ?? []).length > 0 && !/[A-Zа-яё0-9=;:]/i.test(form.replace(/[a-z]/g, '')) && form.replace(/[ˈʲː ]/g, '').length > 1);
	const shown = (word: string, mark: boolean): string => {
		const [line] = applyOpenSyllabificationToLines(processText(word, { language: 'en' }), undefined, false);
		const prefs = { reducedVowel: false, shcha: mark, palatalNasal: false, geminate: mark, reconstitution: false } as NotationPreferences;
		return line.words.map((w) => w.ipaDisplay).filter((d) => d !== '→' && d !== '←').map((d) => applyNotationPreferences(d, prefs, true)).join(' ').trim();
	};
	/** One word of one syllable stands bare in LEARN, as Grayson prints it, and marked in TEXT (`learn-letter-names.test.ts`). */
	const bare = (ipa: string): string => (!ipa.includes(' ') && (ipa.match(NUCLEUS) ?? []).length === 1 ? ipa.replace('ˈ', '') : ipa);

	it('finds the examples', () => expect(examples.length).toBeGreaterThan(200));
	it('each one is TEXT\u2019s form, or is owed by the engine', () => {
		const wrong = examples
			.filter(({ word, form }) => (word in OWED ? form !== OWED[word] : ![shown(word, false), shown(word, true)].some((t) => bare(t) === bare(form))))
			.map(({ word, form }) => `${word} [${form}], TEXT [${shown(word, false)}]`);
		expect(wrong).toEqual([]);
	});
	it.each(Object.entries(OWED))('%s is still owed: when TEXT gives [%s], take it off the list', (word, form) => {
		expect([shown(word, false), shown(word, true)]).not.toContain(form);
	});
});
