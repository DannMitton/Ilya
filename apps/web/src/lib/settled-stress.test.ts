import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { CORRECTED_WORDS, countModernVowelLetters, EXACT_WORDS, lookupFullEntry, normalizePoetic, wordTwin } from '@ilya/dictionary';
import { GraysonEngine } from '@ilya/phonology';
import { processText } from './pipeline';
import { printedStress } from './settled-stress';
import { loadShippedDictionary, shippedPoems } from './shipped-dictionary.support';

/**
 * Every word that has been on the exact list, and some the rules answer, with its stress marked. An entry leaves `exact-words.ts`
 * when a general rule or a larger dictionary takes the word over; its line HERE stays, so the word can never go wrong again.
 */
const WORDS = readFileSync(join(__dirname, 'settled-stress.words.txt'), 'utf8').trim().split('\n');
const plain = (w: string) => w.replaceAll('\u0301', '');
const markOf = (w: string) => countModernVowelLetters(w.slice(0, w.includes('\u0301') ? w.indexOf('\u0301') : w.toLowerCase().indexOf('ё') + 1)) - 1;
const read = (text: string) => processText(text).flatMap((l) => l.words);

beforeAll(() => { loadShippedDictionary(); });

describe('a word nothing general finds a stress for', () => {
	it('prints its stress, for every word ever settled', () => {
		const wrong = WORDS.map((w) => ({ w, got: read(plain(w))[0] }))
			.filter(({ w, got }) => got.stressIndex !== markOf(w) || !got.ipaDisplay.includes('ˈ'))
			.map(({ w, got }) => `${w}: ${got.stressIndex} ${got.ipaDisplay}`);
		expect(wrong).toEqual([]);
	});

	it('has every exact entry in that record', () => {
		expect(EXACT_WORDS.map(([w]) => w).filter((w) => !WORDS.includes(w))).toEqual([]);
	});

	it('is on the exact list only while the dictionary and the rules cannot answer it', () => {
		const idle = EXACT_WORDS.map(([w]) => w).filter((entry) => {
			const w = plain(entry).toLowerCase();
			const spellings = [w, w.replaceAll('ё', 'е')];
			// A rule that would answer WRONGLY is a reason to keep the entry (гнуся́, from гнусить, not from гнусь).
			return spellings.some((s) => (GraysonEngine.lookupStress(s)?.stress ?? -1) >= 0 || wordTwin(s, lookupFullEntry)?.stress === markOf(entry))
				|| normalizePoetic(w).map((s) => GraysonEngine.lookupStress(s)).find(Boolean)?.stress === markOf(entry);
		});
		expect(idle).toEqual([]);
	});

	it('outranks a stress lent by another form, and drops the lent meaning where it is another word’s', () => {
		const [pouring, snuffling] = [read('лия')[0], read('гнуся')[0]];
		expect([pouring.ipaDisplay, pouring.gloss]).toEqual(['lʲi ˈjɑ', 'to pour, to spill']);
		expect([snuffling.ipaDisplay, snuffling.gloss]).toEqual(['ɡnu ˈsʲɑ', '']);
	});

	it('corrects a word after a preposition too, where the genitive rule would ask the dictionary again', () => {
		expect(read('для бармена')[1].stressIndex).toBe(0);
		expect(read('из воды')[1].stressIndex).toBe(1);
	});

	it('restores a ё the print leaves out, and shows it as restored', () => {
		const [word] = read('Залетных');
		expect([word.cyrillic, word.stressSource, word.stressIndex]).toEqual(['Залётных', 'yo-restored', 1]);
	});

	it('overrules the dictionary only where the dictionary is wrong, and keeps a record of each', () => {
		const listed = (w: string) => { const e = [lookupFullEntry(plain(w).toLowerCase()) ?? []].flat()[0]; return e?.s ?? e?.stress; };
		expect(CORRECTED_WORDS.map(([w]) => w).filter((w) => listed(w) === markOf(w))).toEqual([]);
		expect(CORRECTED_WORDS.map(([w]) => w).filter((w) => !WORDS.includes(w))).toEqual([]);
	});

	it('reads «не буди» as waking, not being', () => {
		const word = read('На заре ты её не буди')[5];
		expect([word.stressIndex, word.ipaDisplay, word.lemma]).toEqual([1, 'ɲɪ bu ˈdʲi', 'будить']);
	});

	it('keeps the poets’ plural «на дерева́» (the library rhymes it with голова́)', () => {
		expect(read('дерева')[0].stressIndex).toBe(2);
	});

	it('restores both ё of a compound', () => {
		const [green, wheel] = [read('темно-зеленые')[0], read('трехколесный')[0]];
		expect([green.cyrillic, green.ipaDisplay]).toEqual(['тёмно-зелёные', 'ˈtʲom nʌ zʲi ˈlʲo nɨ jɪ']);
		expect([wheel.cyrillic, wheel.stressIndex]).toEqual(['трёхколёсный', 2]);
		const cliff = read('утеса-великана')[0];
		expect([cliff.cyrillic, cliff.ipaDisplay]).toEqual(['утёса-великана', 'u ˈtʲo sɑ vʲi lʲi ˈkɑ nɑ']);
		expect(read('бе-рез-ка')[0].cyrillic).toBe('бе-рёз-ка');
	});

	it('takes the meaning of the listed form', () => {
		expect(read('счастием')[0].gloss).toBe(read('счастьем')[0].gloss);
	});

	it('leaves a clitic, an unknown word, and an undecided word as they were', () => {
		for (const w of ['передо', 'подо', 'возговорит', 'бармаглотами']) expect(read(w)[0].ipaDisplay, w).not.toContain('ˈ');
	});

	it('gives the parts of a hyphenated word their stresses', () => {
		expect(read('Приютно-мирный')[0].ipaDisplay).toBe('prʲi ˈjut nʌ ˈmʲir nɨj');
	});
});

describe("the print's own accent", () => {
	it.each([['До\u0301лжно', 0], ['Поу\u0301тру', 1], ['пропа\u0301стями', 1], ['Коро\u0301тать', 1], ['смогу\u0301т', 1]])('%s is stressed where the edition marks it', (w, stress) => {
		expect(read(w)[0].stressIndex).toBe(stress);
	});

	it('picks the reading of a homograph, and its meaning', () => {
		const [castle, lock] = [read('за\u0301мок')[0], read('замо\u0301к')[0]];
		expect([castle.stressIndex, lock.stressIndex]).toEqual([0, 1]);
		expect([castle.gloss, lock.gloss]).toEqual(['castle', 'lock']);
	});

	it('says an е is not a ё', () => {
		expect(read('облече\u0301нных')[0].cyrillic).toBe('облеченных');
	});

	it('is not read from a word with two, with a hyphen, or with one vowel', () => {
		for (const w of ['до\u0301со\u0301чкам', 'кра\u0301сно-синий', 'до\u0301м', 'замок']) expect(printedStress(w), w).toBe(-1);
	});
});

describe('the poem library', () => {
	it('holds no word without a stress, but for the clitics and the two undecided words', () => {
		const bare = shippedPoems().flatMap((p) => read(p.textModern))
			.filter((w) => !w.isProclitic && !w.isEnclitic && countModernVowelLetters(w.cyrillic) > 1 && !w.ipaDisplay.includes('ˈ'))
			.map((w) => w.cyrillic.toLowerCase().replace(/[^\p{L}-]/gu, ''));
		expect([...new Set(bare)].sort()).toEqual(['возговорит', 'по-над', 'смотрючи']);
	}, 60_000);
});
