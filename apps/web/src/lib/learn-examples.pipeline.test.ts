/** LEARN prints an example as TEXT does, or says beside it why not (the newcomer walk of 2026-12-24, lane 201). */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRealDictionary } from './french-gloss-repertoire.measure';
import { processText } from '$lib/pipeline';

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
