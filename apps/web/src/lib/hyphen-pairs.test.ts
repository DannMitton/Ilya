/** Two words held by a hyphen: each keeps its own stress and meaning, and the pair stays one word on the page. */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from './pipeline';
import { CURATED_COMPOUND_GLOSSES } from '../../../../packages/dictionary/src/curated-compound-glosses';
import { loadWholeDictionary } from './shipped-dictionary.support';

beforeAll(() => { loadWholeDictionary(); }, 120_000);

const ipa = (text: string) => processText(text)[0].words.map((w) => w.ipaDisplay);

describe('hyphenated pairs', () => {
	it.each([
		['тоской-кручиной', 'tɑs ˈkoj kru ˈtʃʲi nʌj'],
		['мать-земля', 'ˈmɑdʲ zʲɪm ˈlʲɑ'],
		['баю-бай', 'ˈbɑ ju ˈbɑj'],
		['лёли-лёли', 'ˈlʲo lʲi ˈlʲo lʲi'],
	])('%s keeps a stress on each half', (word, want) => {
		expect(ipa(word)).toEqual([want]);
	});

	it('a particle leaves the word its one stress', () => {
		expect(ipa('шапка-то')).toEqual(['ˈʃɑp kɑ tʌ']);
		expect(ipa('послушай-ка')).toEqual(['pɑs ˈɫu ʃɑj kʌ']);
	});

	it('the genitive ending before a particle is sung [v]', () => {
		expect(ipa('чего-то')).toEqual(['tʃʲɪ ˈvo tʌ']);
		expect(ipa('какого-нибудь')).toEqual(['kɑ ˈko vʌ ɲi butʲ']);
		expect(ipa('много-то')).toEqual(['ˈmno ɡʌ tʌ']);
	});

	it('names both meanings', () => {
		expect(processText('земля-небо')[0].words[0].gloss).toBe('earth, sky');
	});

	it.each([
		['ей-ей', 'truly, I swear', 'vraiment, je le jure'], // the halves say "to her"
		['Ей-ей, умру…', 'truly, I swear', 'vraiment, je le jure'],
		['кровь-руда', 'blood', 'sang'], // the halves say "blood, ore"
		['тоской-кручиной', 'melancholy, sorrow', 'mélancolie, chagrin'],
		['утеса-великана', 'giant crag', 'rocher géant'],
		['тьма-тьмущая', 'countless multitude', 'foule innombrable'], // the halves say nothing
	])('a written meaning wins over the joined halves: %s', (text, en, fr) => {
		expect(processText(text, { language: 'en' })[0].words[0].gloss).toBe(en);
		expect(processText(text, { language: 'fr' })[0].words[0].gloss).toBe(fr);
	});

	it('every written meaning of a pair prints, in both languages', () => {
		for (const [pair, gloss] of CURATED_COMPOUND_GLOSSES) {
			for (const language of ['en', 'fr'] as const) expect(processText(pair, { language })[0].words[0].gloss, pair).toBe(gloss[language]);
			expect(Math.max(gloss.en.length, (gloss.fr ?? '').length), pair).toBeLessThanOrEqual(20);
		}
	});

	it('has a French meaning wherever it has an English one, though the French sits on the half’s lemma', () => {
		for (const pair of ['тоской-кручиной', 'малюток-деточек', 'боялся-то', 'по-осеннему']) {
			expect(processText(pair, { language: 'en' })[0].words[0].gloss, pair).not.toBe('');
			expect(processText(pair, { language: 'fr' })[0].words[0].gloss, pair).not.toBe('');
		}
	});

	it('hyphens typed to divide one word stay a division of one word', () => {
		const w = processText('кра-со-та')[0].words[0];
		expect(w.ipaDisplay.match(/ˈ/g)).toHaveLength(1);
	});

	it('the singer\'s own stress outranks the pair', () => {
		const w = processText('мать-земля', { userStressOverrides: new Map([['0-0', { stressIndex: 2, stressSource: 'user-override' }]]) })[0].words[0];
		expect(w.ipaDisplay.match(/ˈ/g)).toHaveLength(1);
	});
});

describe('two ё in one word', () => {
	it('both are sung [o], and the main stress is the second', () => {
		expect(ipa('трёхколёсный')).toEqual(['tʲrʲox kɑ ˈlʲos nɨj']);
	});
});
