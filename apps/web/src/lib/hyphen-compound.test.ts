/**
 * N.204, ledger rows n-D4 and n-D10: a hyphenated word the dictionary lacks is read by its parts, each with its own stress
 * (Grayson 2012, on compound words that "maintain the stresses of each individual word"). Run through `processText` with the
 * dictionary the app ships, so a change in either side of the seam shows here.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { processText } from './pipeline';
import type { WordStackData } from './types';
import { loadShippedDictionary } from './shipped-dictionary.support';


beforeAll(() => void loadShippedDictionary());

const words = (line: string): WordStackData[] => processText(line, { language: 'en' })[0].words;
const ipa = (word: string): string => words(word)[0].ipaDisplay;

describe('a hyphenated word the dictionary lacks', () => {
	it('gives each part its own stress and reduction', () => {
		expect(ipa('Баю-баю')).toBe('ˈbɑ ju ˈbɑ ju');
		expect(ipa('Долго-долго')).toBe('ˈdoɫ ɡʌ ˈdoɫ ɡʌ');
		expect(ipa('Ей-ей')).toBe('ˈjej ˈjej');
	});

	it('gives both halves of a word said twice a stress, though the dictionary lists one', () => {
		for (const [word, stresses] of [
			['далеко-далеко', 'dʌ lʲɪ ˈko dʌ lʲɪ ˈko'], ['еле-еле', 'ˈje lʲɪ ˈje lʲɪ'], ['только-только', 'ˈtolʲ kʌ ˈtolʲ kʌ'],
			['много-много', 'ˈmno ɡʌ ˈmno ɡʌ'], ['едва-едва', 'jɪd ˈvɑ jɪd ˈvɑ'],
			['Давным-давно', 'dɑv ˈnɨm dɑv ˈno'], ['Давнымъ-давно', 'dɑv ˈnɨm dɑv ˈno'],
		]) expect(ipa(word), word).toBe(stresses);
	});

	it('stresses the first half of «белым-бело» on its ending, and reads no ё in «черным-черно»', () => {
		expect(ipa('белым-бело')).toBe('bʲɪ ˈɫɨm bʲɪ ˈɫo');
		expect(ipa('темным-темно')).toBe('tʲɪm ˈnɨm tʲɪm ˈno');
		expect(ipa('Полным-полны')).toBe('pɑɫ ˈnɨm pɑɫ ˈnɨ');
		expect(words('черным-черно')[0]).toMatchObject({ cyrillic: 'черным-черно', ipaDisplay: 'tʃʲɪr ˈnɨm tʃʲɪr ˈno' });
	});

	it('leaves one stress on «чуть-чуть», «бай-бай», and the noun «бери-бери», and «чистым-чисто» on its stems', () => {
		for (const word of ['чуть-чуть', 'бай-бай', 'бери-бери']) expect(ipa(word).match(/ˈ/g), word).toHaveLength(1);
		expect(ipa('чистым-чисто')).toBe('ˈtʃʲis tɨm ˈtʃʲis tʌ');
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
		const [w] = words('Брандахлыст-град');
		expect(w.stressSource).toBe('inferred');
		expect(w.governingStress).toBeUndefined();
	});

	it('a word divided into its syllables is not read as little words', () => {
		// «раз», «гуль», and «но» are each in the dictionary; «разгульно» is not, and takes its one stress from the exact list.
		const [w] = words('раз-гуль-но');
		expect([w.stressIndex, w.governingStress]).toEqual([1, undefined]);
	});

	it('a word the dictionary holds with its hyphen, or without it, is read from its entry', () => {
		expect(words('кто-то')[0].governingStress).toBeUndefined();
		expect(ipa('кто-то')).toBe('ˈkto tʌ');
		expect(words('ве-ли-кий')[0].governingStress).toBeUndefined();
	});
});
