/**
 * N.204, ledger rows n-D4 and n-D10: a hyphenated word the dictionary lacks is read by its parts, each with its own stress
 * (Grayson 2012, on compound words that "maintain the stresses of each individual word"). Run through `processText` with the
 * dictionary the app ships, so a change in either side of the seam shows here.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { setSingerSupplement, setStressDictionary } from '@ilya/phonology';
import { CompactDictionary, compactDictionaryRecord, setGlossDictionary } from '@ilya/dictionary';
import { processText } from './pipeline';
import type { WordStackData } from './types';

const DATA = join(__dirname, '../../static/data');

beforeAll(() => {
	const manifest = JSON.parse(readFileSync(join(DATA, 'dictionary-manifest.json'), 'utf8'));
	const buf = readFileSync(join(DATA, manifest.compact.core.file));
	const dict = compactDictionaryRecord(CompactDictionary.open(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)));
	setStressDictionary(dict);
	setGlossDictionary(dict);
	setSingerSupplement(JSON.parse(readFileSync(join(DATA, 'singer-supplement.json'), 'utf8')));
});

const words = (line: string): WordStackData[] => processText(line, { language: 'en' })[0].words;
const ipa = (word: string): string => words(word)[0].ipaDisplay;

describe('a hyphenated word the dictionary lacks', () => {
	it('gives each part its own stress and reduction', () => {
		expect(ipa('Баю-баю')).toBe('ˈbɑ ju ˈbɑ ju');
		expect(ipa('Долго-долго')).toBe('ˈdoɫ ɡʌ ˈdoɫ ɡʌ');
		expect(ipa('Ей-ей')).toBe('ˈjej ˈjej');
	});

	it('voices or devoices the last consonant of a part before the next part', () => {
		expect(ipa('Мать-земля')).toBe('ˈmɑdʲ zʲɪm ˈlʲɑ');
	});

	it('gives a particle no stress', () => {
		expect(ipa('он-то')).toBe('ˈon tʌ');
		expect(ipa('Послушай-ка')).toBe('pɑs ˈɫu ʃɑj kʌ');
		expect(ipa('пушкарь-от,')).toBe('puʃ ˈkɑrʲ ʌt');
	});

	it('leans «по» on the word after it', () => {
		expect(ipa('По-осеннему')).toBe('pʌ ɑ ˈsʲeɲ ɲɪ mu');
	});

	it('reads both ё of «Лёли-лёли», and prints no Cyrillic letter in the IPA', () => {
		expect(ipa('Лёли-лёли,')).toBe('ˈlʲo lʲi ˈlʲo lʲi');
	});

	it('stays one word, with the main stress on the last part and each syllable tied to its own', () => {
		const line = words('Баю-баю, мой');
		expect(line).toHaveLength(2);
		expect(line[0].stressIndex).toBe(2);
		expect(line[0].stressSource).toBe('dictionary');
		expect(line[0].governingStress).toEqual([0, 0, 2, 2]);
		expect(line[0].result.transcriptionLog.map((e) => e.position)).toEqual([0, 1, 1.5, 2, 3, 4, 4.5, 5]);
		expect(line[0].result.transcriptionLog.map((e) => e.syllableIndex)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
	});

	it('becomes one word again under a stress the singer sets', () => {
		const user = new Map([['0-0', { stressIndex: 0, stressSource: 'user-override' as const }]]);
		const [w] = processText('Баю-баю', { language: 'en', userStressOverrides: user })[0].words;
		expect(w.stressIndex).toBe(0);
		expect(w.governingStress).toBeUndefined();
		expect(w.syllables.filter((s) => s.isStressed)).toHaveLength(1);
	});
});

describe('what is left as it was', () => {
	it('a word with a part the dictionary lacks is still one to verify', () => {
		const [w] = words('Углич-град');
		expect(w.stressSource).toBe('inferred');
		expect(w.governingStress).toBeUndefined();
	});

	it('a word divided into its syllables is not read as little words', () => {
		// «раз», «гуль», and «но» are each in the dictionary; «разгульно» is not.
		expect(words('раз-гуль-но')[0].stressSource).toBe('inferred');
	});

	it('a word the dictionary holds with its hyphen, or without it, is read from its entry', () => {
		expect(words('кто-то')[0].governingStress).toBeUndefined();
		expect(ipa('кто-то')).toBe('ˈkto tʌ');
		expect(words('ве-ли-кий')[0].governingStress).toBeUndefined();
	});
});

/** Lane 186: the particle leans on its host, and the host keeps its meaning. */
describe('a word and its particle', () => {
	const read = (line: string) => words(line).map((w) => [w.cyrillic, w.ipaDisplay, w.gloss]);

	it.each([
		['Все-то девицы расплакалися', 'Все-то', 'ˈfʲsʲɛ tʌ', 'everyone'],
		['Все-то он знает', 'Всё-то', 'ˈfʲsʲo tʌ', 'everything'],
		['всё-то он знает', 'всё-то', 'ˈfʲsʲo tʌ', 'everything'],
		['мне-то', 'мне-то', 'ˈmʲɲɛ tʌ', 'to me'],
		['Послушай-ка', 'Послушай-ка', 'pɑs ˈɫu ʃɑj kʌ', 'to listen'],
		['царь-от', 'царь-от', 'ˈtsɑrʲ ʌt', 'tsar'],
		['ее-то', 'её-то', 'ji ˈjo tʌ', 'her/hers'],
	])('«%s» prints the meaning of its host', (line, cyrillic, sound, gloss) => {
		expect(read(line)[0]).toEqual([cyrillic, sound, gloss]);
	});

	it('the word card opens the host’s entry, in both languages', () => {
		const [w] = processText('Забыть-то', { language: 'fr' })[0].words;
		expect(w.gloss).toBe('oublier');
		expect(w.lemma).toBe('забыть');
		expect(w.fullGlossEn).toContain('forget');
	});

	it.each([
		['дай-ка', 'ˈdɑj kʌ', 'give!'], // дайка, dyke
		['стой-ка', 'ˈstoj kʌ', 'stop!/stand!'], // стойка, a stand
		['носи-ка', 'nɑ ˈsʲi kʌ', 'to carry, to bear'], // носика, of the little nose
		['на-ка', 'ˈnɑ kʌ', 'here you are!'], // the preposition на
		['я-то', 'ˈjɑ tʌ', 'I'], // ято, to take
		['мы-то', 'ˈmɨ tʌ', 'we'], // мыто, customs duty
	])('«%s» is the word and its particle, not the noun the letters spell', (token, sound, gloss) => {
		expect(read(token)[0].slice(1)).toEqual([sound, gloss]);
	});

	it.each([['шей-ка', 'neck'], ['лей-ка', 'watering can'], ['чай-ка', 'seagull'], ['бы-ли', 'were'], ['так-же', 'also, too, as']])('«%s» stays the word a score divides', (token, gloss) => {
		expect(words(token)).toHaveLength(1);
		expect(words(token)[0].gloss).toBe(gloss);
	});

	it('«а-то» and «не-то» stress то', () => {
		expect(read('а-то')[0]).toEqual(['а-то', 'ɑ ˈto', 'otherwise, or else']);
		expect(ipa('не-то')).toBe('ɲɪ ˈto');
	});

	it.each([
		['кто-же', 'кто же'], ['так-ли', 'так ли'], ['велит-ли он', 'велит ли он'], ['хотел-бы', 'хотел бы'], ['что-ж', 'что ж'], ['места-б', 'места б'],
		['его-же', 'его же'], ['ту-же', 'ту же'], ['то-ли', 'то ли'], ['снова-ли', 'снова ли'], ['ну-ж', 'ну ж'],
	])('«%s» sounds as «%s»: the split particle is not stressed', (typed, apart) => {
		expect(words(typed).map((w) => w.ipaDisplay)).toEqual(words(apart).map((w) => w.ipaDisplay));
		expect(words(typed).map((w) => w.gloss)).toEqual(words(apart).map((w) => w.gloss));
		expect(words(typed)[1].isEnclitic).toBe(true);
	});

	it('a dash or a comma still keeps the particle apart', () => {
		expect(words('кто, же')[1].isEnclitic).toBe(false);
		expect(words('кто— же')[1].isEnclitic).toBe(false);
		expect(words('кто - же')[2].isEnclitic).toBe(false);
	});
});

/** Lane 186: pairs of two words take a written gloss (`curated-compound-glosses.ts`); a word said twice takes its own. */
describe('the meaning of a pair', () => {
	it.each([['Мать-земля', 'mother earth'], ['Баю-баю,', 'hushaby'], ['Ей-ей,', 'truly, I swear'], ['Приютно-мирный', 'snug and peaceful']])('«%s» is "%s"', (typed, gloss) => {
		expect(words(typed)[0].gloss).toBe(gloss);
	});

	it('a word said twice has the meaning of the word', () => {
		expect(words('тихо-тихо')[0].gloss).toBe(words('тихо')[0].gloss);
		expect(words('тихо')[0].gloss).not.toBe('');
	});

	it('a pair no source supports stays blank', () => {
		expect(words('Лёли-лёли,')[0].gloss).toBe('');
	});
});
